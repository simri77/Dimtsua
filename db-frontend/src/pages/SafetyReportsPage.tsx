import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSafetyReports, useUpdateSafetyReportMutation } from "../api/hooks";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

export function SafetyReportsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");

  const { data, isLoading, error } = useSafetyReports({
    page,
    limit: 20,
    status: status || undefined,
    type: type || undefined,
  });

  const updateMutation = useUpdateSafetyReportMutation();
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");

  const handleResolve = async () => {
    if (!selectedReport) return;
    try {
      await updateMutation.mutateAsync({
        id: selectedReport.id,
        body: { status: newStatus, adminNote },
      });
      setShowResolveModal(false);
      setAdminNote("");
      setSelectedReport(null);
      setNewStatus("");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const columns = [
    {
      key: "type",
      header: t("safetyReports.type") || "Type",
      render: (item: any) => item.type,
    },
    {
      key: "targetType",
      header: t("safetyReports.targetType") || "Target",
      render: (item: any) => item.targetType,
    },
    {
      key: "description",
      header: t("safetyReports.description") || "Description",
      render: (item: any) =>
        item.description.slice(0, 100) + (item.description.length > 100 ? "..." : ""),
    },
    {
      key: "status",
      header: t("safetyReports.status") || "Status",
      render: (item: any) => <StatusBadge status={item.status} />,
    },
    {
      key: "createdAt",
      header: t("safetyReports.createdAt") || "Created",
      render: (item: any) => new Date(item.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      header: t("common.actions") || "Actions",
      render: (item: any) => (
        <div className="flex gap-2">
          <Link to={`/safety-reports/${item.id}`} className="hv-btn-ghost text-xs">
            {t("common.view")}
          </Link>
          {item.status === "open" && (
            <button
              onClick={() => {
                setSelectedReport(item);
                setNewStatus("in_review");
                setShowResolveModal(true);
              }}
              className="hv-btn-ghost text-xs"
            >
              {t("safetyReports.resolve")}
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("safetyReports.title")}</h1>

      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="open">{t("safetyReports.open")}</option>
            <option value="in_review">{t("safetyReports.inReview")}</option>
            <option value="resolved">{t("safetyReports.resolved")}</option>
            <option value="dismissed">{t("safetyReports.dismissed")}</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="hv-input w-40">
            <option value="">{t("common.all")}</option>
            <option value="wrong_contact_info">
              {t("safetyReports.types.wrong_contact_info")}
            </option>
            <option value="misuse">{t("safetyReports.types.misuse")}</option>
            <option value="unsafe_content">{t("safetyReports.types.unsafe_content")}</option>
            <option value="privacy_concern">{t("safetyReports.types.privacy_concern")}</option>
            <option value="other">{t("safetyReports.types.other")}</option>
          </select>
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

      <ConfirmModal
        isOpen={showResolveModal}
        title={t("safetyReports.resolve")}
        message={
          <div className="space-y-4">
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="hv-input"
              required
            >
              <option value="in_review">{t("safetyReports.inReview")}</option>
              <option value="resolved">{t("safetyReports.resolved")}</option>
              <option value="dismissed">{t("safetyReports.dismissed")}</option>
            </select>
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder={t("safetyReports.adminNote")}
              className="hv-input"
              rows={3}
            />
          </div>
        }
        confirmText={t("safetyReports.resolve")}
        cancelText={t("common.cancel")}
        onConfirm={handleResolve}
        onCancel={() => {
          setShowResolveModal(false);
          setAdminNote("");
          setSelectedReport(null);
        }}
      />
    </div>
  );
}
