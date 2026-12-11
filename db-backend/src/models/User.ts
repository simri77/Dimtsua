// Keep in sync with backend/src/models/User.ts
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type UserRole = 'admin' | 'org_admin' | 'volunteer';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  organizationId?: Types.ObjectId;
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['admin', 'org_admin', 'volunteer'],
      required: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: false,
    },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

userSchema.index({ role: 1, organizationId: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
