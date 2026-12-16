import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, List, Map as MapIcon, MapPin, Phone, Search, ShieldOff } from 'lucide-react';
import { motion } from 'motion/react';
import { Organization, SupportCategory } from '../types';
import { PageHeader } from '../components/PageHeader';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { ApiError, apiRequest } from '../api/client';

const SERVICE_FILTERS: ('All' | SupportCategory)[] = [
  'All',
  'Counseling',
  'Legal help',
  'Healthcare',
  'Safety support',
  'Information only',
];

export const FindHelpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialService = (searchParams.get('service') as SupportCategory) || 'All';

  const [locationQuery, setLocationQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState<'All' | SupportCategory>(
    SERVICE_FILTERS.includes(initialService) ? initialService : 'All',
  );
  const [languageFilter, setLanguageFilter] = useState('All');
  const [noLocationShare, setNoLocationShare] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMapOrg, setSelectedMapOrg] = useState<Organization | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{
      organizations: Array<{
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
      }>;
    }>('/api/organizations')
      .then((result) => {
        if (!active) return;
        const serviceMap: Record<string, SupportCategory> = {
          counseling: 'Counseling',
          legal: 'Legal help',
          health: 'Healthcare',
          safety: 'Safety support',
          information: 'Information only',
          police: 'Safety support',
        };
        const mapped = result.organizations.map((org) => {
          const category = serviceMap[org.services[0] ?? 'information'] ?? 'Information only';
          return {
            id: org._id,
            name: org.name ?? org.organizationName ?? 'Support Organization',
            serviceCategory: category,
            region: org.location?.region ?? '',
            town: org.location?.city ?? '',
            areaDescription: org.location?.address ?? '',
            coordinates: { x: 50, y: 50 },
            languagesSupported: org.languages ?? [],
            contactPhone: org.contacts?.phone ?? org.contacts?.hotline ?? 'Not publicly listed',
            contactHours: org.operatingHours ?? 'Contact for hours',
            safeContactNotes: org.description,
            servicesOffered: org.servicesOffered ?? org.services,
            demoStatusLabel: 'Verified',
            lastCheckedDate: org.lastCheckedAt ? org.lastCheckedAt.slice(0, 10) : '',
            summary: org.description,
            isDemoData: false,
          };
        });
        setOrganizations(mapped);
        setSelectedMapOrg(mapped[0] ?? null);
      })
      .catch((caught) => {
        if (active)
          setError(caught instanceof ApiError ? caught.message : 'Unable to load organizations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    organizations.forEach((org) => org.languagesSupported.forEach((lang) => set.add(lang)));
    return ['All', ...Array.from(set)];
  }, [organizations]);

  const filteredOrganizations = useMemo(() => {
    return organizations.filter((org) => {
      const q = locationQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        org.town.toLowerCase().includes(q) ||
        org.region.toLowerCase().includes(q) ||
        org.areaDescription.toLowerCase().includes(q) ||
        org.name.toLowerCase().includes(q);

      const matchesService = serviceFilter === 'All' || org.serviceCategory === serviceFilter;

      const matchesLanguage =
        languageFilter === 'All' || org.languagesSupported.includes(languageFilter);

      return matchesQuery && matchesService && matchesLanguage;
    });
  }, [organizations, locationQuery, serviceFilter, languageFilter]);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Support Directory · Non-Tracking Search"
        title="Find Support Near You"
        description="Search verified organizations by town, area, support type, or language spoken—without sharing your GPS location."
        action={
          <div className="inline-flex items-center p-1 rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F]'
                  : 'text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A]'
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>List View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'map'
                  ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F]'
                  : 'text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A]'
              }`}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>Map View</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {loading && (
          <div className="text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
            Loading verified organizations...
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

        {/* Search & Privacy Controls */}
        <section className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8DDF1] dark:border-[#A98BCB]/20">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF] flex items-center justify-center shrink-0">
                <ShieldOff className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                  Search without sharing your location
                </p>
                <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB] mt-0.5">
                  {noLocationShare
                    ? 'Private manual search is active. This page never requests GPS coordinates or device location.'
                    : 'Manual town search selected.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={noLocationShare}
              onClick={() => setNoLocationShare((prev) => !prev)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                noLocationShare
                  ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                  : 'bg-[#F4EFF8] dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25'
              }`}
            >
              {noLocationShare ? 'Location Sharing Off' : 'Keep Location Off'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <label
                htmlFor="location-search"
                className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
              >
                Search by town, city, or area
              </label>
              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="location-search"
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Example: Adama, Bahir Dar, Hawassa, Jimma, Oromia..."
                  className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/40 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                />
              </div>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="language-filter"
                className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
              >
                Language supported
              </label>
              <select
                id="language-filter"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/40 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
              >
                {availableLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === 'All' ? 'All languages' : lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-2">
              Filter by service type
            </p>
            <div className="flex flex-wrap gap-2">
              {SERVICE_FILTERS.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => setServiceFilter(service)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    serviceFilter === service
                      ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                      : 'bg-[#F4EFF8]/70 dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A]'
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results Count */}
        <div className="flex items-center justify-between text-sm text-[#30243C]/80 dark:text-[#C2B8CB]">
          <p className="tabular-nums">
            Showing{' '}
            <strong className="text-[#30243C] dark:text-[#F8F5FA]">
              {filteredOrganizations.length}
            </strong>{' '}
            verified {filteredOrganizations.length === 1 ? 'organization' : 'organizations'}
          </p>
          {(locationQuery || serviceFilter !== 'All' || languageFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setLocationQuery('');
                setServiceFilter('All');
                setLanguageFilter('All');
              }}
              className="text-sm font-semibold text-[#563477] dark:text-[#C5A9DF] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Map or List Results */}
        {filteredOrganizations.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-10 text-center hv-card-shadow">
            <p className="text-base font-semibold text-[#30243C] dark:text-[#F8F5FA]">
              No verified organizations match those filters
            </p>
            <p className="mt-2 text-sm text-[#30243C]/75 dark:text-[#C2B8CB]">
              Try clearing the town search or selecting &ldquo;All&rdquo; for service type and
              language.
            </p>
          </div>
        ) : viewMode === 'map' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                  Regional Schematic Map (Non-Tracking Demo)
                </p>
                <span className="text-xs text-[#30243C]/70 dark:text-[#C2B8CB]">
                  Select any town pin to inspect details
                </span>
              </div>

              <div className="relative w-full aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#F4EFF8] to-[#E8DDF1]/60 dark:from-[#21192B] dark:to-[#17121F] border border-[#E8DDF1] dark:border-[#A98BCB]/25 overflow-hidden">
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full"
                  role="img"
                  aria-label="Schematic regional map of Ethiopia demonstration towns"
                >
                  <path
                    d="M28,15 L52,12 L75,26 L88,48 L72,72 L52,88 L26,82 L14,56 L20,30 Z"
                    className="fill-white dark:fill-[#2B2036] stroke-[#A98BCB]"
                    strokeWidth="0.9"
                  />
                  <text
                    x="48"
                    y="24"
                    fontSize="3.2"
                    className="fill-[#30243C] dark:fill-[#C2B8CB]"
                    opacity="0.55"
                    textAnchor="middle"
                  >
                    Northern Region (Demo)
                  </text>
                  <text
                    x="50"
                    y="50"
                    fontSize="3.2"
                    className="fill-[#30243C] dark:fill-[#C2B8CB]"
                    opacity="0.55"
                    textAnchor="middle"
                  >
                    Central Oromia (Demo)
                  </text>
                  <text
                    x="49"
                    y="81"
                    fontSize="3.2"
                    className="fill-[#30243C] dark:fill-[#C2B8CB]"
                    opacity="0.55"
                    textAnchor="middle"
                  >
                    Southern Region (Demo)
                  </text>
                </svg>

                {filteredOrganizations.map((org) => {
                  const isSelected = selectedMapOrg?.id === org.id;
                  return (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => setSelectedMapOrg(org)}
                      style={{
                        left: `${org.coordinates.x}%`,
                        top: `${org.coordinates.y}%`,
                      }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute min-h-[38px] px-3 py-1 rounded-xl text-xs font-semibold shadow-sm transition-transform cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#30243C] dark:bg-[#D6B879] text-white dark:text-[#17121F] scale-105 z-10 ring-2 ring-[#D6B879] dark:ring-white'
                          : 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] hover:scale-105'
                      }`}
                    >
                      {org.town}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between">
              {selectedMapOrg && (
                <motion.div
                  key={selectedMapOrg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-6 h-full flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#563477] dark:text-[#C5A9DF] font-semibold">
                      {selectedMapOrg.serviceCategory} · {selectedMapOrg.demoStatusLabel}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      {selectedMapOrg.name}
                    </h2>
                    <p className="mt-2 text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                      {selectedMapOrg.summary}
                    </p>

                    <dl className="mt-5 space-y-2.5 text-sm text-[#30243C]/85 dark:text-[#F8F5FA] border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 pt-4">
                      <div>
                        <dt className="text-xs text-[#30243C]/60 dark:text-[#C2B8CB]">Location</dt>
                        <dd className="font-medium">
                          {selectedMapOrg.town}, {selectedMapOrg.region}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#30243C]/60 dark:text-[#C2B8CB]">Languages</dt>
                        <dd>{selectedMapOrg.languagesSupported.join(' · ')}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#30243C]/60 dark:text-[#C2B8CB]">
                          Contact (Demo)
                        </dt>
                        <dd>{selectedMapOrg.contactPhone}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#30243C]/60 dark:text-[#C2B8CB]">
                          Last checked
                        </dt>
                        <dd className="tabular-nums">{selectedMapOrg.lastCheckedDate}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <Link
                      to={`/find-help/${selectedMapOrg.id}`}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
                    >
                      <span>View Full Details</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/need-help?orgId=${selectedMapOrg.id}&type=${encodeURIComponent(
                        selectedMapOrg.serviceCategory,
                      )}`}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#A98BCB] dark:border-[#A98BCB]/40 text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center justify-center"
                    >
                      Request Support With This Listing
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredOrganizations.map((org) => (
              <StaggerItem key={org.id} className="flex">
                <article className="w-full rounded-3xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-6 sm:p-7 hv-card-shadow hv-card-shadow-hover hover:-translate-y-1 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#563477] dark:text-[#C5A9DF] font-semibold">
                      <span>{org.serviceCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{org.demoStatusLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Checked {org.lastCheckedDate}</span>
                    </div>

                    <h2 className="mt-2.5 text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      {org.name}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-sm text-[#30243C]/80 dark:text-[#C2B8CB]">
                      <p className="inline-flex items-center gap-2">
                        <MapPin
                          className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {org.town}, {org.region} — {org.areaDescription}
                        </span>
                      </p>
                      <p className="inline-flex items-center gap-2">
                        <Phone
                          className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{org.contactPhone}</span>
                      </p>
                    </div>

                    <p className="mt-3 text-xs text-[#30243C]/70 dark:text-[#C2B8CB]">
                      Languages: {org.languagesSupported.join(' · ')}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 space-y-1.5 text-sm text-[#30243C]/85 dark:text-[#F8F5FA]/90">
                      {org.servicesOffered.map((srv) => (
                        <li key={srv}>• {srv}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={`/find-help/${org.id}`}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-semibold hover:opacity-95 transition-opacity inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Organization Details</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/need-help?orgId=${org.id}&type=${encodeURIComponent(
                        org.serviceCategory,
                      )}`}
                      className="text-sm font-semibold text-[#563477] dark:text-[#C5A9DF] hover:underline underline-offset-4"
                    >
                      Request help here
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </PageTransition>
  );
};
