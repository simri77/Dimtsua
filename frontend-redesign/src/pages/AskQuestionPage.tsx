import React, { useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Copy, Search, Send } from 'lucide-react';
import { DEMO_GUIDANCE_MATERIALS } from '../data/guidanceAndFaq';
import { useAppState } from '../context/AppStateContext';
import { PageHeader } from '../components/PageHeader';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { LanguageCode, QuestionRecord, QuestionTopic } from '../types';
import { ApiError, apiRequest } from '../api/client';

const TOPICS: QuestionTopic[] = [
  'Understanding my rights',
  'Harassment',
  'Finding support',
  'Reporting violence',
  'Helping a friend',
  'Other',
];

export const AskQuestionPage: React.FC = () => {
  const { language } = useAppState();

  const [topic, setTopic] = useState<QuestionTopic>('Understanding my rights');
  const [questionLang, setQuestionLang] = useState<LanguageCode>(language);
  const [questionText, setQuestionText] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedQuestion, setSubmittedQuestion] = useState<QuestionRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupAttempted, setLookupAttempted] = useState(false);
  const [foundQuestion, setFoundQuestion] = useState<QuestionRecord | undefined>(undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (questionText.trim().length < 10) {
      setFormError(
        'Please write a short question (at least 10 characters) without sharing your real name.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest<{
        id: string;
        referenceCode: string;
        status: 'pending';
        createdAt: string;
      }>('/api/questions', {
        method: 'POST',
        body: JSON.stringify({ text: questionText.trim(), language: questionLang }),
      });
      setSubmittedQuestion({
        referenceCode: result.referenceCode,
        topic,
        language: questionLang,
        questionText: questionText.trim(),
        submittedAt: result.createdAt,
        status: 'Pending review',
      });
      setQuestionText('');
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Unable to submit the question.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupAttempted(true);
    setLookupError('');
    setFoundQuestion(undefined);
    if (!lookupCode.trim()) {
      setLookupError('Enter a question reference code.');
      return;
    }
    setLookupLoading(true);
    try {
      const result = await apiRequest<{
        question: {
          status: 'pending' | 'answered' | 'rejected';
          language: LanguageCode;
          answer?: string;
          isGeneralInfoLabel: boolean;
          createdAt: string;
          updatedAt: string;
        };
      }>(`/api/questions/status/${encodeURIComponent(lookupCode.trim())}`);
      setFoundQuestion({
        referenceCode: lookupCode.trim(),
        topic: 'Other',
        language: result.question.language,
        questionText: 'Anonymous question',
        submittedAt: result.question.createdAt,
        status: result.question.status === 'answered' ? 'Answered' : 'Pending review',
        answerText: result.question.answer,
      });
    } catch (error) {
      setLookupError(error instanceof ApiError ? error.message : 'Unable to check the question.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const matchingGuidance = DEMO_GUIDANCE_MATERIALS.filter(
    (g) => topic === 'Other' || g.topic === topic,
  );

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Anonymous Guidance & Q&A"
        title="Ask a Question Anonymously"
        description="Ask about rights, support options, or helping a friend without sharing your name, phone number, or location."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
        <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#D6B879] dark:border-[#D6B879]/65 px-4 py-3.5 text-xs sm:text-sm text-[#30243C] dark:text-[#F8F5FA]">
          <strong>General Information Only:</strong> Answers provided here are general educational
          guidance and are <strong>not</strong> professional legal, medical, or psychological
          advice.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit Question Form */}
          <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Submit an Anonymous Question
            </h2>

            {submittedQuestion && (
              <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#A98BCB] p-5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="h-5 w-5 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                      Question submitted anonymously
                    </p>
                    <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB] mt-0.5">
                      Save this reference code privately to check for an answer later.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#17121F] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-3">
                  <span className="text-lg font-bold text-[#563477] dark:text-[#D6B879] tabular-nums">
                    {submittedQuestion.referenceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(submittedQuestion.referenceCode)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F4EFF8] dark:bg-[#2B2036] text-xs font-semibold text-[#30243C] dark:text-[#F8F5FA] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="question-topic"
                  className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="question-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as QuestionTopic)}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA]"
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="question-language"
                  className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                >
                  Preferred answer language
                </label>
                <select
                  id="question-language"
                  value={questionLang}
                  onChange={(e) => setQuestionLang(e.target.value as LanguageCode)}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA]"
                >
                  <option value="en">English</option>
                  <option value="am">አማርኛ (Amharic)</option>
                  <option value="om">Afaan Oromoo</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="question-text"
                  className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                >
                  Your question (do not include names or phone numbers)
                </label>
                <textarea
                  id="question-text"
                  rows={4}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Write your question clearly..."
                  className="w-full p-4 rounded-2xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#D6B879] p-3 text-sm text-[#30243C] dark:text-[#F8F5FA] flex items-center gap-2"
                >
                  <AlertCircle
                    className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Anonymously'}</span>
              </button>
            </form>
          </section>

          {/* Check Existing Question Code */}
          <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Check an Answer by Code
            </h2>
            <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
              Already asked a question? Enter your reference code to read general educational
              guidance.
            </p>

            <form onSubmit={handleLookup} className="space-y-3">
              <label htmlFor="lookup-q-code" className="sr-only">
                Question reference code
              </label>
              <input
                id="lookup-q-code"
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="e.g. Q-DEMO-319"
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 uppercase"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-[#30243C] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#563477] dark:hover:bg-[#C5A9DF] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{lookupLoading ? 'Checking...' : 'Check Answer'}</span>
              </button>
            </form>

            {lookupError && (
              <p
                role="alert"
                className="text-xs text-[#563477] dark:text-[#D6B879] rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] p-3"
              >
                {lookupError}
              </p>
            )}

            {lookupAttempted && !foundQuestion && (
              <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB] rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] p-3">
                No question found for that code in this session.
              </p>
            )}

            {foundQuestion && (
              <div className="rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4 space-y-2">
                <p className="text-xs font-medium text-[#563477] dark:text-[#C5A9DF] tabular-nums">
                  {foundQuestion.referenceCode} · {foundQuestion.status}
                </p>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                  {foundQuestion.questionText}
                </p>
                {foundQuestion.answerText && (
                  <p className="text-xs text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed pt-2 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                    {foundQuestion.answerText}
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* General Guidance From Verified/Educational Materials */}
        <section className="space-y-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#563477] dark:text-[#C5A9DF]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
              General Guidance Materials ({topic})
            </h2>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matchingGuidance.map((guide) => (
              <StaggerItem key={guide.id} className="flex">
                <article className="w-full rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-6 hv-card-shadow hv-card-shadow-hover hover:-translate-y-1 transition-all space-y-3">
                  <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF]">
                    {guide.topic} · {guide.sourceNote}
                  </p>
                  <h3 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB]">{guide.summary}</p>
                  <ul className="space-y-1.5 text-sm text-[#30243C]/85 dark:text-[#F8F5FA]/90 pt-2 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                    {guide.keyPoints.map((pt) => (
                      <li key={pt}>• {pt}</li>
                    ))}
                  </ul>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </div>
    </PageTransition>
  );
};
