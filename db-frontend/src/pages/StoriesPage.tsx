import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStories } from "../api/hooks";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";

export function StoriesPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [purpose, setPurpose] = useState(searchParams.get("purpose") || "");
  const [language, setLanguage] = useState(searchParams.get("language") || "");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useStories({
    page,
    limit: 20,
    status: status || undefined,
    purpose: purpose || undefined,
    language: language || undefined,
  });

  const handleFilter = () => {
    setPage(1);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (purpose) params.set("purpose", purpose);
    if (language) params.set("language", language);
    setSearchParams(params);
  };

  const columns = [
    {
      key: "content",
      header: t("stories.content") || "Content",
      render: (item: any) => (
        <Link to={`/stories/${item.id}`} className="text-primary hover:underline">
          {item.content.slice(0, 100)}...
        </Link>
      ),
    },
    {
      key: "purpose",
      header: t("stories.purpose") || "Purpose",
      render: (item: any) => item.purpose,
    },
    {
      key: "language",
      header: t("stories.language") || "Language",
      render: (item: any) => item.language.toUpperCase(),
    },
    {
      key: "status",
      header: t("stories.status") || "Status",
      render: (item: any) => <StatusBadge status={item.status} />,
    },
    {
      key: "createdAt",
      header: t("stories.createdAt") || "Created",
      render: (item: any) => new Date(item.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("stories.title")}</h1>

      {/* Filters */}
      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="pending">{t("stories.pending")}</option>
            <option value="approved">{t("stories.approved")}</option>
            <option value="rejected">{t("stories.rejected")}</option>
            <option value="removed">{t("stories.removed")}</option>
          </select>
          <select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="request_help">{t("stories.purposes.request_help")}</option>
            <option value="awareness">{t("stories.purposes.awareness")}</option>
            <option value="inspiration">{t("stories.purposes.inspiration")}</option>
            <option value="sharing">{t("stories.purposes.sharing")}</option>
            <option value="advice">{t("stories.purposes.advice")}</option>
          </select>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="hv-input w-32"
          >
            <option value="">{t("common.all")}</option>
            <option value="am">አማርኛ</option>
            <option value="om">Afaan Oromoo</option>
            <option value="en">English</option>
          </select>
          <button onClick={handleFilter} className="hv-btn-primary">
            {t("common.filter")}
          </button>
        </div>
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
