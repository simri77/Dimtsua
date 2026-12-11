import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type UserRole = 'admin' | 'org_admin' | 'volunteer' | 'user';

export interface IUser extends Document {
  name?: string;
  email?: string;
  username?: string;
  passwordHash: string;
  role: UserRole;
  organizationId?: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, trim: true, maxlength: 120 },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
    },
    username: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['admin', 'org_admin', 'volunteer', 'user'],
      required: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.index({ role: 1, organizationId: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
