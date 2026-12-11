import { Organization } from '../types';

/**
 * Fictional demonstration directory entries for frontend prototyping.
 * Replace with REST API calls (e.g. GET /api/v1/organizations) in production.
 * NOTE: Contact numbers and details below are strictly fictional demo placeholders.
 */
export const DEMO_ORGANIZATIONS: Organization[] = [
  {
    id: 'demo-org-01',
    name: 'Selam Rural Women Listening Center (Demo)',
    serviceCategory: 'Counseling',
    region: 'Oromia',
    town: 'Adama',
    areaDescription: 'Central Adama · Near Kebele Community Hall (Demo Location)',
    coordinates: { x: 54, y: 58 },
    languagesSupported: ['Afaan Oromoo', 'Amharic', 'English'],
    contactPhone: 'Demo Line · +251 00 000 0101',
    contactHours: 'Mon – Sat, 08:30 – 17:00',
    safeContactNotes:
      'Female counselors only. Calls are answered calmly without mentioning sensitive keywords.',
    servicesOffered: [
      'Private one-on-one counseling',
      'Emotional support for adolescent girls',
      'Referrals to community health clinics',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-14',
    summary:
      'A fictional demonstration listening and psychosocial support center serving girls and women in surrounding rural woredas.',
    isDemoData: true,
  },
  {
    id: 'demo-org-02',
    name: 'Mekdela Legal Aid & Rights Clinic (Demo)',
    serviceCategory: 'Legal help',
    region: 'Amhara',
    town: 'Bahir Dar',
    areaDescription: 'Bahir Dar Town · District 4 Road (Demo Location)',
    coordinates: { x: 40, y: 31 },
    languagesSupported: ['Amharic', 'English'],
    contactPhone: 'Demo Line · +251 00 000 0102',
    contactHours: 'Mon – Fri, 09:00 – 16:30',
    safeContactNotes:
      'Free initial legal information without requiring national ID for preliminary consultation.',
    servicesOffered: [
      'Family & marriage rights guidance',
      'Documentation & reporting support',
      'Accompaniment to local courts if requested',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-10',
    summary:
      'A fictional demonstration legal guidance office explaining legal options in plain Amharic before any formal report is filed.',
    isDemoData: true,
  },
  {
    id: 'demo-org-03',
    name: 'Hawassa Community Health & Care Post (Demo)',
    serviceCategory: 'Healthcare',
    region: 'Sidama',
    town: 'Hawassa',
    areaDescription: 'Hawassa Sub-city · Lake Road Clinic Wing (Demo Location)',
    coordinates: { x: 49, y: 74 },
    languagesSupported: ['Amharic', 'Afaan Oromoo', 'Sidama (Demo)', 'English'],
    contactPhone: 'Demo Line · +251 00 000 0103',
    contactHours: 'Daily, 08:00 – 20:00',
    safeContactNotes:
      'Confidential female nurse intake room available upon arrival.',
    servicesOffered: [
      'Confidential medical examination',
      'Reproductive & adolescent health care',
      'Private nurse consultation',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-18',
    summary:
      'A fictional demonstration rural-access health clinic providing compassionate, confidential medical care.',
    isDemoData: true,
  },
  {
    id: 'demo-org-04',
    name: 'Bishoftu Safe Haven Support Network (Demo)',
    serviceCategory: 'Safety support',
    region: 'Oromia',
    town: 'Bishoftu',
    areaDescription: 'Bishoftu Area · Confidential Coordination Office (Demo)',
    coordinates: { x: 51, y: 54 },
    languagesSupported: ['Afaan Oromoo', 'Amharic'],
    contactPhone: 'Demo Line · +251 00 000 0104',
    contactHours: 'Mon – Sun, 08:00 – 19:00',
    safeContactNotes:
      'Coordinates safe planning and temporary referral pathways only after explicit consent.',
    servicesOffered: [
      'Personal safety planning',
      'Trusted transport coordination (demo)',
      'Peer support connections',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-12',
    summary:
      'A fictional demonstration safety planning organization focused on practical, discreet next steps.',
    isDemoData: true,
  },
  {
    id: 'demo-org-05',
    name: 'Jimma Youth & Girls Information Desk (Demo)',
    serviceCategory: 'Information only',
    region: 'Oromia',
    town: 'Jimma',
    areaDescription: 'Jimma Town · Community Library Annex (Demo Location)',
    coordinates: { x: 34, y: 65 },
    languagesSupported: ['Afaan Oromoo', 'Amharic', 'English'],
    contactPhone: 'Demo Line · +251 00 000 0105',
    contactHours: 'Tue – Sat, 09:00 – 17:00',
    safeContactNotes:
      'Walk-in information desk disguised as general youth literacy & skills resource.',
    servicesOffered: [
      'Printed & audio rights guides',
      'School continuation advice',
      'Anonymous question drop-off',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-05',
    summary:
      'A fictional demonstration resource center offering calm, stigma-free information for teenage girls and parents.',
    isDemoData: true,
  },
  {
    id: 'demo-org-06',
    name: 'Gondar Women Dignity & Counseling Hub (Demo)',
    serviceCategory: 'Counseling',
    region: 'Amhara',
    town: 'Gondar',
    areaDescription: 'Gondar · Kebele 09 Community Courtyard (Demo Location)',
    coordinates: { x: 39, y: 20 },
    languagesSupported: ['Amharic', 'English'],
    contactPhone: 'Demo Line · +251 00 000 0106',
    contactHours: 'Mon – Fri, 08:30 – 16:30',
    safeContactNotes:
      'Offers scheduled callbacks only during user-approved daytime hours.',
    servicesOffered: [
      'Trauma-informed counseling',
      'Support groups for young women',
      'Referrals to legal & health partners',
    ],
    demoStatusLabel: 'Demo Listing (Not Real Verification)',
    lastCheckedDate: '2026-02-16',
    summary:
      'A fictional demonstration counseling center built around privacy and respectful listening.',
    isDemoData: true,
  },
];
