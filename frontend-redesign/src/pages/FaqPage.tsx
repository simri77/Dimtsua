import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DEMO_FAQ_ITEMS } from '../data/guidanceAndFaq';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';

export const FaqPage: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(DEMO_FAQ_ITEMS[0].id);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Support & Answers"
        title="Help & Frequently Asked Questions"
        description="Clear answers about privacy, consent, follow-up codes, and how to use Her Voice safely."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        <div className="space-y-3">
          {DEMO_FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full min-h-[62px] px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F4EFF8]/50 dark:hover:bg-[#3A2C4A]/60 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF]">
                      {item.category}
                    </p>
                    <p className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA] mt-0.5">
                      {item.question}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-[#563477] dark:text-[#C5A9DF] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-3 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 text-sm sm:text-base text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Still have a general question?
            </h2>
            <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB] mt-1">
              You can ask anonymously without entering your name or contact info.
            </p>
          </div>
          <Link
            to="/ask-question"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 inline-flex items-center justify-center whitespace-nowrap shrink-0"
          >
            Ask a Question
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};
