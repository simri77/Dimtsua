// New model for admin platform - educational materials
import mongoose, { Schema, type Document } from 'mongoose';

export const MATERIAL_CATEGORIES = [
  'harassment',
  'rights',
  'how_to_report',
  'where_to_go',
  'supporting_a_friend',
] as const;

export const MATERIAL_STATUSES = ['draft', 'published'] as const;

export type MaterialCategory = (typeof MATERIAL_CATEGORIES)[number];
export type MaterialStatus = (typeof MATERIAL_STATUSES)[number];

export interface IMaterial extends Document {
  title: string;
  body: string;
  language: 'am' | 'om' | 'en';
  category: MaterialCategory;
  status: MaterialStatus;
  createdAt: Date;
  updatedAt: Date;
}

const materialSchema = new Schema<IMaterial>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 10000 },
    language: {
      type: String,
      enum: ['am', 'om', 'en'],
      required: true,
      default: 'am',
    },
    category: {
      type: String,
      enum: MATERIAL_CATEGORIES,
      required: true,
    },
    status: {
      type: String,
      enum: MATERIAL_STATUSES,
      default: 'draft',
    },
  },
  {
    timestamps: true,
  },
);

materialSchema.index({ status: 1, language: 1, category: 1 });

export const Material = mongoose.model<IMaterial>('Material', materialSchema);
