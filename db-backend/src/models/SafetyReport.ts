// New model for admin platform - public safety reports
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export const SAFETY_REPORT_TYPES = [
  'wrong_contact_info',
  'misuse',
  'unsafe_content',
  'privacy_concern',
  'other',
] as const;

export const SAFETY_REPORT_TARGETS = ['organization', 'story', 'question', 'other'] as const;

export const SAFETY_REPORT_STATUSES = ['open', 'in_review', 'resolved', 'dismissed'] as const;

export type SafetyReportType = (typeof SAFETY_REPORT_TYPES)[number];
export type SafetyReportTarget = (typeof SAFETY_REPORT_TARGETS)[number];
export type SafetyReportStatus = (typeof SAFETY_REPORT_STATUSES)[number];

export interface ISafetyReport extends Document {
  type: SafetyReportType;
  targetType: SafetyReportTarget;
  targetId?: string;
  description: string;
  status: SafetyReportStatus;
  adminNote?: string;
  resolvedBy?: Types.ObjectId;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const safetyReportSchema = new Schema<ISafetyReport>(
  {
    type: {
      type: String,
      enum: SAFETY_REPORT_TYPES,
      required: true,
    },
    targetType: {
      type: String,
      enum: SAFETY_REPORT_TARGETS,
      required: true,
    },
    targetId: { type: String, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: SAFETY_REPORT_STATUSES,
      default: 'open',
    },
    adminNote: { type: String, trim: true, maxlength: 1000 },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  {
    timestamps: true,
  },
);

safetyReportSchema.index({ status: 1, createdAt: -1 });
safetyReportSchema.index({ targetType: 1, targetId: 1 });

export const SafetyReport = mongoose.model<ISafetyReport>('SafetyReport', safetyReportSchema);
