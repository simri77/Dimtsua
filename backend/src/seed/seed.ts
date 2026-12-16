import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { Organization } from '../models/Organization.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';

async function seed() {
  const adminEmail = env.SEED_ADMIN_EMAIL;
  const adminPassword = env.SEED_ADMIN_PASSWORD;
  const orgAdminEmail = env.SEED_ORG_ADMIN_EMAIL;
  const orgAdminPassword = env.SEED_ORG_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || !orgAdminEmail || !orgAdminPassword) {
    throw new Error(
      'SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ORG_ADMIN_EMAIL, and SEED_ORG_ADMIN_PASSWORD are required.',
    );
  }

  const connected = await connectDatabase();
  if (!connected) {
    throw new Error('Cannot run seed without a reachable MongoDB instance.');
  }

  try {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin && existingAdmin.role !== 'admin') {
      throw new Error('The configured admin email is already used by a non-admin account.');
    }

    if (!existingAdmin) {
      await User.create({
        name: 'Platform Moderator',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: 'admin',
        isActive: true,
      });
    }

    // 2. Seed 2 sample verified organizations
    const org1 = await Organization.findOneAndUpdate(
      { name: 'Tana Women & Girls Support Center' },
      {
        name: 'Tana Women & Girls Support Center',
        description:
          'Community-based confidential counseling, safety planning, and health referral services for women and girls in Amhara.',
        services: ['counseling', 'health', 'safety', 'information'],
        location: {
          region: 'Amhara',
          city: 'Bahir Dar',
          address: 'Kebele 04, Main Clinic Road',
          point: {
            type: 'Point',
            coordinates: [37.3908, 11.5742],
          },
        },
        operatingHours: 'Mon-Sat 08:30 - 17:30',
        contacts: {
          phone: '+251-58-000-0101',
          hotline: '8040',
          email: 'support@tanacenter.example.org',
        },
        verificationDocs: ['regional-bureau-reg-2024.pdf'],
        status: 'verified',
        lastCheckedAt: new Date(),
      },
      { upsert: true, new: true },
    );

    await Organization.findOneAndUpdate(
      { name: 'Oromia Legal & Safe Shelter Initiative' },
      {
        name: 'Oromia Legal & Safe Shelter Initiative',
        description:
          'Free legal guidance, emergency shelter coordination, and psychosocial support for girls across East Shewa.',
        services: ['legal', 'safety', 'counseling', 'police'],
        location: {
          region: 'Oromia',
          city: 'Adama',
          address: 'Bole Sub-City, Near Central Hospital',
          point: {
            type: 'Point',
            coordinates: [39.2667, 8.54],
          },
        },
        operatingHours: 'Mon-Fri 08:00 - 18:00 (24/7 hotline)',
        contacts: {
          phone: '+251-22-000-0202',
          hotline: '7711',
          email: 'intake@oromialegal.example.org',
        },
        verificationDocs: ['ministry-charter-2024.pdf'],
        status: 'verified',
        lastCheckedAt: new Date(),
      },
      { upsert: true, new: true },
    );

    // 3. Seed 1 org_admin linked to first verified organization
    const existingOrgAdmin = await User.findOne({ email: orgAdminEmail });
    if (existingOrgAdmin && existingOrgAdmin.role !== 'org_admin') {
      throw new Error('The configured organization admin email is already used by another role.');
    }
    if (!existingOrgAdmin) {
      await User.create({
        name: 'Tana Case Coordinator',
        email: orgAdminEmail,
        passwordHash: await bcrypt.hash(orgAdminPassword, 12),
        role: 'org_admin',
        organizationId: org1._id,
        isActive: true,
      });
    }

    // 4. Seed sample answered questions in Amharic, Afaan Oromo, and English
    const sampleQuestions = [
      {
        text: 'Do I need to create an account or give my real name to ask for help?',
        language: 'en',
        status: 'answered',
        answer:
          'No. You never need an account or your real name. When you send a support request, you receive a private reference code to check updates safely.',
        isGeneralInfoLabel: true,
      },
      {
        text: 'እርዳታ ለመጠየቅ ስሜን ወይም ስልኬን መስጠት አለብኝ?',
        language: 'am',
        status: 'answered',
        answer:
          'አይደለም። መለያ መክፈት ወይም እውነተኛ ስምዎን መስጠት አያስፈልግዎትም። ጥያቄዎን በሚስጥር መላክ እና በሚስጥር ኮድ ሁኔታውን መከታተል ይችላሉ።',
        isGeneralInfoLabel: true,
      },
      {
        text: 'Deeggarsa argachuuf maqaa koo dhugaa kennuun dirqama dhaa?',
        language: 'om',
        status: 'answered',
        answer:
          'Lakki. Herrega banuun yookiin maqaa keessan dhugaa kennuun hin barbaachisu. Koodii iccitii fayyadamuun haala gaaffii keessanii hordofuu dandeessu.',
        isGeneralInfoLabel: true,
      },
    ];

    for (const item of sampleQuestions) {
      await Question.findOneAndUpdate({ text: item.text }, item, { upsert: true, new: true });
    }

    logger.info('Seed completed successfully');
  } finally {
    await mongoose.disconnect();
  }
}

void seed().catch((error: unknown) => {
  logger.error({ err: error }, 'Seed failed.');
  process.exitCode = 1;
});
