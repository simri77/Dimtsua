import mongoose, { Schema, type Document } from 'mongoose';

export const ORGANIZATION_SERVICES = [
  'counseling',
  'legal',
  'health',
  'safety',
  'police',
  'information',
] as const;

export type OrganizationService = (typeof ORGANIZATION_SERVICES)[number];
export type OrganizationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'verified'
  | 'suspended';

export interface IOrganization extends Document {
  name?: string;
  organizationName?: string;
  email?: string;
  phone?: string;
  organizationType?: string;
  description: string;
  address: string;
  services: OrganizationService[];
  servicesOffered: string[];
  languages: string[];
  contactPerson?: {
    name?: string;
    position?: string;
  };
  location?: {
    region: string;
    city: string;
    address: string;
    point: {
      type: 'Point';
      coordinates: [number, number]; // [lng, lat]
    };
  };
  operatingHours?: string;
  contacts?: {
    phone?: string;
    hotline?: string;
    email?: string;
    website?: string;
  };
  verificationDocs: string[];
  status: OrganizationStatus;
  lastCheckedAt?: Date;
  reviewedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, trim: true, maxlength: 200 },
    organizationName: { type: String, trim: true, maxlength: 200 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      validate: {
        validator: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Invalid email address',
      },
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 40,
      validate: {
        validator: (value: string) =>
          /^[+]?[\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= 7,
        message: 'Invalid phone number',
      },
    },
    organizationType: { type: String, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    address: { type: String, trim: true, maxlength: 250 },
    services: {
      type: [String],
      enum: ORGANIZATION_SERVICES,
      default: [],
    },
    servicesOffered: {
      type: [String],
      default: [],
      validate: {
        validator: (values: string[]) => values.every((value) => value.trim().length > 0),
        message: 'Services must be non-empty strings',
      },
    },
    languages: {
      type: [String],
      default: [],
      validate: {
        validator: (values: string[]) => values.every((value) => value.trim().length > 0),
        message: 'Languages must be non-empty strings',
      },
    },
    contactPerson: {
      name: { type: String, trim: true, maxlength: 100 },
      position: { type: String, trim: true, maxlength: 100 },
    },
    location: {
      region: { type: String, trim: true },
      city: { type: String, trim: true },
      address: { type: String, trim: true },
      point: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          validate: {
            validator: (coords: number[]) => coords.length === 2,
            message: 'GeoJSON point must contain [longitude, latitude]',
          },
        },
      },
    },
    operatingHours: { type: String, trim: true, maxlength: 200 },
    contacts: {
      phone: { type: String, trim: true },
      hotline: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
      website: { type: String, trim: true },
    },
    verificationDocs: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'verified', 'suspended'],
      default: 'pending',
    },
    lastCheckedAt: { type: Date },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, default: null },
  },
  {
    timestamps: true,
  },
);

organizationSchema.index({ 'location.point': '2dsphere' });
organizationSchema.index({ status: 1, 'location.city': 1 });
organizationSchema.index({ status: 1, services: 1 });
organizationSchema.index({ email: 1 }, { unique: true, sparse: true });

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
