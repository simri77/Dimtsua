// Keep in sync with backend/src/models/Question.ts
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type QuestionStatus = 'pending' | 'answered' | 'rejected';

export interface IQuestion extends Document {
  text: string;
  language: 'am' | 'om' | 'en';
  status: QuestionStatus;
  answer?: string;
  answeredBy?: Types.ObjectId;
  isGeneralInfoLabel: boolean;
  isPublished?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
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
    isPublished: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

questionSchema.index({ status: 1, language: 1, createdAt: -1 });

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
