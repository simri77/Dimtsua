import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PenLine } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { StoryItem } from '../types';
import { ApiError, apiRequest } from '../api/client';

type PurposeFilter = 'All' | StoryItem['purpose'];

const FILTER_OPTIONS: PurposeFilter[] = [
  'All',
  'Advice for other girls',
  'Inspiration',
  'Awareness and education',
  'Sharing experience',
];

export const StoriesPage: React.FC = () => {
  const [filter, setFilter] = useState<PurposeFilter>('All');
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{
      stories: Array<{
        _id: string;
        content: string;
        purpose: string;
        language: 'am' | 'om' | 'en';
        createdAt: string;
      }>;
    }>('/api/stories')
      .then((result) => {
        if (!active) return;
        const purposeMap: Record<string, StoryItem['purpose']> = {
          awareness: 'Awareness and education',
          inspiration: 'Inspiration',
          sharing: 'Sharing experience',
          advice: 'Advice for other girls',
          other: 'Other',
        };
        const languageLabels: Record<'am' | 'om' | 'en', string> = {
          am: 'Amharic',
          om: 'Afaan Oromoo',
          en: 'English',
        };
        const mapped = result.stories.map((story) => ({
          id: story._id,
          title: 'Community Reflection',
          purpose: purposeMap[story.purpose] ?? 'Other',
          regionLabel: 'Ethiopia',
          languageLabel: languageLabels[story.language],
          publishedDate: story.createdAt,
          excerpt: story.content.slice(0, 150),
          body: story.content,
          isDemoData: true as const,
        }));
        setStories(mapped);
        setExpandedId(mapped[0]?.id ?? null);
      })
      .catch((caught) => {
        if (active)
          setError(caught instanceof ApiError ? caught.message : 'Unable to load stories.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = stories.filter((s) => filter === 'All' || s.purpose === filter);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Reviewed Reflections · Demonstration Stories"
        title="Community Stories"
        description="Reviewed stories and reflections shared anonymously to encourage understanding, courage, and solidarity."
        action={
          <Link
            to="/share-story"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D6B879] text-[#30243C] text-sm font-bold hover:bg-white transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>Share a Story</span>
          </Link>
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {loading && (
          <div className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
            Loading approved stories...
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#563477] p-4 text-sm text-[#30243C] dark:text-[#F8F5FA]"
          >
            {error}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] p-8 text-center text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
            No approved community stories are available yet.
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                filter === option
                  ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                  : 'bg-white dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1]/60 dark:hover:bg-[#3A2C4A]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <StaggerGrid className="space-y-5">
          {filtered.map((story) => {
            const isExpanded = expandedId === story.id;
            return (
              <StaggerItem key={story.id}>
                <article className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow hv-card-shadow-hover hover:-translate-y-0.5 transition-all p-6 sm:p-8 space-y-3">
                  <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] tabular-nums">
                    {story.purpose} · {story.regionLabel} · {story.languageLabel} ·{' '}
                    {story.publishedDate}
                  </p>
                  <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                    {story.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
                    {isExpanded ? story.body : story.excerpt}
                  </p>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : story.id)}
                      className="text-sm font-semibold text-[#563477] dark:text-[#D6B879] hover:underline cursor-pointer"
                    >
                      {isExpanded ? 'Show less' : 'Read full story'}
                    </button>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <div className="rounded-3xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#2B2036] dark:to-[#21192B] border border-transparent dark:border-[#A98BCB]/30 text-white p-6 sm:p-8 hv-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Looking for personal support right now?</h2>
            <p className="text-sm text-white/85 dark:text-[#C2B8CB] mt-1">
              Use our private step-by-step request form instead of posting publicly.
            </p>
          </div>
          <Link
            to="/need-help"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white dark:bg-[#D6B879] text-[#30243C] dark:text-[#17121F] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>I Need Help</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};
