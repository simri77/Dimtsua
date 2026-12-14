// Keep in sync with backend/src/models/OrganizationApplication.ts
import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type OrganizationApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface IOrganizationApplication extends Document {
  organizationName: string;
  email: string;
  phone: string;
  organizationType: string;
  description: string;
  address: string;
  servicesOffered: string[];
  languages: string[];
  referenceTokenHash: string;
  contactPerson: {
    name?: string;
    position?: string;
  };
  verificationDocs: string[];
  region?: string;
  city?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  operatingHours?: string;
  organizationId?: Types.ObjectId;
  adminNote?: string;
  status: OrganizationApplicationStatus;
  reviewedAt: Date | null;
  reviewedBy?: Types.ObjectId;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const organizationApplicationSchema = new Schema<IOrganizationApplication>(
  {
    organizationName: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      maxlength: 254,
      validate: {
        validator: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Invalid email address',
      },
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 40,
      validate: {
        validator: (value: string) =>
          /^[+]?[\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= 7,
        message: 'Invalid phone number',
      },
    },
    organizationType: {
      type: String,
      required: [true, 'Organization type is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      minlength: 2,
      maxlength: 250,
    },
    servicesOffered: {
      type: [String],
      default: [],
      validate: {
        validator: (values: string[]) =>
          values.every((value) => typeof value === 'string' && value.trim().length > 0),
        message: 'Services must be non-empty strings',
      },
    },
    languages: {
      type: [String],
      default: [],
      validate: {
        validator: (values: string[]) =>
          values.every((value) => typeof value === 'string' && value.trim().length > 0),
        message: 'Languages must be non-empty strings',
      },
    },
    referenceTokenHash: {
      type: String,
      required: true,
      select: false,
    },
    contactPerson: {
      name: { type: String, trim: true, maxlength: 100 },
      position: { type: String, trim: true, maxlength: 100 },
    },
    verificationDocs: { type: [String], default: [] },
    region: { type: String, trim: true, maxlength: 100 },
    city: { type: String, trim: true, maxlength: 100 },
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: {
        type: [Number],
        default: undefined,
        validate: {
          validator: (coords: number[]) => coords.length === 2,
          message: 'GeoJSON point must contain [longitude, latitude]',
        },
      },
    },
    operatingHours: { type: String, trim: true, maxlength: 200 },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', default: undefined },
    adminNote: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: undefined },
    rejectionReason: { type: String, trim: true, maxlength: 1000, default: null },
  },
  { timestamps: true },
);

organizationApplicationSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'approved'] } },
  },
);
organizationApplicationSchema.index({ referenceTokenHash: 1 }, { unique: true, sparse: true });
organizationApplicationSchema.index({ status: 1, createdAt: -1 });

export const OrganizationApplication = mongoose.model<IOrganizationApplication>(
  'OrganizationApplication',
  organizationApplicationSchema,
);
