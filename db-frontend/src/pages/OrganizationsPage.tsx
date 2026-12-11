import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useOrganizations } from '../api/hooks';
import { DataTable } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

export function OrganizationsPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [overdue, setOverdue] = useState(searchParams.get('overdue') === 'true');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useOrganizations({
    page,
    limit: 20,
    status: status || undefined,
    search: search || undefined,
    overdue,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (overdue) params.set('overdue', 'true');
    setSearchParams(params);
  };

  const columns = [
    {
      key: 'name',
      header: t('organizations.name') || 'Name',
      render: (item: any) => (
        <Link to={`/organizations/${item.id}`} className="text-primary hover:underline font-medium">
          {item.name}
        </Link>
      ),
    },
    {
      key: 'location',
      header: t('organizations.location') || 'Location',
      render: (item: any) => `${item.location.city}, ${item.location.region}`,
    },
    {
      key: 'services',
      header: t('organizations.services') || 'Services',
      render: (item: any) => item.services.join(', '),
    },
    {
      key: 'status',
      header: t('organizations.status') || 'Status',
      render: (item: any) => <StatusBadge status={item.status} />,
    },
    {
      key: 'lastCheckedAt',
      header: t('organizations.lastCheckedAt') || 'Last Checked',
      render: (item: any) =>
        item.lastCheckedAt ? new Date(item.lastCheckedAt).toLocaleDateString() : '-',
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('organizations.title')}</h1>

      {/* Filters */}
      <div className="hv-card">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('organizations.search') || 'Search...'}
            className="hv-input flex-1 min-w-[200px]"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t('common.all') || 'All'}</option>
            <option value="pending">{t('organizations.pending')}</option>
            <option value="verified">{t('organizations.verified')}</option>
            <option value="rejected">{t('organizations.rejected')}</option>
            <option value="suspended">{t('organizations.suspended')}</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              checked={overdue}
              onChange={(e) => setOverdue(e.target.checked)}
              className="rounded"
            />
            {t('organizations.overdue')}
          </label>
          <button type="submit" className="hv-btn-primary">
            {t('common.search')}
          </button>
        </form>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.items || []}
        loading={isLoading}
        error={error}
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
