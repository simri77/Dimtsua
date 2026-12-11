import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import { INITIAL_DEMO_QUESTIONS, INITIAL_DEMO_REQUESTS } from '../data/trackingDemo';
import {
  LanguageCode,
  QuestionRecord,
  QuestionTopic,
  RequestStatus,
  StoryItem,
  SupportRequestRecord,
} from '../types';
import { DEMO_STORIES } from '../data/stories';

const SESSION_STORAGE_KEY = 'her_voice_session_state_v1';
const THEME_STORAGE_KEY = 'her_voice_theme_v1';

export type ThemeMode = 'light' | 'dark';

export interface AuthUser {
  username: string;
}

interface PersistedSessionState {
  language: LanguageCode;
  languageConfirmed: boolean;
  lowBandwidthMode: boolean;
  requests: SupportRequestRecord[];
  questions: QuestionRecord[];
  stories: StoryItem[];
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface FollowUpLookupResult {
  record?: SupportRequestRecord;
  error?: string;
  unauthorized?: boolean;
}

interface AppStateContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  languageConfirmed: boolean;
  confirmLanguage: (lang: LanguageCode) => void;
  lowBandwidthMode: boolean;
  toggleLowBandwidthMode: () => void;
  t: TranslationDictionary;
  currentUser: AuthUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<AuthResult>;
  register: (username: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  requests: SupportRequestRecord[];
  createSupportRequest: (
    payload: Omit<
      SupportRequestRecord,
      'referenceCode' | 'uniqueUserId' | 'status' | 'createdAt' | 'updatedAt' | 'timeline' | 'responses' | 'additionalNotes'
    >
  ) => SupportRequestRecord;
  lookupSupportRequestRemote: (
    referenceCode: string,
    uniqueUserId: string
  ) => Promise<FollowUpLookupResult>;
  addFollowUpNoteRemote: (
    referenceCode: string,
    uniqueUserId: string,
    noteText: string
  ) => Promise<FollowUpLookupResult>;
  withdrawSupportRequestRemote: (
    referenceCode: string,
    uniqueUserId: string
  ) => Promise<FollowUpLookupResult>;
  questions: QuestionRecord[];
  submitAnonymousQuestion: (
    topic: QuestionTopic,
    language: LanguageCode,
    questionText: string
  ) => QuestionRecord;
  findQuestionByCode: (referenceCode: string) => QuestionRecord | undefined;
  stories: StoryItem[];
  submitCommunityStory: (
    title: string,
    purpose: Exclude<StoryItem['purpose'], never>,
    regionLabel: string,
    body: string
  ) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function generateSafeCode(prefix: string, length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${result}`;
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedSessionState>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedSessionState>;
        return {
          language: parsed.language || 'en',
          languageConfirmed: Boolean(parsed.languageConfirmed),
          lowBandwidthMode: Boolean(parsed.lowBandwidthMode),
          requests: parsed.requests || INITIAL_DEMO_REQUESTS,
          questions: parsed.questions || INITIAL_DEMO_QUESTIONS,
          stories: parsed.stories || DEMO_STORIES,
        };
      }
    } catch {
      // Ignore storage errors on restricted browsers
    }
    return {
      language: 'en',
      languageConfirmed: false,
      lowBandwidthMode: false,
      requests: INITIAL_DEMO_REQUESTS,
      questions: INITIAL_DEMO_QUESTIONS,
      stories: DEMO_STORIES,
    };
  });

  // In-memory Bearer token & authenticated user (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setLanguage = (lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang, languageConfirmed: true }));
  };

  const confirmLanguage = (lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang, languageConfirmed: true }));
  };

  const toggleLowBandwidthMode = () => {
    setState((prev) => ({ ...prev, lowBandwidthMode: !prev.lowBandwidthMode }));
  };

  const login = async (username: string, password: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || 'Unable to log in.' };
      }
      setAuthToken(data.token);
      setCurrentUser(data.user);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while connecting to authentication service.' };
    }
  };

  const register = async (username: string, password: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || 'Unable to create account.' };
      }
      setAuthToken(data.token);
      setCurrentUser(data.user);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while connecting to authentication service.' };
    }
  };

  const logout = async (): Promise<void> => {
    const tokenSnapshot = authToken;
    setAuthToken(null);
    setCurrentUser(null);
    if (tokenSnapshot) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenSnapshot}` },
        });
      } catch {
        // Ignore network error during logout cleanup
      }
    }
  };

  const createSupportRequest: AppStateContextValue['createSupportRequest'] = (payload) => {
    const today = new Date().toISOString().slice(0, 10);
    const referenceCode = generateSafeCode('HV-2026', 5);
    const uniqueUserId = generateSafeCode('UID', 5);
    const initialStatus: RequestStatus = payload.consentGiven
      ? 'Submitted'
      : 'Awaiting consent';

    const newRecord: SupportRequestRecord = {
      ...payload,
      referenceCode,
      uniqueUserId,
      status: initialStatus,
      createdAt: today,
      updatedAt: today,
      timeline: [
        {
          status: initialStatus,
          date: today,
          note: payload.consentGiven
            ? `Request submitted with explicit consent for ${payload.selectedOrganizationName}.`
            : 'Saved without referral consent.',
        },
      ],
      responses: [
        {
          id: `resp-${Date.now()}`,
          sender: 'Platform Confirmation (Demo)',
          date: today,
          message:
            'Your request has been logged in this frontend prototype. Keep your Reference Code and Unique User ID private to check for updates.',
        },
      ],
      additionalNotes: [],
      isDemoData: true,
    };

    setState((prev) => ({
      ...prev,
      requests: [newRecord, ...prev.requests],
    }));

    // Register anonymously with backend so authenticated Follow Up can query it later
    fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord),
    }).catch(() => {
      // Session state fallback remains available
    });

    return newRecord;
  };

  const syncServerRecord = (record: SupportRequestRecord) => {
    setState((prev) => {
      const exists = prev.requests.some(
        (r) =>
          r.referenceCode.toUpperCase() === record.referenceCode.toUpperCase() &&
          r.uniqueUserId.toUpperCase() === record.uniqueUserId.toUpperCase()
      );
      return {
        ...prev,
        requests: exists
          ? prev.requests.map((r) =>
              r.referenceCode.toUpperCase() === record.referenceCode.toUpperCase() &&
              r.uniqueUserId.toUpperCase() === record.uniqueUserId.toUpperCase()
                ? record
                : r
            )
          : [record, ...prev.requests],
      };
    });
  };

  const lookupSupportRequestRemote = async (
    referenceCode: string,
    uniqueUserId: string
  ): Promise<FollowUpLookupResult> => {
    if (!authToken) {
      return { unauthorized: true, error: 'Authentication required.' };
    }
    try {
      const res = await fetch('/api/follow-up/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ referenceCode, uniqueUserId }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      const data = (await res.json()) as {
        record?: SupportRequestRecord;
        error?: string;
      };
      if (!res.ok || !data.record) {
        return { error: data.error || 'No matching request found.' };
      }
      syncServerRecord(data.record);
      return { record: data.record };
    } catch {
      return { error: 'Unable to check follow-up status right now.' };
    }
  };

  const addFollowUpNoteRemote = async (
    referenceCode: string,
    uniqueUserId: string,
    noteText: string
  ): Promise<FollowUpLookupResult> => {
    if (!authToken) {
      return { unauthorized: true, error: 'Authentication required.' };
    }
    try {
      const res = await fetch('/api/follow-up/note', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ referenceCode, uniqueUserId, noteText }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      const data = (await res.json()) as {
        record?: SupportRequestRecord;
        error?: string;
      };
      if (!res.ok || !data.record) {
        return { error: data.error || 'Could not save update.' };
      }
      syncServerRecord(data.record);
      return { record: data.record };
    } catch {
      return { error: 'Network error while saving note.' };
    }
  };

  const withdrawSupportRequestRemote = async (
    referenceCode: string,
    uniqueUserId: string
  ): Promise<FollowUpLookupResult> => {
    if (!authToken) {
      return { unauthorized: true, error: 'Authentication required.' };
    }
    try {
      const res = await fetch('/api/follow-up/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ referenceCode, uniqueUserId }),
      });
      if (res.status === 401) {
        setAuthToken(null);
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      const data = (await res.json()) as {
        record?: SupportRequestRecord;
        error?: string;
      };
      if (!res.ok || !data.record) {
        return { error: data.error || 'Could not withdraw request.' };
      }
      syncServerRecord(data.record);
      return { record: data.record };
    } catch {
      return { error: 'Network error while withdrawing request.' };
    }
  };

  const submitAnonymousQuestion: AppStateContextValue['submitAnonymousQuestion'] = (
    topic,
    language,
    questionText
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const referenceCode = generateSafeCode('Q', 5);
    const record: QuestionRecord = {
      referenceCode,
      topic,
      language,
      questionText: questionText.trim(),
      submittedAt: today,
      status: 'Pending review',
      answerText:
        'Demo preview: Your anonymous question has been queued for review. Please keep your reference code to check back for general educational guidance.',
      isDemoData: true,
    };

    setState((prev) => ({
      ...prev,
      questions: [record, ...prev.questions],
    }));

    return record;
  };

  const findQuestionByCode = (referenceCode: string) => {
    const clean = referenceCode.trim().toUpperCase();
    return state.questions.find((q) => q.referenceCode.toUpperCase() === clean);
  };

  const submitCommunityStory: AppStateContextValue['submitCommunityStory'] = (
    title,
    purpose,
    regionLabel,
    body
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const item: StoryItem = {
      id: `user-demo-story-${Date.now()}`,
      title: title.trim() || 'Shared Reflection (Demo Preview)',
      purpose,
      regionLabel: regionLabel.trim() || 'Ethiopia (Demo Submission)',
      languageLabel:
        state.language === 'am'
          ? 'Amharic'
          : state.language === 'om'
            ? 'Afaan Oromoo'
            : 'English',
      publishedDate: today,
      excerpt: body.trim().slice(0, 150) + (body.trim().length > 150 ? '…' : ''),
      body: body.trim(),
      isDemoData: true,
    };
    void item;
  };

  return (
    <AppStateContext.Provider
      value={{
        theme,
        toggleTheme,
        language: state.language,
        setLanguage,
        languageConfirmed: state.languageConfirmed,
        confirmLanguage,
        lowBandwidthMode: state.lowBandwidthMode,
        toggleLowBandwidthMode,
        t: TRANSLATIONS[state.language],
        currentUser,
        isAuthenticated: Boolean(authToken && currentUser),
        login,
        register,
        logout,
        requests: state.requests,
        createSupportRequest,
        lookupSupportRequestRemote,
        addFollowUpNoteRemote,
        withdrawSupportRequestRemote,
        questions: state.questions,
        submitAnonymousQuestion,
        findQuestionByCode,
        stories: state.stories,
        submitCommunityStory,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
