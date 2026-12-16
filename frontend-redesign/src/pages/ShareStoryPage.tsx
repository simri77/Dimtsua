import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, BookOpen, CheckCircle2, Lock, Send } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';
import { StoryPurpose } from '../types';
import { apiRequest } from '../api/client';

const PURPOSES: StoryPurpose[] = [
  'Awareness and education',
  'Inspiration',
  'Sharing experience',
  'Advice for other girls',
  'Request help',
  'Other',
];

export const ShareStoryPage: React.FC = () => {
  const { submitCommunityStory, isAuthenticated } = useAppState();

  const [purpose, setPurpose] = useState<StoryPurpose>('Awareness and education');
  const [storyTitle, setStoryTitle] = useState('');
  const [regionLabel, setRegionLabel] = useState('');
  const [storyText, setStoryText] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ownStories, setOwnStories] = useState<
    Array<{ _id: string; status: string; createdAt: string }>
  >([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    apiRequest<{ stories: Array<{ _id: string; status: string; createdAt: string }> }>(
      '/api/stories/my',
    )
      .then((result) => {
        if (active) setOwnStories(result.stories);
      })
      .catch(() => {
        if (active) setOwnStories([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, submitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (purpose === 'Request help') {
      setFormError(
        'Public stories never become support requests. Please use the private "I Need Help" path below to request support safely.',
      );
      return;
    }

    if (storyText.trim().length < 20) {
      setFormError('Please write at least 20 characters before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitCommunityStory(storyTitle, purpose, regionLabel, storyText);
      setSubmitted(true);
      setStoryTitle('');
      setRegionLabel('');
      setStoryText('');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to submit the story.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Community Voices · Moderated Before Publishing"
        title="Share a Story Anonymously"
        description="Share words of strength, awareness, or advice for other girls. Stories are reviewed before publication and never include your identity."
        action={
          <Link
            to="/stories"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D6B879] text-[#30243C] text-sm font-bold hover:bg-white transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read Community Stories</span>
          </Link>
        }
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {isAuthenticated && ownStories.length > 0 && (
          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Your Story Submissions
            </h2>
            {ownStories.map((story) => (
              <div key={story._id} className="rounded-xl border border-[#E8DDF1] p-3 text-sm">
                <span className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                  Status: {story.status}
                </span>
                <span className="ml-2 text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                  {story.createdAt}
                </span>
              </div>
            ))}
          </section>
        )}

        <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 flex items-start gap-3 hv-card-shadow">
          <Lock
            className="h-5 w-5 text-[#563477] dark:text-[#C5A9DF] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-[#30243C]/85 dark:text-[#C2B8CB] space-y-1">
            <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
              Privacy &amp; Review Reminder
            </p>
            <p>
              Do not include real names, school names, village names, or phone numbers. All
              submitted stories are reviewed before publication, and a public story{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">
                never automatically becomes a private support request
              </strong>
              .
            </p>
          </div>
        </div>

        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-6">
          {submitted && (
            <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#A98BCB] p-5 flex items-start gap-3">
              <CheckCircle2
                className="h-5 w-5 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm text-[#30243C] dark:text-[#F8F5FA]">
                <p className="font-semibold">
                  Thank you. Your story has been queued for moderation.
                </p>
                <p className="mt-1 text-xs text-[#30243C]/80 dark:text-[#C2B8CB]">
                  Stories are checked carefully to remove any accidental identifying details before
                  appearing on the Community Stories page.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-2">
                Purpose of sharing
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PURPOSES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setPurpose(item);
                      setFormError('');
                      setSubmitted(false);
                    }}
                    className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-sm font-medium text-left transition-colors cursor-pointer ${
                      purpose === item
                        ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                        : 'bg-[#F4EFF8]/50 dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1]/70 dark:hover:bg-[#3A2C4A]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {purpose === 'Request help' ? (
              <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#D6B879] p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                  Need private help instead of sharing a public story?
                </h2>
                <p className="text-sm text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
                  A public story is reviewed for community reading and will{' '}
                  <strong className="text-[#30243C] dark:text-[#F8F5FA]">never</strong>{' '}
                  automatically become a support request. To speak privately with a support team or
                  choose an organization with your explicit consent, please use our private support
                  request flow.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/need-help"
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center gap-2"
                  >
                    <span>Go to Private Support Request (I Need Help)</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPurpose('Sharing experience')}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#A98BCB] bg-white dark:bg-[#2B2036] text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold cursor-pointer"
                  >
                    Switch to Sharing an Experience
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="story-title"
                      className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                    >
                      Short title (optional)
                    </label>
                    <input
                      id="story-title"
                      type="text"
                      value={storyTitle}
                      onChange={(e) => setStoryTitle(e.target.value)}
                      placeholder="e.g. Finding strength in small steps"
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="story-region"
                      className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                    >
                      General region (optional, keep broad)
                    </label>
                    <input
                      id="story-region"
                      type="text"
                      value={regionLabel}
                      onChange={(e) => setRegionLabel(e.target.value)}
                      placeholder="e.g. Central Ethiopia"
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/30 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="story-body"
                    className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                  >
                    Your story or advice
                  </label>
                  <textarea
                    id="story-body"
                    rows={6}
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value)}
                    placeholder="Write safely without personal names, village names, or contact details..."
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
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Story for Review'}</span>
                </button>
              </>
            )}
          </form>
        </section>
      </div>
    </PageTransition>
  );
};
