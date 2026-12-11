import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuditLogs } from '../api/hooks';
import { DataTable } from '../components/DataTable';

export function AuditLogsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [actor, setActor] = useState('');
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data, isLoading, error } = useAuditLogs({
    page,
    limit: 20,
    actor: actor || undefined,
    action: action || undefined,
    entity: entity || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const handleFilter = () => {
    setPage(1);
  };

  const columns = [
    {
      key: 'timestamp',
      header: t('auditLogs.timestamp') || 'Timestamp',
      render: (item: any) => new Date(item.timestamp).toLocaleString(),
    },
    {
      key: 'actor',
      header: t('auditLogs.actor') || 'Actor',
      render: (item: any) => (
        <div>
          <div className="font-medium">{item.actor?.name}</div>
          <div className="text-xs text-fg-muted">{item.actor?.email}</div>
        </div>
      ),
    },
    {
      key: 'action',
      header: t('auditLogs.action') || 'Action',
      render: (item: any) => item.action,
    },
    {
      key: 'entity',
      header: t('auditLogs.entity') || 'Entity',
      render: (item: any) => `${item.entity} (${item.entityId})`,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t('auditLogs.title')}</h1>

      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <input
            type="text"
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            placeholder={t('auditLogs.actor')}
            className="hv-input w-40"
          />
          <input
            type="text"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder={t('auditLogs.action')}
            className="hv-input w-40"
          />
          <input
            type="text"
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            placeholder={t('auditLogs.entity')}
            className="hv-input w-40"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="hv-input"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="hv-input"
          />
          <button onClick={handleFilter} className="hv-btn-primary">
            {t('common.filter')}
          </button>
        </div>
      </div>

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
