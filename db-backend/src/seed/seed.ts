import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { User, Organization, Story, Question, SafetyReport, SupportRequest } from '../models/index.js';

async function seed() {
  const connected = await connectDatabase();
  if (!connected) {
    logger.error('Cannot run seed without a reachable MongoDB instance.');
    process.exit(1);
  }

  const adminEmail = env.SEED_ADMIN_EMAIL ?? 'admin@gmail.com';
  const adminPasswordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD ?? '12345678', 12);

  // 1. Seed or update the admin account
  const previousAdmin = await User.findOne({ email: 'admin@gmail.com' });
  const configuredUser =
    adminEmail === 'admin@gmail.com'
      ? previousAdmin
      : await User.findOne({ email: adminEmail });

  if (
    (previousAdmin && previousAdmin.role !== 'admin') ||
    (configuredUser && configuredUser.role !== 'admin') ||
    (previousAdmin && configuredUser && !previousAdmin._id.equals(configuredUser._id))
  ) {
    throw new Error('Cannot seed admin credentials: conflicting account already exists');
  }

  const admin = configuredUser ?? previousAdmin;
  if (admin) {
    admin.name = 'Platform Admin';
    admin.email = adminEmail;
    admin.passwordHash = adminPasswordHash;
    admin.role = 'admin';
    admin.isActive = true;
    admin.mustChangePassword = false;
    await admin.save();
  } else {
    await User.create({
      name: 'Platform Admin',
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: 'admin',
      isActive: true,
      mustChangePassword: false,
    });
  }

  // 2. Seed 3 pending organizations
  const pendingOrgs = [
    {
      name: '[DEMO] Addis Women Shelter Association',
      description: 'Emergency shelter and counseling services for women in Addis Ababa.',
      services: ['counseling', 'safety', 'health'],
      location: {
        region: 'Addis Ababa',
        city: 'Addis Ababa',
        address: 'Bole Sub-City, Woreda 05',
        point: { type: 'Point', coordinates: [38.7578, 8.9635] },
      },
      operatingHours: 'Mon-Sun 24/7',
      contacts: { phone: '+251-11-555-0101', hotline: '911' },
      verificationDocs: ['license-2024.pdf'],
      status: 'pending',
    },
    {
      name: '[DEMO] Hawassa Girls Support Center',
      description: 'Legal aid and psychosocial support for girls in Sidama region.',
      services: ['legal', 'counseling', 'information'],
      location: {
        region: 'Sidama',
        city: 'Hawassa',
        address: 'Tula Sub-City, Main Street',
        point: { type: 'Point', coordinates: [38.4833, 7.05] },
      },
      operatingHours: 'Mon-Fri 08:00-17:00',
      contacts: { phone: '+251-46-220-0303', email: 'info@hawassagirls.example.org' },
      verificationDocs: ['charter-2024.pdf'],
      status: 'pending',
    },
    {
      name: '[DEMO] Mekelle Youth Empowerment',
      description: 'Youth-focused GBV prevention and response services in Tigray.',
      services: ['counseling', 'information', 'police'],
      location: {
        region: 'Tigray',
        city: 'Mekelle',
        address: 'Ayder Area, Near Hospital',
        point: { type: 'Point', coordinates: [39.4767, 13.4967] },
      },
      operatingHours: 'Mon-Sat 09:00-16:00',
      contacts: { phone: '+251-34-440-0505', hotline: '8080' },
      verificationDocs: ['registration-2024.pdf'],
      status: 'pending',
    },
  ];

  for (const orgData of pendingOrgs) {
    await Organization.findOneAndUpdate({ name: orgData.name }, orgData, { upsert: true, new: true });
  }

  // 3. Seed 5 pending stories
  const pendingStories = [
    {
      content: 'እኔ በቤተሰብ ውስጥ አስቸጋሪ ሁኔታ እየገጠምኩ ነው። እባክዎ ድጋፍ ይስጡኝ።',
      purpose: 'request_help',
      language: 'am',
      status: 'pending',
      removalTokenHash: 'demo-token-hash-1',
    },
    {
      content: 'I found help through this platform and want to share my story to inspire others.',
      purpose: 'inspiration',
      language: 'en',
      status: 'pending',
      removalTokenHash: 'demo-token-hash-2',
    },
    {
      content: 'Afaan Oromoon miira keessaa gaddisee jira. Gargaarsa barbaadha.',
      purpose: 'request_help',
      language: 'om',
      status: 'pending',
      removalTokenHash: 'demo-token-hash-3',
    },
    {
      content: 'Sharing my experience to raise awareness about GBV in rural areas.',
      purpose: 'awareness',
      language: 'en',
      status: 'pending',
      removalTokenHash: 'demo-token-hash-4',
    },
    {
      content: 'ለሌሎች እርዳታ ለመስጠት ምን እንደሚችል እፈልጋለሁ።',
      purpose: 'advice',
      language: 'am',
      status: 'pending',
      removalTokenHash: 'demo-token-hash-5',
    },
  ];

  for (const storyData of pendingStories) {
    await Story.findOneAndUpdate({ content: storyData.content }, storyData, { upsert: true, new: true });
  }

  // 4. Seed 3 unanswered questions
  const unansweredQuestions = [
    {
      text: 'How can I report GBV anonymously without going to the police?',
      language: 'en',
      status: 'pending',
      isGeneralInfoLabel: true,
    },
    {
      text: 'የድንገተኛ ጊዜ ድጋፍ ለማግኘት የት እንደሚሄው?',
      language: 'am',
      status: 'pending',
      isGeneralInfoLabel: true,
    },
    {
      text: 'Gargaarsa barbaachuu qabdu maal irra deebi\'aa?',
      language: 'om',
      status: 'pending',
      isGeneralInfoLabel: true,
    },
  ];

  for (const questionData of unansweredQuestions) {
    await Question.findOneAndUpdate({ text: questionData.text }, questionData, { upsert: true, new: true });
  }

  // 5. Seed 2 safety reports
  const safetyReports = [
    {
      type: 'wrong_contact_info',
      targetType: 'organization',
      targetId: undefined, // Will be set if org exists
      description: 'The phone number listed for this organization is not working.',
      status: 'open',
    },
    {
      type: 'unsafe_content',
      targetType: 'story',
      targetId: undefined,
      description: 'A published story contains identifying information about a minor.',
      status: 'in_review',
    },
  ];

  // Try to link to existing orgs if available
  const existingOrg = await Organization.findOne({ status: 'verified' });
  if (existingOrg) {
    safetyReports[0].targetId = existingOrg._id.toString();
  }

  for (const reportData of safetyReports) {
    await SafetyReport.findOneAndUpdate(
      { description: reportData.description },
      reportData,
      { upsert: true, new: true },
    );
  }

  // 6. Seed sample support requests (status only, no personal data)
  const sampleRequests = [
    {
      referenceCodeHash: 'demo-ref-hash-1',
      supportType: 'counseling',
      message: '[DEMO] Sample request message',
      consentToShare: true,
      status: 'submitted',
      updates: [],
    },
    {
      referenceCodeHash: 'demo-ref-hash-2',
      supportType: 'legal',
      message: '[DEMO] Another sample request',
      consentToShare: false,
      status: 'referred',
      updates: [
        {
          status: 'referred',
          note: 'Referred to organization',
          createdAt: new Date(),
        },
      ],
    },
    {
      referenceCodeHash: 'demo-ref-hash-3',
      supportType: 'safety',
      message: '[DEMO] Third sample request',
      consentToShare: true,
      status: 'responded',
      updates: [
        {
          status: 'referred',
          note: 'Referred to organization',
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        },
        {
          status: 'responded',
          note: 'Organization responded',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      ],
    },
  ];

  for (const requestData of sampleRequests) {
    await SupportRequest.findOneAndUpdate(
      { referenceCodeHash: requestData.referenceCodeHash },
      requestData,
      { upsert: true, new: true },
    );
  }

  logger.info('Admin seed completed successfully');
  await mongoose.disconnect();
}

void seed();
