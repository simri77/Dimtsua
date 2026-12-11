import { FaqItem, GuidanceMaterial } from '../types';

export const DEMO_GUIDANCE_MATERIALS: GuidanceMaterial[] = [
  {
    id: 'guide-rights',
    topic: 'Understanding my rights',
    title: 'Your Right to Respect, Safety, and Consent',
    summary:
      'General educational information on personal dignity, consent, and seeking support without shame.',
    keyPoints: [
      'No one has the right to hurt, threaten, or force you into anything against your will.',
      'You have the right to ask questions and learn about medical, legal, and counseling options before making any decision.',
      'Seeking information does not obligate you to file a formal report.',
    ],
    sourceNote: 'General Educational Material · Not legal or medical advice',
  },
  {
    id: 'guide-harassment',
    topic: 'Harassment',
    title: 'Recognizing and Responding Safely to Harassment',
    summary:
      'Practical, non-judgmental steps when experiencing unwanted attention, threats, or pressure at school, work, or online.',
    keyPoints: [
      'Harassment is never your fault, regardless of where you were or what you were wearing.',
      'If it feels safe, write down dates, times, or save messages somewhere private—or ask a trusted person to hold notes.',
      'Connect with a counselor or trusted school/community focal person to discuss safe boundaries.',
    ],
    sourceNote: 'General Educational Material · Not legal or medical advice',
  },
  {
    id: 'guide-support',
    topic: 'Finding support',
    title: 'Types of Support Available in Communities',
    summary:
      'Understanding the difference between healthcare, psychosocial counseling, legal aid, and safety planning.',
    keyPoints: [
      'Healthcare clinics focus on physical recovery, injuries, and confidential reproductive health care.',
      'Counseling centers offer a calm space to talk through fear, stress, or difficult choices.',
      'Legal aid desks explain your rights under local laws so you can decide whether to report.',
    ],
    sourceNote: 'General Educational Material · Not legal or medical advice',
  },
  {
    id: 'guide-reporting',
    topic: 'Reporting violence',
    title: 'What Happens When You Decide Whether to Report',
    summary:
      'An overview of voluntary reporting and why your consent matters at every stage.',
    keyPoints: [
      'You can seek medical care or counseling even if you are not ready to speak with police.',
      'If you choose to report, ask if a female officer or support worker can assist you.',
      'Her Voice never sends your information to authorities or organizations without your explicit consent.',
    ],
    sourceNote: 'General Educational Material · Not legal or medical advice',
  },
  {
    id: 'guide-friend',
    topic: 'Helping a friend',
    title: 'Supporting a Friend or Sister with Care',
    summary:
      'How to be a steady, safe ally when someone close to you shares something painful.',
    keyPoints: [
      'Believe her and listen patiently without blaming or interrupting.',
      'Keep what she told you confidential unless she is in immediate life-threatening danger.',
      'Offer to sit with her while she explores trusted local services at her own pace.',
    ],
    sourceNote: 'General Educational Material · Not legal or medical advice',
  },
];

export const DEMO_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Privacy & Accounts',
    question: 'Do I need to create an account or give my real name?',
    answer:
      'No. You never need an account, email address, or real name to browse organizations, ask an anonymous question, or submit a support request. Your name and phone number are completely optional.',
  },
  {
    id: 'faq-2',
    category: 'Privacy & Accounts',
    question: 'When is logging in required, and how do I stay safe on a shared phone?',
    answer:
      'Find Help, I Need Help, Ask a Question, and Share a Story can all be used without logging in. Only Follow Up requires signing in for an added layer of privacy. Because websites cannot clear browser history or mobile network logs on your behalf, use a private/incognito browser tab and clear history manually afterward on shared devices.',
  },
  {
    id: 'faq-3',
    category: 'Consent & Support Requests',
    question: 'Will my message be sent to an organization automatically?',
    answer:
      'Never. In the I Need Help form, Step 5 shows you the exact information you entered and the organization you selected. Nothing is shared unless you explicitly choose Agree. Consent is never preselected.',
  },
  {
    id: 'faq-4',
    category: 'Follow Up',
    question: 'Why do I need both a Reference Code and a Unique User ID to follow up?',
    answer:
      'Requiring both credentials helps protect your request from anyone guessing a simple code. Keep your Reference Code, Unique User ID, and username in a safe place—if you lose them, you will need to submit a new request.',
  },
  {
    id: 'faq-5',
    category: 'Emergency',
    question: 'Can I use Her Voice in a life-threatening emergency?',
    answer:
      'No. Her Voice is not an emergency response service and cannot send immediate rescue. If you are in immediate physical danger, seek safety with a trusted neighbor, community health post, or local police/emergency services.',
  },
  {
    id: 'faq-6',
    category: 'Location & Data',
    question: 'Does Find Help track my GPS location?',
    answer:
      'No. Her Voice does not request GPS permissions or track your physical location. You can search for support organizations manually by town, region, service type, or language.',
  },
];
