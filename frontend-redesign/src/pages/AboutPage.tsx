import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { PageHeader } from '../components/PageHeader';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const AboutPage: React.FC = () => {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="About Her Voice (ድምጽዋ)"
        title="Dignity, Privacy, and Safe Guidance for Girls & Women"
        description="Built to help girls and women in rural Ethiopia explore reliable support options, ask questions privately, and seek help on their own terms."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <h2 className="text-2xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Why Her Voice Exists
            </h2>
            <p className="text-base text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
              Many survivors and young women hesitate to reach out because of stigma, fear of rumors
              on shared devices, or uncertainty about what happens after speaking up.
            </p>
            <p className="text-base text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
              Her Voice addresses those barriers with plain language, audio guidance, multilingual
              access, and strict explicit-consent referrals so every user stays in control of her
              own choices.
            </p>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-3 flex items-center">
              <SafeImage
                src="/src/assets/images/community_care_1796462484051.jpg"
                alt="Illustration of open hands gently cradling a blooming purple flower"
                fallbackTitle="Community care and dignity"
                className="w-full h-full min-h-[240px] object-cover rounded-2xl"
              />
            </div>
          </div>
        </div>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Consent First',
              body: 'Nothing is shared with an organization unless you review the exact details and explicitly choose Agree.',
            },
            {
              title: 'Accessible on Basic Devices',
              body: 'Lightweight pages, low-bandwidth mode, large touch-friendly buttons, and audio guidance support readers with varying digital literacy.',
            },
            {
              title: 'No Forced Registration',
              body: 'You never need an account, email, or mandatory phone number to browse directories, ask a question, or start a request.',
            },
          ].map((pillar) => (
            <StaggerItem key={pillar.title} className="flex">
              <div className="w-full rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-6 hv-card-shadow hv-card-shadow-hover hover:-translate-y-1 transition-all">
                <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/how-it-works"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 inline-flex items-center gap-2"
          >
            <span>See How It Works</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/find-help"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] inline-flex items-center"
          >
            Explore Demo Directory
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};
