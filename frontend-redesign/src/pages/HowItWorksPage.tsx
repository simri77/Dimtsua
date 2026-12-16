import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AudioGuide } from '../components/AudioGuide';
import { PageHeader } from '../components/PageHeader';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

import { useAppState } from '../context/AppStateContext';

export const HowItWorksPage: React.FC = () => {
  const { isAuthenticated } = useAppState();

  const steps = [
    {
      number: '01. Browse & Learn Privately',
      description:
        'Explore support categories, read general educational answers, or search the demonstration organization directory by town and language without creating an account or sharing your location.',
      linkTo: '/find-help',
      linkLabel: 'Open Find Help',
    },
    {
      number: '02. Ask a Question Anonymously',
      description:
        'If you are unsure about your rights or how to help a friend, submit a question anonymously without personal details and receive a private code to check for a response.',
      linkTo: '/ask-question',
      linkLabel: 'Ask a Question',
    },
    {
      number: '03. Request Support Step by Step',
      description:
        'Choose the support you want (counseling, legal help, healthcare, safety support, or information only), optionally add text or a voice note, and choose whether or when it is safe to contact you.',
      linkTo: '/need-help',
      linkLabel: 'Start I Need Help',
    },
    {
      number: '04. Review & Give Explicit Consent',
      description:
        'Before anything is shared, you see the exact organization and the exact information entered. Nothing is shared unless you select Agree.',
      linkTo: '/privacy-safety',
      linkLabel: 'Read Privacy Rules',
    },
    {
      number: '05. Track & Follow Up Safely',
      description:
        'Save your Reference Code, Unique User ID, and username safely. After logging in, use both your Reference Code and Unique User ID on the Follow Up page to view replies, add information, or withdraw your request.',
      linkTo: isAuthenticated ? '/follow-up' : '/login',
      linkLabel: isAuthenticated ? 'Go to Follow Up' : 'Log In to Follow Up',
    },
  ];

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Step-by-Step Guide"
        title="How Her Voice Works"
        description="Every feature is built so you stay in control of your information and move at a pace that feels safe for you."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        <AudioGuide
          title="Listen to How It Works walkthrough"
          transcript="Her Voice works in five calm steps. First, browse support services by town without location tracking. Second, ask anonymous questions if you just want information. Third, complete a guided request where name and phone are optional. Fourth, review and agree before anything is shared. Fifth, keep your unique ID and reference code safe to follow up."
          durationLabel="0:32"
        />

        <StaggerGrid className="space-y-4">
          {steps.map((step) => (
            <StaggerItem key={step.number}>
              <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-6 hv-card-shadow hv-card-shadow-hover hover:-translate-y-0.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1.5 max-w-2xl">
                  <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                    {step.number}
                  </h2>
                  <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <Link
                  to={step.linkTo}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 text-[#563477] dark:text-[#C5A9DF] text-sm font-semibold hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>{step.linkLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </section>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </PageTransition>
  );
};
