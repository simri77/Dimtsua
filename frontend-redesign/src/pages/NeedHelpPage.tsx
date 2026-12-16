import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppState } from '../context/AppStateContext';
import { AudioGuide } from '../components/AudioGuide';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';
import { Organization, SupportCategory, SupportRequestRecord } from '../types';
import { ApiError, apiRequest } from '../api/client';

const SUPPORT_TYPES: {
  type: SupportCategory;
  description: string;
}[] = [
  {
    type: 'Counseling',
    description: 'Talk privately with a trained female listener for emotional care.',
  },
  {
    type: 'Legal help',
    description: 'Learn your rights and legal options before making decisions.',
  },
  {
    type: 'Healthcare',
    description: 'Connect with a confidential clinic or nurse for medical support.',
  },
  {
    type: 'Safety support',
    description: 'Discuss practical safety planning and discreet local options.',
  },
  {
    type: 'Information only',
    description: 'Receive plain guidance without being referred to any organization.',
  },
];

const CONTACT_METHODS = [
  'No direct contact — I will follow up using my code',
  'Phone call',
  'SMS text message',
  'In-person visit through local center',
];

const SAFE_TIMES = [
  'Morning (08:00 – 12:00)',
  'Afternoon (12:00 – 17:00)',
  'Evening (17:00 – 20:00)',
  'Any daytime hours',
  'Do not contact me directly',
];

const STEP_LABELS = ['Support', 'Situation', 'Contact', 'Privacy', 'Consent', 'Done'];

export const NeedHelpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { createSupportRequest, isAuthenticated } = useAppState();

  const initialTypeParam = searchParams.get('type') as SupportCategory | null;
  const initialOrgId = searchParams.get('orgId') || '';

  const [step, setStep] = useState<number>(1);
  const [supportType, setSupportType] = useState<SupportCategory | ''>(
    initialTypeParam && SUPPORT_TYPES.some((s) => s.type === initialTypeParam)
      ? initialTypeParam
      : '',
  );
  const [selectedOrgId, setSelectedOrgId] = useState<string>(initialOrgId);
  const [situationMessage, setSituationMessage] = useState('');
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  // Optional audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [hasAudioNote, setHasAudioNote] = useState(false);
  const [audioNoteNotice, setAudioNoteNotice] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Step 3: Contact Preferences (all optional)
  const [userName, setUserName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState(CONTACT_METHODS[0]);
  const [safeContactTimes, setSafeContactTimes] = useState(SAFE_TIMES[4]);

  // Step 5: Explicit Consent (never preselected)
  const [consentChoice, setConsentChoice] = useState<'agree' | 'decline' | null>(null);

  // Validation & Submission
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<SupportRequestRecord | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{
      organizations: Array<{
        _id: string;
        name?: string;
        organizationName?: string;
        description: string;
        services: string[];
        location?: { region: string; city: string; address: string };
      }>;
    }>('/api/organizations')
      .then((result) => {
        if (!active) return;
        setOrganizations(
          result.organizations.map((org) => ({
            id: org._id,
            name: org.name ?? org.organizationName ?? 'Support Organization',
            serviceCategory: 'Information only',
            region: org.location?.region ?? '',
            town: org.location?.city ?? '',
            areaDescription: org.location?.address ?? '',
            coordinates: { x: 50, y: 50 },
            languagesSupported: [],
            contactPhone: '',
            contactHours: '',
            safeContactNotes: org.description,
            servicesOffered: org.services,
            demoStatusLabel: 'Verified',
            lastCheckedDate: '',
            summary: org.description,
            isDemoData: false,
          })),
        );
      })
      .catch(() => {
        if (active) setOrganizations([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const selectedOrg = organizations.find((o) => o.id === selectedOrgId) || null;
  const orgDisplayName =
    supportType === 'Information only'
      ? 'No external organization (Information only)'
      : selectedOrg
        ? selectedOrg.name
        : 'General Support Coordination';

  const startRecording = async () => {
    setErrorMsg('');
    setAudioNoteNotice('');
    setRecordingSec(0);

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          audioBlobRef.current = blob;
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
          setHasAudioNote(true);
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
        recordTimerRef.current = window.setInterval(() => {
          setRecordingSec((s) => s + 1);
        }, 1000);
        return;
      } catch {
        // Fallback timer if microphone permission is unavailable or declined
      }
    }

    setAudioNoteNotice('Microphone access unavailable. No audio recording has been created.');
    setIsRecording(true);
    recordTimerRef.current = window.setInterval(() => {
      setRecordingSec((s) => s + 1);
    }, 1000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      setHasAudioNote(false);
    }
  };

  const clearRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    audioBlobRef.current = null;
    setHasAudioNote(false);
    setRecordingSec(0);
    setIsPlayingAudio(false);
    setAudioNoteNotice('');
  };

  const togglePlayRecording = () => {
    if (!audioElRef.current) return;
    if (isPlayingAudio) {
      audioElRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioElRef.current.play().catch(() => {});
      setIsPlayingAudio(true);
    }
  };

  const handleNext = () => {
    setErrorMsg('');

    if (step === 1 && !supportType) {
      setErrorMsg('Please choose one type of support to continue.');
      return;
    }

    if (step === 3 && contactPhone.trim()) {
      const cleaned = contactPhone.replace(/[\s\-+()]/g, '');
      if (!/^\d{7,15}$/.test(cleaned)) {
        setErrorMsg(
          'If you enter a phone number, please enter 7 to 15 digits, or leave the phone field blank.',
        );
        return;
      }
    }

    if (step < 5) {
      setStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (step > 1) {
      setStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (saveWithoutConsent = false) => {
    setErrorMsg('');
    if (!saveWithoutConsent && consentChoice !== 'agree') {
      setErrorMsg(
        'Please select "Agree" to share your request with the selected organization, or choose "Decline".',
      );
      return;
    }

    const finalSupportType: SupportCategory = supportType || 'Information only';
    setIsSubmitting(true);
    try {
      const record = await createSupportRequest({
        userName: userName.trim() || 'Anonymous',
        supportType: finalSupportType,
        selectedOrganizationId: saveWithoutConsent ? null : selectedOrg?.id || null,
        selectedOrganizationName: saveWithoutConsent
          ? 'Not referred (User declined external sharing)'
          : orgDisplayName,
        situationMessage: situationMessage.trim(),
        hasAudioNote,
        audioDurationSec: hasAudioNote ? recordingSec : undefined,
        contactPhone: contactPhone.trim(),
        preferredContactMethod,
        safeContactTimes,
        consentGiven: !saveWithoutConsent && consentChoice === 'agree',
        consentTimestamp: new Date().toISOString(),
        audioBlob: audioBlobRef.current ?? undefined,
      });

      setSubmittedRecord(record);
      setStep(6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to submit the support request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(label);
    }
  };

  const stepAudioTranscripts: Record<number, string> = {
    1: 'Step 1 of 6. Choose the kind of support you want right now, such as counseling, legal help, healthcare, safety support, or information only.',
    2: 'Step 2 of 6. You can write or record a short message if you want to, or leave this step empty and continue.',
    3: 'Step 3 of 6. Name and phone number are completely optional. You can choose to follow up only using your private code.',
    4: 'Step 4 of 6. Read carefully about what information is collected, why it is collected, who sees it, and privacy limits on shared phones.',
    5: 'Step 5 of 6. Review the exact details and choose Agree or Decline. Nothing is shared without your explicit choice.',
    6: 'Step 6 of 6. Your support request is saved. Copy your reference code and generated login credentials and keep them safe.',
  };

  return (
    <PageTransition>
      <PageHeader
        eyebrow={`Guided Support Request · Step ${step} of 6`}
        title="I Need Help"
        description="Move step by step at your own pace. Sharing your name, phone number, or details is always optional, and nothing is shared without your consent."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-6">
        {/* Interactive Step Progress Indicator */}
        <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4 sm:p-5 hv-card-shadow space-y-3">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCompleted = step > stepNum;
              const isCurrent = step === stepNum;
              return (
                <div key={label} className="text-center">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      isCompleted || isCurrent
                        ? 'bg-[#563477] dark:bg-[#A98BCB]'
                        : 'bg-[#E8DDF1] dark:bg-[#21192B]'
                    }`}
                  />
                  <p
                    className={`mt-1.5 text-[11px] sm:text-xs font-medium truncate ${
                      isCurrent
                        ? 'text-[#563477] dark:text-[#D6B879] font-semibold'
                        : isCompleted
                          ? 'text-[#30243C] dark:text-[#F8F5FA]'
                          : 'text-[#30243C]/45 dark:text-[#C2B8CB]/50'
                    }`}
                  >
                    {stepNum}. {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <AudioGuide
          title={`Listen to Step ${step} instructions`}
          transcript={stepAudioTranscripts[step]}
          durationLabel="0:18"
        />

        {/* Animated Step Content Card */}
        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-6 overflow-hidden">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#D6B879] p-4 flex items-start gap-3 text-sm text-[#30243C] dark:text-[#F8F5FA]"
            >
              <AlertCircle
                className="h-5 w-5 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p>{errorMsg}</p>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {/* STEP 1: Support Type */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      What type of support are you looking for?
                    </h2>
                    <p className="mt-1.5 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                      Choose one option below. You can change your mind at any step.
                    </p>
                  </div>

                  <div className="space-y-3" role="radiogroup" aria-label="Type of support">
                    {SUPPORT_TYPES.map((item) => {
                      const selected = supportType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            setSupportType(item.type);
                            setErrorMsg('');
                          }}
                          className={`w-full text-left min-h-[60px] p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                            selected
                              ? 'bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB] shadow-sm'
                              : 'bg-[#F4EFF8]/50 dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1]/60 dark:hover:bg-[#3A2C4A]'
                          }`}
                        >
                          <div>
                            <p className="text-base font-semibold">{item.type}</p>
                            <p
                              className={`text-sm mt-1 ${
                                selected
                                  ? 'text-white/85 dark:text-[#17121F]/85'
                                  : 'text-[#30243C]/75 dark:text-[#C2B8CB]'
                              }`}
                            >
                              {item.description}
                            </p>
                          </div>
                          <span
                            className={`h-6 w-6 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                              selected
                                ? 'bg-[#D6B879] border-[#D6B879] text-[#30243C]'
                                : 'border-[#A98BCB] bg-white dark:bg-[#17121F]'
                            }`}
                            aria-hidden="true"
                          >
                            {selected && <Check className="h-4 w-4" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {supportType && supportType !== 'Information only' && (
                    <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                      <label
                        htmlFor="preferred-org"
                        className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                      >
                        Preferred organization (optional)
                      </label>
                      <select
                        id="preferred-org"
                        value={selectedOrgId}
                        onChange={(e) => setSelectedOrgId(e.target.value)}
                        className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/40 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA]"
                      >
                        <option value="">General Support Coordination</option>
                        {organizations.map((org) => (
                          <option key={org.id} value={org.id}>
                            {org.name} — {org.town}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: Describe the Situation */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      Would you like to share what is happening?
                    </h2>
                    <p className="mt-1.5 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                      Sharing details is completely optional. You may skip this or share only what
                      feels comfortable.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="situation-text"
                      className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                    >
                      Written message (optional)
                    </label>
                    <textarea
                      id="situation-text"
                      rows={5}
                      value={situationMessage}
                      onChange={(e) => setSituationMessage(e.target.value)}
                      placeholder="You can describe your situation briefly, or leave this empty."
                      className="w-full p-4 rounded-2xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                          Optional voice message
                        </p>
                        <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB] mt-0.5">
                          If typing is difficult, you can record a brief audio note (optional).
                        </p>
                      </div>
                      {hasAudioNote && (
                        <span className="text-xs font-semibold text-[#563477] dark:text-[#D6B879] tabular-nums">
                          Recorded ({recordingSec}s)
                        </span>
                      )}
                    </div>

                    {audioNoteNotice && (
                      <p className="text-xs text-[#563477] dark:text-[#C5A9DF]">
                        {audioNoteNotice}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      {!isRecording && !hasAudioNote && (
                        <button
                          type="button"
                          onClick={startRecording}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-medium hover:bg-[#30243C] dark:hover:bg-[#C5A9DF] transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Mic className="h-4 w-4" aria-hidden="true" />
                          <span>Record Audio Note</span>
                        </button>
                      )}

                      {isRecording && (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#30243C] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-medium inline-flex items-center gap-2 cursor-pointer tabular-nums"
                        >
                          <Square
                            className="h-4 w-4 text-[#D6B879] dark:text-[#17121F]"
                            aria-hidden="true"
                          />
                          <span>Stop Recording ({recordingSec}s)</span>
                        </button>
                      )}

                      {hasAudioNote && (
                        <>
                          {audioUrl && (
                            <>
                              <audio
                                ref={audioElRef}
                                src={audioUrl}
                                onEnded={() => setIsPlayingAudio(false)}
                                className="hidden"
                              />
                              <button
                                type="button"
                                onClick={togglePlayRecording}
                                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                              >
                                {isPlayingAudio ? (
                                  <>
                                    <Pause className="h-4 w-4" aria-hidden="true" />
                                    <span>Pause Recording</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-4 w-4" aria-hidden="true" />
                                    <span>Play Recording</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={clearRecording}
                            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-white dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] text-sm font-medium hover:bg-[#E8DDF1]/50 dark:hover:bg-[#3A2C4A] inline-flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            <span>Remove Voice Note</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Contact Preferences */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      How would you prefer to stay in touch?
                    </h2>
                    <p className="mt-1.5 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                      Name and phone number are optional. If you prefer not to be contacted
                      directly, you can check updates privately using your code.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="user-name"
                        className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                      >
                        Name or safe nickname (optional)
                      </label>
                      <input
                        id="user-name"
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Leave blank to stay Anonymous"
                        className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                      >
                        Phone number (optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="Optional · only if safe to call/SMS"
                        className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-method"
                      className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                    >
                      Preferred contact method
                    </label>
                    <select
                      id="contact-method"
                      value={preferredContactMethod}
                      onChange={(e) => setPreferredContactMethod(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA]"
                    >
                      {CONTACT_METHODS.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="safe-times"
                      className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                    >
                      Safe contact times
                    </label>
                    <select
                      id="safe-times"
                      value={safeContactTimes}
                      onChange={(e) => setSafeContactTimes(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA]"
                    >
                      {SAFE_TIMES.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 4: Privacy Explanation */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="h-6 w-6 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                        Before you decide: how your privacy works
                      </h2>
                      <p className="mt-1 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                        Please read how your details are handled before reviewing consent.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
                    <div className="rounded-2xl bg-[#F4EFF8]/60 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4">
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                        1. What information is collected and why
                      </p>
                      <p className="mt-1">
                        Only the support type, optional message or voice note, and optional contact
                        preferences you entered in Steps 1–3—solely so the support service you
                        choose understands how to help you safely. No GPS location or account
                        profile is collected.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F4EFF8]/60 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4">
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                        2. Who may access it and how it is shared
                      </p>
                      <p className="mt-1">
                        Nothing is shared with any organization unless you explicitly choose
                        &ldquo;Agree&rdquo; in Step 5. If you agree, only the selected organization
                        receives the exact summary you approve.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F4EFF8]/60 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4">
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                        3. Confidentiality limitations
                      </p>
                      <p className="mt-1">
                        Support organizations follow confidentiality practices, though in cases of
                        immediate life-threatening harm, responders may have legal duties to protect
                        safety. On shared phones, someone with device access could see browser
                        history or saved codes.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F4EFF8]/60 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4">
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                        4. Submission disclosure
                      </p>
                      <p className="mt-1">
                        This submission is sent securely to the Her Voice service. Information is
                        shared externally only with your explicit referral consent.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Explicit Consent */}
              {step === 5 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      Review and give your consent
                    </h2>
                    <p className="mt-1.5 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                      Nothing is sent without your explicit permission. Consent is never
                      preselected.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F4EFF8]/60 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                        Selected organization
                      </p>
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                        {orgDisplayName}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                      <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] mb-2">
                        Exact information to be shared if you agree:
                      </p>
                      <dl className="space-y-1.5 text-sm text-[#30243C] dark:text-[#F8F5FA]">
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">Support type:</dt>
                          <dd className="font-medium text-right">{supportType}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">Name / Handle:</dt>
                          <dd className="font-medium text-right">
                            {userName.trim() || 'Anonymous (not provided)'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">Phone number:</dt>
                          <dd className="font-medium text-right">
                            {contactPhone.trim() || 'Not provided'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">Contact method:</dt>
                          <dd className="font-medium text-right">{preferredContactMethod}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">
                            Safe contact times:
                          </dt>
                          <dd className="font-medium text-right">{safeContactTimes}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">
                            Voice note attached:
                          </dt>
                          <dd className="font-medium text-right">
                            {hasAudioNote ? `Yes (${recordingSec}s)` : 'No'}
                          </dd>
                        </div>
                        <div className="pt-2">
                          <dt className="text-[#30243C]/70 dark:text-[#C2B8CB]">Message:</dt>
                          <dd className="mt-1 rounded-xl bg-white dark:bg-[#17121F] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-3 text-xs leading-relaxed">
                            {situationMessage.trim() || 'No written details provided.'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div className="space-y-3" role="radiogroup" aria-label="Consent decision">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={consentChoice === 'agree'}
                      onClick={() => {
                        setConsentChoice('agree');
                        setErrorMsg('');
                      }}
                      className={`w-full text-left min-h-[54px] px-4 py-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        consentChoice === 'agree'
                          ? 'bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                          : 'bg-white dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A]'
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        Agree — Share this exact information with the selected organization
                      </span>
                      <span
                        className={`h-5 w-5 rounded-full border shrink-0 flex items-center justify-center ${
                          consentChoice === 'agree'
                            ? 'bg-[#D6B879] border-[#D6B879] text-[#30243C]'
                            : 'border-[#A98BCB]'
                        }`}
                      >
                        {consentChoice === 'agree' && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={consentChoice === 'decline'}
                      onClick={() => {
                        setConsentChoice('decline');
                        setErrorMsg('');
                      }}
                      className={`w-full text-left min-h-[54px] px-4 py-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        consentChoice === 'decline'
                          ? 'bg-[#30243C] dark:bg-[#D6B879] text-white dark:text-[#17121F] border-[#30243C] dark:border-[#D6B879]'
                          : 'bg-white dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A]'
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        Decline — Do not share my information with any organization
                      </span>
                      <span
                        className={`h-5 w-5 rounded-full border shrink-0 flex items-center justify-center ${
                          consentChoice === 'decline'
                            ? 'bg-[#D6B879] dark:bg-[#17121F] border-[#D6B879] dark:border-[#17121F] text-[#30243C] dark:text-[#D6B879]'
                            : 'border-[#A98BCB]'
                        }`}
                      >
                        {consentChoice === 'decline' && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  </div>

                  {consentChoice === 'decline' && (
                    <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#D6B879] dark:border-[#D6B879]/65 p-4 space-y-3">
                      <p className="text-sm text-[#30243C] dark:text-[#F8F5FA]">
                        Your choice is respected. Nothing will be shared with any organization. You
                        can save a private draft code without referral, or return to browse
                        information safely.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleSubmit(true)}
                          disabled={isSubmitting}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#30243C] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#563477] dark:hover:bg-[#C5A9DF] cursor-pointer"
                        >
                          Save Private Draft Code (No Referral)
                        </button>
                        <Link
                          to="/find-help"
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#A98BCB] bg-white dark:bg-[#2B2036] text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold inline-flex items-center"
                        >
                          Browse Directory Instead
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 6: Confirmation */}
              {step === 6 && submittedRecord && (
                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#D6B879] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF]">
                        Support Request Confirmation
                      </p>
                      <h2 className="mt-0.5 text-2xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                        Your request was submitted securely
                      </h2>
                      <p className="mt-1.5 text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                        Keep your Reference Code and generated login credentials private.
                      </p>
                    </div>
                  </div>

                  {/* Required Credential Warning */}
                  <div
                    role="note"
                    className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#D6B879] dark:border-[#D6B879]/65 p-4 text-sm text-[#30243C] dark:text-[#F8F5FA] leading-relaxed"
                  >
                    <strong>Important Notice:</strong> Save the generated username and password
                    somewhere private. They are required to access your personal follow-up page.
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8DDF1] dark:border-[#A98BCB]/20">
                      <div>
                        <p className="text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                          Reference Code
                        </p>
                        <p className="text-xl font-bold text-[#563477] dark:text-[#D6B879] tabular-nums tracking-wide">
                          {submittedRecord.referenceCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(submittedRecord.referenceCode, 'ref')}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8] dark:bg-[#2B2036] text-xs font-semibold text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copiedField === 'ref' ? 'Copied' : 'Copy Code'}</span>
                      </button>
                    </div>

                    {submittedRecord.generatedUsername && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-3">
                          <p className="text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                            Generated Username
                          </p>
                          <p className="mt-1 font-bold text-[#30243C] dark:text-[#F8F5FA] break-all">
                            {submittedRecord.generatedUsername}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-3">
                          <p className="text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                            Generated Password
                          </p>
                          <p className="mt-1 font-bold text-[#30243C] dark:text-[#F8F5FA] break-all">
                            {submittedRecord.generatedPassword}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      to={isAuthenticated ? '/follow-up' : '/login'}
                      state={isAuthenticated ? undefined : { from: '/follow-up' }}
                      className="min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
                    >
                      <span>
                        {isAuthenticated ? 'Go to Follow Up Page' : 'Log In to Follow Up'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/"
                      className="min-h-[48px] px-6 py-3 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] inline-flex items-center justify-center"
                    >
                      Return Home
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Step Navigation Buttons */}
          {step < 6 && (
            <div className="pt-5 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
              ) : (
                <span />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  disabled={consentChoice !== 'agree' || isSubmitting}
                  className={`min-h-[46px] px-6 py-2.5 rounded-xl text-sm font-semibold transition-all inline-flex items-center gap-2 ${
                    consentChoice === 'agree'
                      ? 'bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] hover:opacity-95 cursor-pointer'
                      : 'bg-[#E8DDF1] dark:bg-[#21192B] text-[#30243C]/50 dark:text-[#C2B8CB]/40 cursor-not-allowed'
                  }`}
                >
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Support Request'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </PageTransition>
  );
};
