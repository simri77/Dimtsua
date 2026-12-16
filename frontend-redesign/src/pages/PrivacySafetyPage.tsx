import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogOut, ShieldAlert, Smartphone, Wifi } from 'lucide-react';
import { AudioGuide } from '../components/AudioGuide';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';
import { useAppState } from '../context/AppStateContext';

export const PrivacySafetyPage: React.FC = () => {
  const { lowBandwidthMode, toggleLowBandwidthMode } = useAppState();

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Safety & Trust"
        title="Privacy and Safety"
        description="Honest, plain-language information about how your privacy works on Her Voice and practical precautions for shared devices."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        <AudioGuide
          title="Listen to Privacy & Safety overview"
          transcript="Your privacy matters. You do not need an account to browse Find Help, start a support request, ask a question anonymously, or share a story. Follow Up tracking requires logging in for added protection. If you share a phone with family, remember to use private browsing and clear your browser history afterward."
          durationLabel="0:26"
        />

        <div className="space-y-5">
          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#563477] dark:text-[#C5A9DF]">
              <LogOut className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                Private Follow Up Access &amp; Browser Safety
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
              Public guidance pages—including{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">Find Help</strong>,{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">I Need Help</strong>,{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">Ask a Question</strong>, and{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">Share a Story</strong>—remain
              open without requiring an account. Accessing{' '}
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">Follow Up</strong> requires
              logging in alongside your Reference Code and Unique User ID.
            </p>
            <p className="text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
              <strong className="text-[#30243C] dark:text-[#F8F5FA]">Important limitation:</strong>{' '}
              No website can erase your browser history, device screenshots, downloaded files, or
              mobile carrier/network logs on your behalf. Use Private / Incognito browsing on shared
              devices whenever possible.
            </p>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#563477] dark:text-[#C5A9DF]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                Safety Tips for Shared Phones &amp; Devices
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
              <li>
                • Open Her Voice inside a Private / Incognito browser tab whenever using someone
                else’s phone.
              </li>
              <li>
                • If you write down a Reference Code and Unique User ID, store them somewhere only
                you check—or memorize them and avoid saving screenshots in a shared photo gallery.
              </li>
              <li>
                • Choose &ldquo;No direct contact — I will follow up using my code&rdquo; if
                incoming calls or SMS messages on your phone might be seen by others.
              </li>
              <li>
                • Clear your browser history after finishing if you used a standard browser window.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#563477] dark:text-[#C5A9DF]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                Data Minimization &amp; Explicit Consent
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#30243C]/85 dark:text-[#C2B8CB] leading-relaxed">
              We do not require names, email addresses, or phone numbers. We never request GPS
              location permissions in the Find Help directory. Before any support request is sent to
              an organization, you see the exact list of fields to be shared and must actively
              choose <strong className="text-[#30243C] dark:text-[#F8F5FA]">Agree</strong>.
            </p>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Wifi
                className="h-5 w-5 text-[#563477] dark:text-[#C5A9DF] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-[#30243C] dark:text-[#F8F5FA]">
                  Low-Bandwidth Mode for Slow Connections
                </h2>
                <p className="text-xs sm:text-sm text-[#30243C]/75 dark:text-[#C2B8CB] mt-1">
                  Hide background visuals and illustrations to save mobile data on 2G/3G networks.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleLowBandwidthMode}
              aria-pressed={lowBandwidthMode}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                lowBandwidthMode
                  ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                  : 'bg-[#F4EFF8] dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A]'
              }`}
            >
              {lowBandwidthMode ? 'Low-Bandwidth: On' : 'Enable Low-Bandwidth'}
            </button>
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#D6B879] dark:border-[#D6B879]/65 p-6 flex items-start gap-3">
            <ShieldAlert
              className="h-5 w-5 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-sm text-[#30243C]/85 dark:text-[#C2B8CB]">
              <p className="font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                In Immediate Danger?
              </p>
              <p className="mt-1">
                Her Voice is not an emergency service. Please read our{' '}
                <Link
                  to="/emergency"
                  className="text-[#563477] dark:text-[#D6B879] font-semibold underline"
                >
                  Emergency Information
                </Link>{' '}
                page if you need urgent physical protection.
              </p>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
};
