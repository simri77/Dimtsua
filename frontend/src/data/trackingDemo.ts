import { QuestionRecord, SupportRequestRecord } from '../types';

/**
 * Fictional demonstration tracking records.
 * Requires BOTH referenceCode and uniqueUserId to view in Follow Up.
 * Replace with REST API calls (e.g. POST /api/v1/requests/lookup) in production.
 */
export const INITIAL_DEMO_REQUESTS: SupportRequestRecord[] = [
  {
    referenceCode: 'HV-DEMO-4821',
    uniqueUserId: 'UID-1042-A',
    userName: 'SelamDemo',
    supportType: 'Counseling',
    selectedOrganizationId: 'demo-org-01',
    selectedOrganizationName: 'Selam Rural Women Listening Center (Demo)',
    situationMessage:
      'Demo entry: Looking for someone to speak with privately about family pressure.',
    hasAudioNote: false,
    contactPhone: '',
    preferredContactMethod: 'No direct contact — I will follow up using my code',
    safeContactTimes: 'Afternoons only (14:00 – 16:00)',
    consentGiven: true,
    consentTimestamp: '2026-02-15T10:15:00Z',
    status: 'Responded',
    createdAt: '2026-02-15',
    updatedAt: '2026-02-17',
    timeline: [
      {
        status: 'Submitted',
        date: '2026-02-15',
        note: 'Request recorded locally in demonstration session.',
      },
      {
        status: 'Referred',
        date: '2026-02-15',
        note: 'Shared with Selam Rural Women Listening Center (Demo) with explicit consent.',
      },
      {
        status: 'Under review',
        date: '2026-02-16',
        note: 'A female counselor reviewed your preferences.',
      },
      {
        status: 'Responded',
        date: '2026-02-17',
        note: 'A supportive reply has been posted below.',
      },
    ],
    responses: [
      {
        id: 'resp-1',
        sender: 'Counselor Team · Selam Listening Center (Demo)',
        date: '2026-02-17',
        message:
          'Hello. Thank you for reaching out safely. You do not need to share your real name or phone number unless you wish to. Whenever you are ready to talk, our female counselors are available Monday to Saturday between 14:00 and 16:00 using our demo line, or you can leave an additional note here.',
      },
    ],
    additionalNotes: [],
    isDemoData: true,
  },
  {
    referenceCode: 'HV-DEMO-7390',
    uniqueUserId: 'UID-8819-B',
    userName: 'Anonymous',
    supportType: 'Legal help',
    selectedOrganizationId: 'demo-org-02',
    selectedOrganizationName: 'Mekdela Legal Aid & Rights Clinic (Demo)',
    situationMessage: 'Demo entry: Questions about legal rights and options.',
    hasAudioNote: false,
    contactPhone: '',
    preferredContactMethod: 'No direct contact — I will follow up using my code',
    safeContactTimes: 'Flexible',
    consentGiven: false,
    consentTimestamp: '2026-02-18T09:00:00Z',
    status: 'Awaiting consent',
    createdAt: '2026-02-18',
    updatedAt: '2026-02-18',
    timeline: [
      {
        status: 'Submitted',
        date: '2026-02-18',
        note: 'Draft request saved without organization referral.',
      },
      {
        status: 'Awaiting consent',
        date: '2026-02-18',
        note: 'Waiting for explicit consent before sharing details.',
      },
    ],
    responses: [],
    additionalNotes: [],
    isDemoData: true,
  },
];

export const INITIAL_DEMO_QUESTIONS: QuestionRecord[] = [
  {
    referenceCode: 'Q-DEMO-319',
    topic: 'Understanding my rights',
    language: 'en',
    questionText: 'Can I ask a clinic or counselor for advice without telling my family first?',
    submittedAt: '2026-02-14',
    status: 'Answered',
    answeredBy: 'General Guidance Library (Demo)',
    answerText:
      'General Information: Many community health centers and support organizations allow individuals to ask general questions privately without requiring family members to be present. However, confidentiality rules can vary depending on age, local clinic policies, and immediate safety risks. Always ask a provider about their privacy rules before sharing identifying details.',
    isDemoData: true,
  },
  {
    referenceCode: 'Q-DEMO-504',
    topic: 'Helping a friend',
    language: 'en',
    questionText: 'My friend is scared to report what happened. How can I help her safely?',
    submittedAt: '2026-02-16',
    status: 'Answered',
    answeredBy: 'General Guidance Library (Demo)',
    answerText:
      'General Information: Start by listening calmly without pressuring her to take action before she feels ready. Help her explore safe options—such as medical care, emotional counseling, or speaking with a trusted adult—and respect her choices. Avoid writing sensitive details in places others might see on a shared phone.',
    isDemoData: true,
  },
];
