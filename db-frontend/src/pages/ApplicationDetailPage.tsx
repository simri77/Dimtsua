import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useApplication,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
  type ApplicationApprovalResult,
} from '../api/hooks';
import { extractApiError } from '../api/client';
import { ConfirmModal } from '../components/ConfirmModal';
import { StatusBadge } from '../components/StatusBadge';

export function ApplicationDetailPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: application, isLoading, error } = useApplication(id);
  const approveMutation = useApproveApplicationMutation();
  const rejectMutation = useRejectApplicationMutation();
  const [approval, setApproval] = useState<ApplicationApprovalResult | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return <div className="hv-card">{t('common.loading')}</div>;
  }
  if (error || !application) {
    return <div className="hv-card text-red-600">{t('common.error')}</div>;
  }

  const handleApprove = async () => {
    setActionError('');
    try {
      const result = await approveMutation.mutateAsync(id);
      setApproval(result);
      setShowApproveModal(false);
    } catch (mutationError) {
      setActionError(extractApiError(mutationError, t('common.error')));
    }
  };

  const handleReject = async () => {
    setActionError('');
    try {
      await rejectMutation.mutateAsync({ id, reason: rejectionReason });
      setShowRejectModal(false);
      setRejectionReason('');
    } catch (mutationError) {
      setActionError(extractApiError(mutationError, t('common.error')));
    }
  };

  const copyPassword = async () => {
    if (!approval) return;
    try {
      await navigator.clipboard.writeText(approval.temporaryPassword);
      setCopied(true);
    } catch {
      setActionError(t('applications.copyFailed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/applications" className="text-sm text-primary hover:underline">
            {t('applications.title')}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-fg">{application.organizationName}</h1>
        </div>
        <button onClick={() => navigate('/applications')} className="hv-btn-ghost">
          {t('common.back')}
        </button>
      </div>

      <section className="hv-card space-y-4" aria-labelledby="application-details-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="application-details-heading" className="text-lg font-semibold">
            {t('applications.details')}
          </h2>
          <StatusBadge status={application.status} />
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label={t('applications.organizationType')} value={application.organizationType} />
          <Detail label={t('applications.email')} value={application.email} />
          <Detail label={t('applications.phone')} value={application.phone} />
          <Detail
            label={t('applications.location')}
            value={[application.city, application.region, application.address].filter(Boolean).join(', ')}
          />
          <Detail label={t('applications.operatingHours')} value={application.operatingHours || '-'} />
          <Detail
            label={t('applications.contactPerson')}
            value={
              [application.contactPerson?.name, application.contactPerson?.position]
                .filter(Boolean)
                .join(' — ') || '-'
            }
          />
          <div className="sm:col-span-2">
            <dt className="text-sm text-fg-secondary">{t('applications.description')}</dt>
            <dd className="mt-1 whitespace-pre-wrap">{application.description}</dd>
          </div>
          <Detail
            label={t('applications.services')}
            value={application.servicesOffered.join(', ') || '-'}
          />
          <Detail label={t('applications.languages')} value={application.languages.join(', ') || '-'} />
          {application.adminNote && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-fg-secondary">{t('applications.adminNote')}</dt>
              <dd className="mt-1 whitespace-pre-wrap">{application.adminNote}</dd>
            </div>
          )}
        </dl>
        <div>
          <h3 className="text-sm font-semibold text-fg">{t('applications.documents')}</h3>
          {application.verificationDocs.length ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {application.verificationDocs.map((document, index) => (
                <li key={`${document}-${index}`} className="break-all text-sm">
                  {document}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-fg-secondary">-</p>
          )}
        </div>
        {application.rejectionReason && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <strong>{t('applications.rejectionReason')}: </strong>
            {application.rejectionReason}
          </div>
        )}
      </section>

      {actionError && (
        <div className="hv-alert border-red-300 text-red-700" role="alert">
          {actionError}
        </div>
      )}

      {approval && (
        <section className="hv-card space-y-3 border-green-300" aria-live="polite">
          <h2 className="text-lg font-semibold text-green-800">{t('applications.approvedTitle')}</h2>
          <p className="text-sm text-fg">{t('applications.secureShareWarning')}</p>
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded bg-surface px-3 py-2 font-mono">{approval.temporaryPassword}</code>
            <button type="button" className="hv-btn-secondary" onClick={copyPassword}>
              {copied ? t('applications.copied') : t('applications.copyPassword')}
            </button>
          </div>
          <p className="text-sm">
            {t('applications.organizerPortal')}:{' '}
            <a className="text-primary underline" href={approval.organizerPortalUrl}>
              {approval.organizerPortalUrl}
            </a>
          </p>
        </section>
      )}

      {application.status === 'pending' && !approval && (
        <section className="hv-card flex flex-wrap gap-3" aria-label={t('applications.actions')}>
          <button
            type="button"
            className="hv-btn-primary"
            onClick={() => setShowApproveModal(true)}
            disabled={approveMutation.isPending}
          >
            {t('applications.approve')}
          </button>
          <button
            type="button"
            className="hv-btn-danger"
            onClick={() => setShowRejectModal(true)}
            disabled={rejectMutation.isPending}
          >
            {t('applications.reject')}
          </button>
        </section>
      )}

      <ConfirmModal
        isOpen={showApproveModal}
        title={t('applications.approve')}
        message={t('applications.approveConfirm')}
        confirmText={t('applications.approve')}
        cancelText={t('common.cancel')}
        onConfirm={handleApprove}
        onCancel={() => setShowApproveModal(false)}
      />

      {showRejectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-application-title"
        >
          <form
            className="hv-card w-full max-w-lg space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void handleReject();
            }}
          >
            <h2 id="reject-application-title" className="text-lg font-semibold">
              {t('applications.reject')}
            </h2>
            <label htmlFor="rejection-reason" className="hv-label">
              {t('applications.rejectionReason')}
            </label>
            <textarea
              id="rejection-reason"
              className="hv-input"
              rows={4}
              required
              maxLength={1000}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="hv-btn-secondary"
                onClick={() => setShowRejectModal(false)}
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="hv-btn-danger" disabled={!rejectionReason.trim()}>
                {t('applications.reject')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-fg-secondary">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
