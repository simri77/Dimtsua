import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useStats } from "../api/hooks";

export function DashboardPage() {
  const { t } = useTranslation();
  const { data: stats, isLoading, error } = useStats();

  if (isLoading) {
    return (
      <div className="hv-card flex items-center justify-center py-12">
        <span className="text-fg-secondary">{t("common.loading")}</span>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="hv-card flex items-center justify-center py-12">
        <span className="text-red-600">{t("common.error")}</span>
      </div>
    );
  }

  const statCards = [
    {
      label: t("dashboard.pendingOrgs"),
      value: stats.pendingOrganizations,
      link: "/organizations?status=pending",
      color: "text-yellow-600",
    },
    {
      label: t("dashboard.pendingStories"),
      value: stats.pendingStories,
      link: "/stories?status=pending",
      color: "text-yellow-600",
    },
    {
      label: t("dashboard.unansweredQuestions"),
      value: stats.unansweredQuestions,
      link: "/questions?status=pending",
      color: "text-yellow-600",
    },
    {
      label: t("dashboard.openSafetyReports"),
      value: stats.openSafetyReports,
      link: "/safety-reports?status=open",
      color: "text-red-600",
    },
    {
      label: t("dashboard.overdueRechecks"),
      value: stats.overdueRechecks,
      link: "/organizations?overdue=true",
      color: "text-orange-600",
    },
    {
      label: t("dashboard.verifiedOrgs"),
      value: stats.verifiedOrganizations,
      link: "/organizations?status=verified",
      color: "text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("dashboard.title")}</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className="hv-card hover:border-primary transition-colors"
          >
            <div className="text-sm text-fg-secondary">{card.label}</div>
            <div className={`text-3xl font-bold ${card.color}`}>{card.value}</div>
          </Link>
        ))}
      </div>

      {/* Request metrics */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("dashboard.requestCounts")}</h2>
        <div className="space-y-2">
          {Object.entries(stats.requestCountsByStatus).map(([status, count]) => (
            <div key={status} className="flex justify-between text-sm">
              <span className="text-fg-secondary capitalize">{status}</span>
              <span className="font-medium text-fg">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Response time */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("dashboard.avgResponseTime")}</h2>
        <div className="text-3xl font-bold text-primary">{stats.averageResponseTimeHours}h</div>
      </div>

      {/* Quick links */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("dashboard.quickLinks")}</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/organizations" className="hv-btn-secondary">
            {t("nav.organizations")}
          </Link>
          <Link to="/stories" className="hv-btn-secondary">
            {t("nav.stories")}
          </Link>
          <Link to="/questions" className="hv-btn-secondary">
            {t("nav.questions")}
          </Link>
          <Link to="/safety-reports" className="hv-btn-secondary">
            {t("nav.safetyReports")}
          </Link>
        </div>
      </div>
    </div>
  );
}
