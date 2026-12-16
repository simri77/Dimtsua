import { useTranslation } from "react-i18next";
import { useStats } from "../api/hooks";

export function MetricsPage() {
  const { t } = useTranslation();
  const { data: stats, isLoading, error } = useStats();

  if (isLoading) {
    return <div className="hv-card p-4">{t("common.loading")}</div>;
  }

  if (error || !stats) {
    return <div className="hv-card p-4 text-red-600">{t("common.error")}</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("metrics.title")}</h1>

      {/* Verified Organizations */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("metrics.verifiedOrgs")}</h2>
        <div className="text-3xl font-bold text-primary">{stats.verifiedOrganizations}</div>
      </div>

      {/* Requests */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="hv-card">
          <h2 className="text-lg font-semibold text-fg mb-2">{t("metrics.requestsReceived")}</h2>
          <div className="text-2xl font-bold text-fg">
            {Object.values(stats.requestCountsByStatus).reduce((a, b) => a + b, 0)}
          </div>
        </div>
        <div className="hv-card">
          <h2 className="text-lg font-semibold text-fg mb-2">{t("metrics.referredWithConsent")}</h2>
          <div className="text-2xl font-bold text-fg">{stats.referredWithConsent}</div>
        </div>
      </div>

      {/* Response Time */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("metrics.avgResponseTime")}</h2>
        <div className="text-3xl font-bold text-primary">{stats.averageResponseTimeHours}h</div>
      </div>

      {/* Organization Response Times */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("metrics.orgResponseTimes")}</h2>
        {stats.organizationResponseTimes.length > 0 ? (
          <div className="hv-table-wrap">
            <table className="hv-table">
              <thead>
                <tr>
                  <th>{t("metrics.organization")}</th>
                  <th>{t("metrics.avgResponseTime")}</th>
                  <th>{t("metrics.requestCount")}</th>
                </tr>
              </thead>
              <tbody>
                {stats.organizationResponseTimes.map((org) => (
                  <tr key={org.organizationId}>
                    <td>{org.organizationName}</td>
                    <td>{org.averageResponseTimeHours}h</td>
                    <td>{org.requestCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-fg-muted">{t("metrics.noData")}</p>
        )}
      </div>

      {/* Re-check Rate */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("metrics.recheckRate")}</h2>
        <div className="text-3xl font-bold text-fg">
          {stats.verifiedOrganizations > 0
            ? Math.round(
                ((stats.verifiedOrganizations - stats.overdueRechecks) /
                  stats.verifiedOrganizations) *
                  100
              )
            : 0}
          %
        </div>
        <p className="text-sm text-fg-muted mt-2">
          {t("metrics.overdueRechecks")}: {stats.overdueRechecks}
        </p>
      </div>
    </div>
  );
}
