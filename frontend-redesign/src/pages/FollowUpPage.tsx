import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  MessageSquarePlus,
  Search,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAppState } from '../context/AppStateContext';
import { RequestStatus, SupportRequestRecord } from '../types';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';
import { ApiError, apiRequest } from '../api/client';

const STATUS_SEQUENCE: RequestStatus[] = [
  'Submitted',
  'Awaiting consent',
  'Referred',
  'Under review',
  'Responded',
  'Closed',
  'Withdrawn',
];

export const FollowUpPage: React.FC = () => {
  const {
    currentUser,
    logout,
    lookupSupportRequestRemote,
    addFollowUpNoteRemote,
    withdrawSupportRequestRemote,
  } = useAppState();
  const navigate = useNavigate();

  const [referenceCode, setReferenceCode] = useState('');
  const [uniqueUserId, setUniqueUserId] = useState('');
  const [lookupAttempted, setLookupAttempted] = useState(false);
  const [matchedRecord, setMatchedRecord] = useState<SupportRequestRecord | undefined>(undefined);
  const [activeCreds, setActiveCreds] = useState<{
    ref: string;
    uid: string;
  } | null>(null);
  const [validationError, setValidationError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ownedRequests, setOwnedRequests] = useState<SupportRequestRecord[]>([]);
  const [ownedError, setOwnedError] = useState('');

  const [newNote, setNewNote] = useState('');
  const [noteMessage, setNoteMessage] = useState('');
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{
      requests: Array<{
        _id: string;
        supportType: string;
        status: 'submitted' | 'referred' | 'in_review' | 'responded' | 'closed' | 'withdrawn';
        organizationId?: { name?: string };
        createdAt: string;
        updatedAt: string;
      }>;
    }>('/api/requests/my')
      .then((result) => {
        if (!active) return;
        const statusMap: Record<
          'submitted' | 'referred' | 'in_review' | 'responded' | 'closed' | 'withdrawn',
          RequestStatus
        > = {
          submitted: 'Submitted',
          referred: 'Referred',
          in_review: 'Under review',
          responded: 'Responded',
          closed: 'Closed',
          withdrawn: 'Withdrawn',
        };
        setOwnedRequests(
          result.requests.map((request) => ({
            id: request._id,
            referenceCode: '',
            uniqueUserId: request._id,
            userName: currentUser?.username ?? 'Anonymous',
            supportType: request.supportType as SupportRequestRecord['supportType'],
            selectedOrganizationId: null,
            selectedOrganizationName: request.organizationId?.name ?? 'No external referral',
            situationMessage: '',
            hasAudioNote: false,
            contactPhone: '',
            preferredContactMethod: '',
            safeContactTimes: '',
            consentGiven: false,
            consentTimestamp: request.createdAt,
            status: statusMap[request.status],
            createdAt: request.createdAt,
            updatedAt: request.updatedAt,
            timeline: [],
            responses: [],
            additionalNotes: [],
          })),
        );
      })
      .catch((error) => {
        if (active) {
          setOwnedError(
            error instanceof ApiError ? error.message : 'Unable to load your requests.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [currentUser?.username]);

  const runLookup = async (ref: string, uid: string) => {
    setIsLoading(true);
    setValidationError('');
    setNoteMessage('');
    setConfirmWithdraw(false);

    const result = await lookupSupportRequestRemote(ref, uid);
    setIsLoading(false);

    if (result.unauthorized) {
      navigate('/login', { state: { from: '/follow-up' }, replace: true });
      return;
    }

    setLookupAttempted(true);
    setActiveCreds({ ref, uid });
    setMatchedRecord(result.record);
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceCode.trim() || !uniqueUserId.trim()) {
      setValidationError(
        'Both your Reference Code and your Unique User ID are required to follow up.',
      );
      return;
    }
    await runLookup(referenceCode.trim(), uniqueUserId.trim());
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCreds) return;
    if (!newNote.trim()) {
      setNoteMessage('Please enter additional information before saving.');
      return;
    }

    const result = await addFollowUpNoteRemote(activeCreds.ref, activeCreds.uid, newNote);
    if (result.unauthorized) {
      navigate('/login', { state: { from: '/follow-up' }, replace: true });
      return;
    }
    if (result.record) {
      setMatchedRecord(result.record);
      setNewNote('');
      setNoteMessage('Your additional information has been added to this request.');
    } else if (result.error) {
      setNoteMessage(result.error);
    }
  };

  const handleWithdraw = async () => {
    if (!activeCreds) return;
    const result = await withdrawSupportRequestRemote(activeCreds.ref, activeCreds.uid);
    if (result.unauthorized) {
      navigate('/login', { state: { from: '/follow-up' }, replace: true });
      return;
    }
    if (result.record) {
      setMatchedRecord(result.record);
    }
    setConfirmWithdraw(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <PageTransition>
      <PageHeader
        eyebrow={`Authenticated Access${currentUser ? ` · ${currentUser.username}` : ''}`}
        title="Follow Up on a Support Request"
        description="Enter both your private Reference Code and Unique User ID to check updates, read responses, add details, or withdraw your request."
        action={
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-[#D6B879]" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        }
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
            Your Support Requests
          </h2>
          {ownedError && (
            <p role="alert" className="text-sm text-[#563477] dark:text-[#D6B879]">
              {ownedError}
            </p>
          )}
          {!ownedError && ownedRequests.length === 0 && (
            <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
              No personal support requests have been submitted for this account.
            </p>
          )}
          {ownedRequests.map((request) => (
            <button
              type="button"
              key={request.id}
              onClick={() => void runLookup(request.id ?? '', request.id ?? '')}
              className="w-full text-left rounded-2xl border border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-[#F4EFF8]/50 dark:bg-[#21192B] p-4 hover:bg-[#E8DDF1]/60 dark:hover:bg-[#3A2C4A] cursor-pointer"
            >
              <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF]">
                {request.supportType} · {request.status}
              </p>
              <p className="mt-1 text-sm font-medium text-[#30243C] dark:text-[#F8F5FA]">
                {request.selectedOrganizationName}
              </p>
              <p className="mt-1 text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                Updated {request.updatedAt}
              </p>
            </button>
          ))}
        </section>

        {/* Private Lookup Form */}
        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-5">
          <form onSubmit={(e) => void handleCheckStatus(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ref-code-input"
                  className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                >
                  Reference Code
                </label>
                <input
                  id="ref-code-input"
                  type="text"
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  placeholder="e.g. HV-DEMO-4821"
                  autoComplete="off"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 uppercase focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                />
              </div>

              <div>
                <label
                  htmlFor="unique-uid-input"
                  className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                >
                  Unique User ID
                </label>
                <div className="relative">
                  <KeyRound
                    className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="unique-uid-input"
                    type="text"
                    value={uniqueUserId}
                    onChange={(e) => setUniqueUserId(e.target.value)}
                    placeholder="e.g. UID-1042-A"
                    autoComplete="off"
                    className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 uppercase focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                  />
                </div>
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#D6B879] p-3 text-sm text-[#30243C] dark:text-[#F8F5FA] flex items-center gap-2"
              >
                <AlertCircle
                  className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 disabled:opacity-60 transition-opacity inline-flex items-center gap-2 cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{isLoading ? 'Checking...' : 'Check Status'}</span>
              </button>

              <p className="text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                Protected by authenticated session and matching Reference Code + Unique User ID.
              </p>
            </div>
          </form>
        </section>

        {/* Lookup Result */}
        {lookupAttempted && !matchedRecord && !isLoading && (
          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 text-center space-y-3">
            <p className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA]">
              No matching request found
            </p>
            <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB] max-w-lg mx-auto">
              Please verify both your Reference Code and Unique User ID. If you forgot your unique
              ID or username, you will need to submit a new support request.
            </p>
            <Link
              to="/need-help"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold"
            >
              Start a New Request
            </Link>
          </section>
        )}

        {matchedRecord && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8DDF1] dark:border-[#A98BCB]/20">
                <div>
                  <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] tabular-nums">
                    {matchedRecord.referenceCode} · {matchedRecord.supportType} · Updated{' '}
                    {matchedRecord.updatedAt}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                    {matchedRecord.selectedOrganizationName}
                  </h2>
                  <p className="text-xs text-[#30243C]/70 dark:text-[#C2B8CB] mt-1">
                    Handle: {matchedRecord.userName}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/30 px-4 py-2.5 inline-flex items-center gap-2 self-start">
                  {matchedRecord.status === 'Withdrawn' ? (
                    <XCircle
                      className="h-4 w-4 text-[#30243C] dark:text-[#C2B8CB]"
                      aria-hidden="true"
                    />
                  ) : matchedRecord.status === 'Responded' || matchedRecord.status === 'Closed' ? (
                    <CheckCircle2
                      className="h-4 w-4 text-[#563477] dark:text-[#D6B879]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                    Status: {matchedRecord.status}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mb-3">
                  Request Status Overview
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {STATUS_SEQUENCE.map((statusLabel) => {
                    const isCurrent = matchedRecord.status === statusLabel;
                    const wasReached = matchedRecord.timeline.some(
                      (item) => item.status === statusLabel,
                    );
                    return (
                      <div
                        key={statusLabel}
                        className={`rounded-xl p-2.5 border text-xs ${
                          isCurrent
                            ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB] font-semibold'
                            : wasReached
                              ? 'bg-[#F4EFF8] dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#A98BCB] dark:border-[#A98BCB]/45 font-medium'
                              : 'bg-white dark:bg-[#17121F] text-[#30243C]/50 dark:text-[#C2B8CB]/50 border-[#E8DDF1] dark:border-[#A98BCB]/15'
                        }`}
                      >
                        {statusLabel}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                <h3 className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mb-3">
                  Activity Timeline
                </h3>
                <ol className="space-y-3">
                  {matchedRecord.timeline.map((event, idx) => (
                    <li
                      key={`${event.status}-${idx}`}
                      className="rounded-2xl bg-[#F4EFF8]/50 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/20 p-3.5 text-sm"
                    >
                      <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA] tabular-nums">
                        {event.status} · {event.date}
                      </p>
                      <p className="text-xs text-[#30243C]/80 dark:text-[#C2B8CB] mt-1">
                        {event.note}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Responses from Organization */}
            <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                Available Responses
              </h3>

              {matchedRecord.responses.length === 0 ? (
                <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
                  No responses have been posted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {matchedRecord.responses.map((resp) => (
                    <div
                      key={resp.id}
                      className="rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4"
                    >
                      <p className="text-xs font-medium text-[#563477] dark:text-[#C5A9DF] tabular-nums">
                        {resp.sender} · {resp.date}
                      </p>
                      <p className="mt-2 text-sm text-[#30243C] dark:text-[#F8F5FA] leading-relaxed">
                        {resp.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Add Additional Information & Withdraw Controls */}
            {matchedRecord.status !== 'Withdrawn' && matchedRecord.status !== 'Closed' && (
              <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-6">
                <form onSubmit={(e) => void handleAddNote(e)} className="space-y-3">
                  <label
                    htmlFor="additional-info"
                    className="block text-base font-bold text-[#30243C] dark:text-[#F8F5FA]"
                  >
                    Add Additional Information
                  </label>
                  <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB]">
                    Share safe time updates or extra context for your request.
                  </p>
                  <textarea
                    id="additional-info"
                    rows={3}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Write an update..."
                    className="w-full p-3.5 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                  />

                  {noteMessage && (
                    <p className="text-xs font-medium text-[#563477] dark:text-[#D6B879]">
                      {noteMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#30243C] dark:hover:bg-[#C5A9DF] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Save Update</span>
                  </button>
                </form>

                {matchedRecord.additionalNotes.length > 0 && (
                  <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 space-y-2">
                    <p className="text-xs font-semibold text-[#30243C]/70 dark:text-[#C2B8CB]">
                      Your Added Notes
                    </p>
                    {matchedRecord.additionalNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl bg-[#F4EFF8]/50 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/20 p-3 text-sm"
                      >
                        <p className="text-xs text-[#563477] dark:text-[#C5A9DF] tabular-nums">
                          {note.date}
                        </p>
                        <p className="mt-1 text-[#30243C] dark:text-[#F8F5FA]">{note.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-5 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                  {!confirmWithdraw ? (
                    <button
                      type="button"
                      onClick={() => setConfirmWithdraw(true)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-medium hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] transition-colors cursor-pointer"
                    >
                      Withdraw This Request
                    </button>
                  ) : (
                    <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#D6B879] dark:border-[#D6B879]/65 p-4 space-y-3">
                      <p className="text-sm text-[#30243C] dark:text-[#F8F5FA]">
                        Are you sure you want to withdraw this request? You can always submit a new
                        request later if needed.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => void handleWithdraw()}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#30243C] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-semibold cursor-pointer"
                        >
                          Yes, Withdraw Request
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmWithdraw(false)}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
};
