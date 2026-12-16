import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useOrganization,
  useVerifyOrganizationMutation,
  useRejectOrganizationMutation,
  useSuspendOrganizationMutation,
  useUnsuspendOrganizationMutation,
  useRecheckOrganizationMutation,
} from "../api/hooks";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

export function OrganizationDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: org, isLoading, error } = useOrganization(id || "");
  const verifyMutation = useVerifyOrganizationMutation();
  const rejectMutation = useRejectOrganizationMutation();
  const suspendMutation = useSuspendOrganizationMutation();
  const unsuspendMutation = useUnsuspendOrganizationMutation();
  const recheckMutation = useRecheckOrganizationMutation();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRecheckModal, setShowRecheckModal] = useState(false);
  const [recheckNote, setRecheckNote] = useState("");

  if (isLoading) {
    return <div className="hv-card p-4">{t("common.loading")}</div>;
  }

  if (error || !org) {
    return <div className="hv-card p-4 text-red-600">{t("common.error")}</div>;
  }

  const handleVerify = async () => {
    const email = prompt(t("organizations.orgAdminEmail") || "Org Admin Email:");
    const name = prompt(t("organizations.orgAdminName") || "Org Admin Name:");
    if (email && name) {
      try {
        await verifyMutation.mutateAsync({
          id: org.id,
          body: { orgAdminEmail: email, orgAdminName: name },
        });
      } catch (err) {
        alert(t("common.error"));
      }
    }
  };

  const handleReject = async () => {
    try {
      await rejectMutation.mutateAsync({ id: org.id, body: { reason: rejectReason } });
      setShowRejectModal(false);
      setRejectReason("");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleSuspend = async () => {
    try {
      await suspendMutation.mutateAsync(org.id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleUnsuspend = async () => {
    try {
      await unsuspendMutation.mutateAsync(org.id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleRecheck = async () => {
    try {
      await recheckMutation.mutateAsync({ id: org.id, body: { note: recheckNote } });
      setShowRecheckModal(false);
      setRecheckNote("");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg">{org.name}</h1>
        <button onClick={() => navigate("/organizations")} className="hv-btn-ghost">
          {t("common.back")}
        </button>
      </div>

      <div className="hv-card">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.status")}</span>
            <div className="mt-1">
              <StatusBadge status={org.status} />
            </div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.lastCheckedAt")}</span>
            <div className="mt-1">
              {org.lastCheckedAt ? new Date(org.lastCheckedAt).toLocaleDateString() : "-"}
            </div>
          </div>
        </div>
      </div>

      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("organizations.details")}</h2>
        <div className="space-y-3">
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.description")}</span>
            <p className="mt-1">{org.description}</p>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.location")}</span>
            <p className="mt-1">
              {org.location.city}, {org.location.region}
            </p>
            <p className="text-sm text-fg-muted">{org.location.address}</p>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.services")}</span>
            <p className="mt-1">{org.services.join(", ")}</p>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.operatingHours")}</span>
            <p className="mt-1">{org.operatingHours}</p>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("organizations.contacts")}</span>
            <p className="mt-1">
              {org.contacts.phone && <div>Phone: {org.contacts.phone}</div>}
              {org.contacts.hotline && <div>Hotline: {org.contacts.hotline}</div>}
              {org.contacts.email && <div>Email: {org.contacts.email}</div>}
              {org.contacts.website && <div>Website: {org.contacts.website}</div>}
            </p>
          </div>
          {org.verificationDocs.length > 0 && (
            <div>
              <span className="text-sm text-fg-secondary">
                {t("organizations.verificationDocs")}
              </span>
              <ul className="mt-1 list-disc list-inside">
                {org.verificationDocs.map((doc, idx) => (
                  <li key={idx}>{doc}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("organizations.actions")}</h2>
        <div className="flex flex-wrap gap-3">
          {org.status === "pending" && (
            <>
              <button
                onClick={handleVerify}
                className="hv-btn-primary"
                disabled={verifyMutation.isPending}
              >
                {t("organizations.approve")}
              </button>
              <button onClick={() => setShowRejectModal(true)} className="hv-btn-secondary">
                {t("organizations.reject")}
              </button>
            </>
          )}
          {org.status === "verified" && (
            <>
              <button
                onClick={handleSuspend}
                className="hv-btn-danger"
                disabled={suspendMutation.isPending}
              >
                {t("organizations.suspend")}
              </button>
              <button onClick={() => setShowRecheckModal(true)} className="hv-btn-secondary">
                {t("organizations.recheck")}
              </button>
            </>
          )}
          {org.status === "suspended" && (
            <button
              onClick={handleUnsuspend}
              className="hv-btn-primary"
              disabled={unsuspendMutation.isPending}
            >
              {t("organizations.unsuspend")}
            </button>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <ConfirmModal
        isOpen={showRejectModal}
        title={t("organizations.reject")}
        message={
          <div>
            <p>{t("organizations.rejectConfirm")}</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={t("organizations.reason")}
              className="hv-input mt-4"
              rows={3}
              required
            />
          </div>
        }
        confirmText={t("organizations.reject")}
        cancelText={t("common.cancel")}
        onConfirm={handleReject}
        onCancel={() => {
          setShowRejectModal(false);
          setRejectReason("");
        }}
        isDangerous
      />

      {/* Recheck Modal */}
      <ConfirmModal
        isOpen={showRecheckModal}
        title={t("organizations.recheck")}
        message={
          <div>
            <p>{t("organizations.recheckConfirm")}</p>
            <textarea
              value={recheckNote}
              onChange={(e) => setRecheckNote(e.target.value)}
              placeholder={t("organizations.note")}
              className="hv-input mt-4"
              rows={3}
            />
          </div>
        }
        confirmText={t("organizations.recheck")}
        cancelText={t("common.cancel")}
        onConfirm={handleRecheck}
        onCancel={() => {
          setShowRecheckModal(false);
          setRecheckNote("");
        }}
      />
    </div>
  );
}
