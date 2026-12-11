import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Building2, HeartPulse, ShieldCheck } from 'lucide-react';
import { AudioGuide } from '../components/AudioGuide';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';

export const EmergencyPage: React.FC = () => {
  return (
    <PageTransition instant>
      <PageHeader
        instant
        eyebrow="Immediate Danger Notice"
        title="Emergency Information"
        description="Her Voice (ድምጽዋ) is NOT an emergency response service. Submitting a request or question on this website does not alert police, ambulances, or immediate rescue teams."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        <div className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#D6B879] dark:border-[#D6B879]/65 hv-card-shadow p-6 sm:p-8 flex items-start gap-3">
          <AlertTriangle
            className="h-6 w-6 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm sm:text-base text-[#30243C]/85 dark:text-[#F8F5FA] leading-relaxed">
            If you are in immediate physical danger right now, please step away from your device if
            safe to do so and contact trusted local emergency services or go to a nearby safe place.
          </p>
        </div>

        <AudioGuide
          title="Listen to Emergency Safety Guidance"
          transcript="If you are in immediate physical danger right now, do not wait for a website reply. Move to a safe location near a trusted neighbor, community health center, or local police station, and contact verified local emergency services in your area."
          durationLabel="0:20"
        />

        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
            If You Are Facing Immediate Danger
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="w-full rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-2">
              <ShieldCheck
                className="h-5 w-5 text-[#563477] dark:text-[#D6B879]"
                aria-hidden="true"
              />
              <h3 className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                1. Seek Physical Safety
              </h3>
              <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                If safe to leave, go to a trusted relative, neighbor, school teacher, or public
                community space away from harm.
              </p>
            </div>

            <div className="w-full rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-2">
              <HeartPulse
                className="h-5 w-5 text-[#563477] dark:text-[#D6B879]"
                aria-hidden="true"
              />
              <h3 className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                2. Nearest Health Center
              </h3>
              <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                Visit your closest woreda health center, clinic, or hospital for urgent medical
                treatment and confidential nurse care.
              </p>
            </div>

            <div className="w-full rounded-2xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-2">
              <Building2
                className="h-5 w-5 text-[#563477] dark:text-[#D6B879]"
                aria-hidden="true"
              />
              <h3 className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                3. Local Emergency Services
              </h3>
              <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                Contact verified local police, woreda women and children affairs offices, or
                regional emergency hotlines in your area.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4 text-sm text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
            <strong className="text-[#30243C] dark:text-[#F8F5FA]">
              Verified Emergency Numbers Policy:
            </strong>{' '}
            Because this is a frontend demonstration prototype, regional emergency short codes are
            not hardcoded without official local verification. Before deployment in a specific
            woreda or region, verified national and regional emergency telephone numbers must be
            confirmed and populated by authorized local partners.
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/find-help"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 inline-flex items-center"
          >
            Search Support Directory (Demo)
          </Link>
          <Link
            to="/privacy-safety"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] inline-flex items-center"
          >
            Privacy &amp; Device Safety
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};
