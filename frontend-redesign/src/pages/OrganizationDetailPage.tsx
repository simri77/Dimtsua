import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Globe, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { AudioGuide } from '../components/AudioGuide';
import { PageHeader } from '../components/PageHeader';
import { PageTransition } from '../components/MotionPrimitives';
import { Organization } from '../types';
import { ApiError, apiRequest } from '../api/client';

export const OrganizationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiRequest<{
      organization: {
        _id: string;
        name?: string;
        organizationName?: string;
        description: string;
        services: string[];
        servicesOffered?: string[];
        languages?: string[];
        location?: { region: string; city: string; address: string };
        operatingHours?: string;
        contacts?: { phone?: string; hotline?: string };
        lastCheckedAt?: string;
      };
    }>(`/api/organizations/${encodeURIComponent(id)}`)
      .then((result) => {
        if (!active) return;
        const raw = result.organization;
        const serviceMap: Record<string, Organization['serviceCategory']> = {
          counseling: 'Counseling',
          legal: 'Legal help',
          health: 'Healthcare',
          safety: 'Safety support',
          information: 'Information only',
          police: 'Safety support',
        };
        setOrg({
          id: raw._id,
          name: raw.name ?? raw.organizationName ?? 'Support Organization',
          serviceCategory: serviceMap[raw.services[0] ?? 'information'] ?? 'Information only',
          region: raw.location?.region ?? '',
          town: raw.location?.city ?? '',
          areaDescription: raw.location?.address ?? '',
          coordinates: { x: 50, y: 50 },
          languagesSupported: raw.languages ?? [],
          contactPhone: raw.contacts?.phone ?? raw.contacts?.hotline ?? 'Not publicly listed',
          contactHours: raw.operatingHours ?? 'Contact for hours',
          safeContactNotes: raw.description,
          servicesOffered: raw.servicesOffered ?? raw.services,
          demoStatusLabel: 'Verified',
          lastCheckedDate: raw.lastCheckedAt ? raw.lastCheckedAt.slice(0, 10) : '',
          summary: raw.description,
          isDemoData: false,
        });
      })
      .catch((caught) => {
        if (active)
          setError(caught instanceof ApiError ? caught.message : 'Unable to load organization.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-sm text-[#30243C]/75">
        Loading organization...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
          Organization unavailable
        </h1>
        <p className="mt-3 text-sm text-[#30243C]/75" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
          Organization Not Found
        </h1>
        <p className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
          This demonstration directory entry could not be located.
        </p>
        <Link
          to="/find-help"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Find Help</span>
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <PageHeader
        eyebrow={`${org.serviceCategory} · ${org.demoStatusLabel} · Last checked ${org.lastCheckedDate}`}
        title={org.name}
        description={org.summary}
        backLink={
          <Link
            to="/find-help"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D6B879] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Find Help directory</span>
          </Link>
        }
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-6">
        <article className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 sm:p-10 space-y-7">
          <AudioGuide
            title={`Listen to summary for ${org.name}`}
            transcript={`${org.name} offers ${org.serviceCategory.toLowerCase()} in ${org.town}, ${org.region}. Languages spoken include ${org.languagesSupported.join(', ')}. ${org.safeContactNotes}`}
            durationLabel="0:22"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF] flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#30243C]/60 dark:text-[#C2B8CB]">
                  Location
                </p>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mt-0.5">
                  {org.town}, {org.region}
                </p>
                <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB] mt-0.5">
                  {org.areaDescription}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF] flex items-center justify-center shrink-0">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#30243C]/60 dark:text-[#C2B8CB]">
                  Contact (Demo)
                </p>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mt-0.5">
                  {org.contactPhone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF] flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#30243C]/60 dark:text-[#C2B8CB]">Hours</p>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mt-0.5">
                  {org.contactHours}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF] flex items-center justify-center shrink-0">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#30243C]/60 dark:text-[#C2B8CB]">
                  Languages Supported
                </p>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA] mt-0.5">
                  {org.languagesSupported.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
            <h2 className="text-base font-bold text-[#30243C] dark:text-[#F8F5FA]">
              Services Offered
            </h2>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#30243C]/85 dark:text-[#F8F5FA]/90">
              {org.servicesOffered.map((service) => (
                <li
                  key={service}
                  className="rounded-xl bg-[#F4EFF8]/70 dark:bg-[#21192B] border border-transparent dark:border-[#A98BCB]/20 px-4 py-3"
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-4 flex items-start gap-3">
            <ShieldAlert
              className="h-5 w-5 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                Safe Contact Practice
              </p>
              <p className="text-xs sm:text-sm text-[#30243C]/80 dark:text-[#C2B8CB] mt-1 leading-relaxed">
                {org.safeContactNotes}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 flex flex-col sm:flex-row gap-3">
            <Link
              to={`/need-help?orgId=${org.id}&type=${encodeURIComponent(org.serviceCategory)}`}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
            >
              <span>Request Support With This Organization</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/privacy-safety"
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-medium hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center justify-center"
            >
              Review Consent &amp; Privacy Rules
            </Link>
          </div>
        </article>
      </div>
    </PageTransition>
  );
};
