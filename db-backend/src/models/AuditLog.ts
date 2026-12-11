// Keep in sync with backend/src/models/AuditLog.ts
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAuditLog extends Document {
  actorId: Types.ObjectId;
  action: string;
  entity: string;
  entityId: string;
  timestamp: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true, maxlength: 120 },
    entity: { type: String, required: true, trim: true, maxlength: 80 },
    entityId: { type: String, required: true, trim: true, maxlength: 120 },
    timestamp: { type: Date, default: Date.now, required: true },
  },
  {
    timestamps: false,
  },
);

auditLogSchema.index({ entity: 1, entityId: 1, timestamp: -1 });
auditLogSchema.index({ actorId: 1, timestamp: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
