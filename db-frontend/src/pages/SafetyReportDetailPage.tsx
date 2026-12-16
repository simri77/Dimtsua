import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSafetyReport, useUpdateSafetyReportMutation } from "../api/hooks";
import { StatusBadge } from "../components/StatusBadge";

export function SafetyReportDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: report, isLoading, error } = useSafetyReport(id || "");
  const updateMutation = useUpdateSafetyReportMutation();

  const [status, setStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");

  if (isLoading) {
    return <div className="hv-card p-4">{t("common.loading")}</div>;
  }

  if (error || !report) {
    return <div className="hv-card p-4 text-red-600">{t("common.error")}</div>;
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({ id: report.id, body: { status, adminNote } });
    } catch (err) {
      alert(t("common.error"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg">{t("safetyReports.detail")}</h1>
        <button onClick={() => navigate("/safety-reports")} className="hv-btn-ghost">
          {t("common.back")}
        </button>
      </div>

      <div className="hv-card">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <span className="text-sm text-fg-secondary">{t("safetyReports.type")}</span>
            <div className="mt-1">{report.type}</div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("safetyReports.status")}</span>
            <div className="mt-1">
              <StatusBadge status={report.status} />
            </div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("safetyReports.targetType")}</span>
            <div className="mt-1">{report.targetType}</div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("safetyReports.createdAt")}</span>
            <div className="mt-1">{new Date(report.createdAt).toLocaleString()}</div>
          </div>
        </div>

        <div className="mb-4">
          <span className="text-sm text-fg-secondary">{t("safetyReports.description")}</span>
          <p className="mt-1">{report.description}</p>
        </div>

        {report.adminNote && (
          <div className="bg-surface p-3 rounded-lg mb-4">
            <span className="text-sm text-fg-secondary">{t("safetyReports.adminNote")}</span>
            <p className="mt-1">{report.adminNote}</p>
          </div>
        )}

        {report.resolvedBy && (
          <div className="text-sm text-fg-secondary">
            {t("safetyReports.resolvedBy")}: {report.resolvedBy.name} (
            {new Date(report.resolvedAt!).toLocaleString()})
          </div>
        )}
      </div>

      <form onSubmit={handleUpdate} className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("safetyReports.update")}</h2>
        <div className="space-y-4">
          <div>
            <label className="hv-label">{t("safetyReports.status")}</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="hv-input"
              required
            >
              <option value="">{t("common.select")}</option>
              <option value="open">{t("safetyReports.open")}</option>
              <option value="in_review">{t("safetyReports.inReview")}</option>
              <option value="resolved">{t("safetyReports.resolved")}</option>
              <option value="dismissed">{t("safetyReports.dismissed")}</option>
            </select>
          </div>
          <div>
            <label className="hv-label">{t("safetyReports.adminNote")}</label>
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              className="hv-input"
              rows={3}
            />
          </div>
          <button type="submit" className="hv-btn-primary" disabled={updateMutation.isPending}>
            {t("common.save")}
          </button>
        </div>
      </form>
    </div>
  );
}
