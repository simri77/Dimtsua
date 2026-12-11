// Keep in sync with backend/src/models/Organization.ts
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
export type OrganizationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export interface IOrganization extends Document {
  name: string;
  description: string;
  services: OrganizationService[];
  location: {
    region: string;
    city: string;
    address: string;
    point: {
      type: 'Point';
      coordinates: [number, number]; // [lng, lat]
    };
  };
  operatingHours: string;
  contacts: {
    phone?: string;
    hotline?: string;
    email?: string;
    website?: string;
  };
  verificationDocs: string[];
  status: OrganizationStatus;
  lastCheckedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    services: {
      type: [String],
      enum: ORGANIZATION_SERVICES,
      required: true,
      validate: {
        validator: (val: string[]) => Array.isArray(val) && val.length > 0,
        message: 'At least one service must be specified',
      },
    },
    location: {
      region: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      point: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
          required: true,
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
          validate: {
            validator: (coords: number[]) => coords.length === 2,
            message: 'GeoJSON point must contain [longitude, latitude]',
          },
        },
      },
    },
    operatingHours: { type: String, required: true, trim: true },
    contacts: {
      phone: { type: String, trim: true },
      hotline: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
      website: { type: String, trim: true },
    },
    verificationDocs: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'suspended'],
      default: 'pending',
    },
    lastCheckedAt: { type: Date },
  },
  {
    timestamps: true,
  },
);

organizationSchema.index({ 'location.point': '2dsphere' });
organizationSchema.index({ status: 1, 'location.city': 1 });
organizationSchema.index({ status: 1, services: 1 });

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
