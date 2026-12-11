// Keep in sync with backend/src/models/SupportRequest.ts
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export const REQUEST_STATUSES = [
  'submitted',
  'referred',
  'in_review',
  'responded',
  'closed',
  'withdrawn',
] as const;

export type SupportRequestStatus = (typeof REQUEST_STATUSES)[number];

export interface IRequestUpdate {
  status: SupportRequestStatus;
  note?: string;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
}

export interface ISupportRequest extends Document {
  referenceCodeHash: string;
  supportType: string;
  message: string;
  audioUrl?: string;
  contactDetails?: string; // AES-256-GCM encrypted string when provided
  safeContactTime?: string;
  consentToShare: boolean;
  organizationId?: Types.ObjectId;
  assignedTo?: Types.ObjectId;
  status: SupportRequestStatus;
  updates: IRequestUpdate[];
  createdAt: Date;
  updatedAt: Date;
}

const requestUpdateSchema = new Schema<IRequestUpdate>(
  {
    status: { type: String, enum: REQUEST_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 1000 },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const supportRequestSchema = new Schema<ISupportRequest>(
  {
    referenceCodeHash: { type: String, required: true, unique: true },
    supportType: { type: String, required: true, trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 4000, select: false },
    audioUrl: { type: String, trim: true, select: false },
    contactDetails: { type: String, select: false },
    safeContactTime: { type: String, trim: true, maxlength: 120 },
    consentToShare: { type: Boolean, required: true, default: false },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'submitted',
    },
    updates: { type: [requestUpdateSchema], default: [] },
  },
  {
    timestamps: true,
  },
);

supportRequestSchema.index({ status: 1, organizationId: 1 });
supportRequestSchema.index({ assignedTo: 1, status: 1 });

export const SupportRequest = mongoose.model<ISupportRequest>(
  'SupportRequest',
  supportRequestSchema,
);
