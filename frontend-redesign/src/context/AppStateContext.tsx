import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import {
  LanguageCode,
  QuestionRecord,
  QuestionTopic,
  RequestStatus,
  StoryItem,
  SupportRequestRecord,
  SupportCategory,
} from '../types';
import { ApiError, apiRequest } from '../api/client';

const SESSION_STORAGE_KEY = 'her_voice_session_state_v1';
const THEME_STORAGE_KEY = 'her_voice_theme_v1';

export type ThemeMode = 'light' | 'dark';

export interface AuthUser {
  id: string;
  username: string;
  role: 'user';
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
  authLoading: boolean;
  login: (username: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  requests: SupportRequestRecord[];
  createSupportRequest: (
    payload: Omit<
      SupportRequestRecord,
      | 'referenceCode'
      | 'uniqueUserId'
      | 'status'
      | 'createdAt'
      | 'updatedAt'
      | 'timeline'
      | 'responses'
      | 'additionalNotes'
    > & { audioBlob?: Blob },
  ) => Promise<SupportRequestRecord>;
  lookupSupportRequestRemote: (
    referenceCode: string,
    uniqueUserId: string,
  ) => Promise<FollowUpLookupResult>;
  addFollowUpNoteRemote: (
    referenceCode: string,
    uniqueUserId: string,
    noteText: string,
  ) => Promise<FollowUpLookupResult>;
  withdrawSupportRequestRemote: (
    referenceCode: string,
    uniqueUserId: string,
  ) => Promise<FollowUpLookupResult>;
  questions: QuestionRecord[];
  submitAnonymousQuestion: (
    topic: QuestionTopic,
    language: LanguageCode,
    questionText: string,
  ) => QuestionRecord;
  findQuestionByCode: (referenceCode: string) => QuestionRecord | undefined;
  stories: StoryItem[];
  submitCommunityStory: (
    title: string,
    purpose: Exclude<StoryItem['purpose'], never>,
    regionLabel: string,
    body: string,
  ) => Promise<void>;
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

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedSessionState>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedSessionState>;
        return {
          language: parsed.language || 'en',
          languageConfirmed: Boolean(parsed.languageConfirmed),
          lowBandwidthMode: Boolean(parsed.lowBandwidthMode),
          requests: parsed.requests || [],
          questions: parsed.questions || [],
          stories: parsed.stories || [],
        };
      }
    } catch {
      // Ignore storage errors on restricted browsers
    }
    return {
      language: 'en',
      languageConfirmed: false,
      lowBandwidthMode: false,
      requests: [],
      questions: [],
      stories: [],
    };
  });

  // Authentication is restored from secure HTTP-only cookies, never browser storage.
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const recoverSession = async () => {
      try {
        const result = await apiRequest<{ user: AuthUser }>('/api/auth/user/me');
        if (active) setCurrentUser(result.user);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          try {
            await apiRequest<{ refreshed: boolean }>('/api/auth/refresh', { method: 'POST' });
            const result = await apiRequest<{ user: AuthUser }>('/api/auth/user/me');
            if (active) setCurrentUser(result.user);
          } catch {
            if (active) setCurrentUser(null);
          }
        } else if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void recoverSession();
    return () => {
      active = false;
    };
  }, []);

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
      await apiRequest<{ username: string }>('/api/auth/user/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      const result = await apiRequest<{ user: AuthUser }>('/api/auth/user/me');
      setCurrentUser(result.user);
      return { ok: true };
    } catch (error) {
      if (error instanceof ApiError) {
        return { ok: false, error: error.message };
      }
      return { ok: false, error: 'Unable to log in.' };
    }
  };

  const logout = async (): Promise<void> => {
    setCurrentUser(null);
    try {
      await apiRequest<{ loggedOut: boolean }>('/api/auth/logout', { method: 'POST' });
    } catch {
      // Cookie cleanup is best-effort when the network is unavailable.
    }
  };

  const createSupportRequest: AppStateContextValue['createSupportRequest'] = async (payload) => {
    const { audioBlob, ...requestPayload } = payload;
    const selectedOrganizationId =
      requestPayload.consentGiven &&
      requestPayload.selectedOrganizationId &&
      !requestPayload.selectedOrganizationId.startsWith('demo')
        ? requestPayload.selectedOrganizationId
        : undefined;
    const contactDetails = [requestPayload.userName, requestPayload.contactPhone]
      .map((value) => value.trim())
      .filter(Boolean)
      .join(' | ');

    const result = await apiRequest<{
      id: string;
      referenceCode: string;
      status: 'submitted' | 'referred' | 'in_review' | 'responded' | 'closed' | 'withdrawn';
      createdAt: string;
      credentials: { username: string; password: string };
    }>('/api/requests', {
      method: 'POST',
      body: JSON.stringify({
        supportType: requestPayload.supportType,
        message: requestPayload.situationMessage || 'Information request',
        contactDetails: contactDetails || undefined,
        safeContactTime: requestPayload.safeContactTimes,
        consentToShare: requestPayload.consentGiven,
        organizationId: selectedOrganizationId,
      }),
    });

    if (audioBlob) {
      await apiRequest<{ username: string }>('/api/auth/user/login', {
        method: 'POST',
        body: JSON.stringify({
          username: result.credentials.username,
          password: result.credentials.password,
        }),
      });
      const form = new FormData();
      form.append('audio', audioBlob, 'voice-note.webm');
      await apiRequest<{ uploaded: boolean }>(
        `/api/requests/my/${encodeURIComponent(result.id)}/audio`,
        {
          method: 'POST',
          body: form,
          headers: undefined,
        },
      );
      const session = await apiRequest<{ user: AuthUser }>('/api/auth/user/me');
      setCurrentUser(session.user);
    }

    const statusMap: Record<typeof result.status, RequestStatus> = {
      submitted: 'Submitted',
      referred: 'Referred',
      in_review: 'Under review',
      responded: 'Responded',
      closed: 'Closed',
      withdrawn: 'Withdrawn',
    };
    const status = statusMap[result.status];
    const createdAt = result.createdAt.slice(0, 10);
    const newRecord: SupportRequestRecord = {
      ...requestPayload,
      referenceCode: result.referenceCode,
      uniqueUserId: '',
      generatedUsername: result.credentials.username,
      generatedPassword: result.credentials.password,
      status,
      createdAt,
      updatedAt: createdAt,
      timeline: [
        {
          status,
          date: createdAt,
          note: payload.consentGiven
            ? `Request submitted with explicit consent for ${payload.selectedOrganizationName}.`
            : 'Saved without referral consent.',
        },
      ],
      responses: [],
      additionalNotes: [],
    };

    setState((prev) => ({
      ...prev,
      requests: [newRecord, ...prev.requests],
    }));
    return newRecord;
  };

  const syncServerRecord = (record: SupportRequestRecord) => {
    setState((prev) => {
      const exists = prev.requests.some(
        (r) =>
          r.referenceCode.toUpperCase() === record.referenceCode.toUpperCase() &&
          r.uniqueUserId.toUpperCase() === record.uniqueUserId.toUpperCase(),
      );
      return {
        ...prev,
        requests: exists
          ? prev.requests.map((r) =>
              r.referenceCode.toUpperCase() === record.referenceCode.toUpperCase() &&
              r.uniqueUserId.toUpperCase() === record.uniqueUserId.toUpperCase()
                ? record
                : r,
            )
          : [record, ...prev.requests],
      };
    });
  };

  const lookupSupportRequestRemote = async (
    referenceCode: string,
    uniqueUserId: string,
  ): Promise<FollowUpLookupResult> => {
    try {
      const result = await apiRequest<{
        request: {
          _id: string;
          supportType: string;
          message: string;
          status: 'submitted' | 'referred' | 'in_review' | 'responded' | 'closed' | 'withdrawn';
          consentToShare: boolean;
          organizationId?: { name?: string };
          updates: Array<{ status: string; note?: string; createdAt: string }>;
          notes: Array<{ _id?: string; text: string; createdAt: string }>;
          createdAt: string;
          updatedAt: string;
        };
      }>(`/api/requests/my/${encodeURIComponent(uniqueUserId)}`);
      const request = result.request;
      const statusMap: Record<typeof request.status, RequestStatus> = {
        submitted: 'Submitted',
        referred: 'Referred',
        in_review: 'Under review',
        responded: 'Responded',
        closed: 'Closed',
        withdrawn: 'Withdrawn',
      };
      const record: SupportRequestRecord = {
        id: request._id,
        referenceCode,
        uniqueUserId,
        generatedUsername: currentUser?.username,
        userName: currentUser?.username ?? 'Anonymous',
        supportType: request.supportType as SupportCategory,
        selectedOrganizationId: null,
        selectedOrganizationName: request.organizationId?.name ?? 'No external referral',
        situationMessage: request.message,
        hasAudioNote: false,
        contactPhone: '',
        preferredContactMethod: '',
        safeContactTimes: '',
        consentGiven: request.consentToShare,
        consentTimestamp: request.createdAt,
        status: statusMap[request.status],
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        timeline: request.updates.map((update) => ({
          status: statusMap[update.status as typeof request.status] ?? 'Submitted',
          date: update.createdAt,
          note: update.note ?? '',
        })),
        responses: [],
        additionalNotes: request.notes.map((note) => ({
          id: note._id ?? `${request._id}-${note.createdAt}`,
          date: note.createdAt,
          text: note.text,
        })),
      };
      syncServerRecord(record);
      return { record };
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      return {
        error:
          error instanceof ApiError ? error.message : 'Unable to check follow-up status right now.',
      };
    }
  };

  const addFollowUpNoteRemote = async (
    referenceCode: string,
    uniqueUserId: string,
    noteText: string,
  ): Promise<FollowUpLookupResult> => {
    try {
      await apiRequest<{ note: { text: string } }>(
        `/api/requests/my/${encodeURIComponent(uniqueUserId)}/notes`,
        {
          method: 'POST',
          body: JSON.stringify({ text: noteText }),
        },
      );
      return await lookupSupportRequestRemote(referenceCode, uniqueUserId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      return {
        error: error instanceof ApiError ? error.message : 'Network error while saving note.',
      };
    }
  };

  const withdrawSupportRequestRemote = async (
    referenceCode: string,
    uniqueUserId: string,
  ): Promise<FollowUpLookupResult> => {
    try {
      await apiRequest<{ status: string }>(
        `/api/requests/my/${encodeURIComponent(uniqueUserId)}/withdraw`,
        {
          method: 'PATCH',
        },
      );
      return await lookupSupportRequestRemote(referenceCode, uniqueUserId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setCurrentUser(null);
        return { unauthorized: true, error: 'Session expired. Please log in again.' };
      }
      return {
        error:
          error instanceof ApiError ? error.message : 'Network error while withdrawing request.',
      };
    }
  };

  const submitAnonymousQuestion: AppStateContextValue['submitAnonymousQuestion'] = (
    topic,
    language,
    questionText,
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
    body,
  ) => {
    const purposeMap: Record<
      StoryItem['purpose'],
      'other' | 'awareness' | 'inspiration' | 'sharing' | 'advice'
    > = {
      'Awareness and education': 'awareness',
      Inspiration: 'inspiration',
      'Sharing experience': 'sharing',
      'Advice for other girls': 'advice',
      Other: 'other',
    };
    const purposeValue = purposeMap[purpose];
    const content = [
      title.trim() ? `Title: ${title.trim()}` : '',
      regionLabel.trim() ? `Region: ${regionLabel.trim()}` : '',
      body.trim(),
    ]
      .filter(Boolean)
      .join('\n\n');

    return apiRequest<{ id: string; status: 'pending'; createdAt: string }>('/api/stories', {
      method: 'POST',
      body: JSON.stringify({
        content,
        purpose: purposeValue,
        language: state.language,
      }),
    }).then(() => undefined);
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
        isAuthenticated: Boolean(currentUser),
        authLoading,
        login,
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
