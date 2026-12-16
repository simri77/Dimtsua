export type LanguageCode = 'en' | 'am' | 'om';

export type SupportCategory =
  'Counseling' | 'Legal help' | 'Healthcare' | 'Safety support' | 'Information only';

export type RequestStatus =
  | 'Submitted'
  | 'Awaiting consent'
  | 'Referred'
  | 'Under review'
  | 'Responded'
  | 'Closed'
  | 'Withdrawn';

export interface Organization {
  id: string;
  name: string;
  serviceCategory: SupportCategory;
  region: string;
  town: string;
  areaDescription: string;
  coordinates: { x: number; y: number }; // Relative coordinates on the regional schematic map
  languagesSupported: string[];
  contactPhone: string;
  contactHours: string;
  safeContactNotes: string;
  servicesOffered: string[];
  demoStatusLabel: string;
  lastCheckedDate: string;
  summary: string;
  isDemoData?: boolean;
}

export interface SupportRequestRecord {
  id?: string;
  referenceCode: string;
  uniqueUserId: string;
  generatedUsername?: string;
  generatedPassword?: string;
  userName: string;
  supportType: SupportCategory;
  selectedOrganizationId: string | null;
  selectedOrganizationName: string;
  situationMessage: string;
  hasAudioNote: boolean;
  audioDurationSec?: number;
  contactPhone: string;
  preferredContactMethod: string;
  safeContactTimes: string;
  consentGiven: boolean;
  consentTimestamp: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  timeline: {
    status: RequestStatus;
    date: string;
    note: string;
  }[];
  responses: {
    id: string;
    sender: string;
    date: string;
    message: string;
  }[];
  additionalNotes: {
    id: string;
    date: string;
    text: string;
  }[];
  isDemoData?: boolean;
}

export type QuestionTopic =
  | 'Understanding my rights'
  | 'Harassment'
  | 'Finding support'
  | 'Reporting violence'
  | 'Helping a friend'
  | 'Other';

export interface QuestionRecord {
  referenceCode: string;
  topic: QuestionTopic;
  language: LanguageCode;
  questionText: string;
  submittedAt: string;
  status: 'Answered' | 'Pending review';
  answerText?: string;
  answeredBy?: string;
  isDemoData?: boolean;
}

export type StoryPurpose =
  | 'Request help'
  | 'Awareness and education'
  | 'Inspiration'
  | 'Sharing experience'
  | 'Advice for other girls'
  | 'Other';

export interface StoryItem {
  id: string;
  title: string;
  purpose: Exclude<StoryPurpose, 'Request help'>;
  regionLabel: string;
  languageLabel: string;
  publishedDate: string;
  excerpt: string;
  body: string;
  isDemoData: boolean;
}

export interface GuidanceMaterial {
  id: string;
  topic: QuestionTopic;
  title: string;
  summary: string;
  keyPoints: string[];
  sourceNote: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}
