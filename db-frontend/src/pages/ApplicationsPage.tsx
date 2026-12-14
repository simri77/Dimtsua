import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApplications, type OrganizationApplicationRow } from '../api/hooks';
import { DataTable } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';

type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export function ApplicationsPage() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useApplications({
    page,
    limit: 20,
    status: status || undefined,
    search: appliedSearch || undefined,
  });

  const columns: {
    key: string;
    header: string;
    render?: (application: OrganizationApplicationRow) => ReactNode;
  }[] = [
    {
      key: 'organizationName',
      header: t('applications.organization'),
      render: (application) => (
        <Link
          to={`/applications/${application.id}`}
          className="font-medium text-primary hover:underline"
        >
          {application.organizationName}
        </Link>
      ),
    },
    { key: 'email', header: t('applications.email') },
    {
      key: 'location',
      header: t('applications.location'),
      render: (application) =>
        [application.city, application.region].filter(Boolean).join(', ') || '-',
    },
    {
      key: 'status',
      header: t('applications.status'),
      render: (application) => <StatusBadge status={application.status} />,
    },
    {
      key: 'createdAt',
      header: t('applications.submitted'),
      render: (application) =>
        new Date(application.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('applications.title')}</h1>
      <form
        className="hv-card flex flex-wrap gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedSearch(search.trim());
          setPage(1);
        }}
      >
        <label className="sr-only" htmlFor="application-search">
          {t('applications.search')}
        </label>
        <input
          id="application-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('applications.search')}
          className="hv-input min-w-[200px] flex-1"
        />
        <label className="sr-only" htmlFor="application-status">
          {t('applications.status')}
        </label>
        <select
          id="application-status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as ApplicationStatus | '');
            setPage(1);
          }}
          className="hv-input w-48"
        >
          <option value="">{t('applications.allStatuses')}</option>
          <option value="pending">{t('applications.pending')}</option>
          <option value="approved">{t('applications.approved')}</option>
          <option value="rejected">{t('applications.rejected')}</option>
        </select>
        <button type="submit" className="hv-btn-primary">
          {t('common.search')}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={data?.applications || []}
        loading={isLoading}
        error={error ? t('common.error') : undefined}
        emptyMessage={t('applications.noApplications')}
        pagination={
          data?.pagination
            ? {
                page: data.pagination.page,
                totalPages: data.pagination.totalPages,
                onPageChange: setPage,
              }
            : undefined
        }
      />
    </div>
  );
}
