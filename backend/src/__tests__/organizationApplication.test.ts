import { describe, expect, it } from 'vitest';
import { organizationApplicationSchema } from '../controllers/organizationApplication.controller.js';
import { OrganizationApplication } from '../models/OrganizationApplication.js';
import { User } from '../models/User.js';

describe('Organizer application Step 2 rules', () => {
  it('keeps the existing application shape and accepts optional organizer fields', () => {
    const base = {
      organizationName: 'Demo Support Center',
      email: 'center@example.org',
      phone: '+251911000000',
      organizationType: 'NGO',
      description: 'Confidential community support services.',
      address: 'Central Road',
      servicesOffered: ['counseling'],
      languages: ['am'],
    };

    expect(organizationApplicationSchema.parse(base).email).toBe('center@example.org');
    expect(
      organizationApplicationSchema.parse({
        ...base,
        verificationDocs: ['registration.pdf'],
        region: 'Amhara',
        city: 'Bahir Dar',
        location: { type: 'Point', coordinates: [37.3908, 11.5742] },
        operatingHours: 'Mon-Fri 09:00-17:00',
      }).verificationDocs,
    ).toEqual(['registration.pdf']);
  });

  it('allows re-application email reuse only for rejected applications through a partial unique index', () => {
    const emailIndex = OrganizationApplication.schema.indexes().find(
      ([fields]) => fields.email === 1,
    );

    expect(emailIndex?.[1]).toMatchObject({
      unique: true,
      partialFilterExpression: { status: { $in: ['pending', 'approved'] } },
    });
  });

  it('adds mustChangePassword to staff users with a false default', () => {
    expect(User.schema.path('mustChangePassword')).toBeDefined();
    expect(User.schema.path('mustChangePassword').options.default).toBe(false);
  });
});
