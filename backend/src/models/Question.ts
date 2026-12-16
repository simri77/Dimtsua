import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type QuestionStatus = 'pending' | 'answered' | 'rejected';

export interface IQuestion extends Document {
  referenceCodeHash?: string;
  text: string;
  language: 'am' | 'om' | 'en';
  status: QuestionStatus;
  answer?: string;
  answeredBy?: Types.ObjectId;
  isGeneralInfoLabel: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    referenceCodeHash: { type: String, select: false, unique: true, sparse: true },
    text: { type: String, required: true, trim: true, maxlength: 1500 },
    language: {
      type: String,
      enum: ['am', 'om', 'en'],
      required: true,
      default: 'am',
    },
    status: {
      type: String,
      enum: ['pending', 'answered', 'rejected'],
      default: 'pending',
    },
    answer: { type: String, trim: true, maxlength: 4000 },
    answeredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isGeneralInfoLabel: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

questionSchema.index({ status: 1, language: 1, createdAt: -1 });

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
