import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMaterials, useDeleteMaterialMutation } from "../api/hooks";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

export function MaterialsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [language, setLanguage] = useState("");
  const [category, setCategory] = useState("");

  const { data, isLoading, error } = useMaterials({
    page,
    limit: 20,
    status: status || undefined,
    language: language || undefined,
    category: category || undefined,
  });

  const deleteMutation = useDeleteMaterialMutation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);

  const handleDelete = async () => {
    if (!selectedMaterial) return;
    try {
      await deleteMutation.mutateAsync(selectedMaterial.id);
      setShowDeleteModal(false);
      setSelectedMaterial(null);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const columns = [
    {
      key: "title",
      header: t("materials.title") || "Title",
      render: (item: any) => (
        <Link to={`/materials/${item.id}`} className="text-primary hover:underline font-medium">
          {item.title}
        </Link>
      ),
    },
    {
      key: "category",
      header: t("materials.category") || "Category",
      render: (item: any) => item.category,
    },
    {
      key: "language",
      header: t("materials.language") || "Language",
      render: (item: any) => item.language.toUpperCase(),
    },
    {
      key: "status",
      header: t("materials.status") || "Status",
      render: (item: any) => <StatusBadge status={item.status} />,
    },
    {
      key: "actions",
      header: t("common.actions") || "Actions",
      render: (item: any) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedMaterial(item);
              setShowDeleteModal(true);
            }}
            className="hv-btn-ghost text-xs text-red-600"
          >
            {t("common.delete")}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg">{t("materials.title")}</h1>
        <Link to="/materials/new" className="hv-btn-primary">
          {t("materials.create")}
        </Link>
      </div>

      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="draft">{t("materials.draft")}</option>
            <option value="published">{t("materials.published")}</option>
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
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="harassment">{t("materials.categories.harassment")}</option>
            <option value="rights">{t("materials.categories.rights")}</option>
            <option value="how_to_report">{t("materials.categories.how_to_report")}</option>
            <option value="where_to_go">{t("materials.categories.where_to_go")}</option>
            <option value="supporting_a_friend">
              {t("materials.categories.supporting_a_friend")}
            </option>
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
        isOpen={showDeleteModal}
        title={t("materials.delete")}
        message={t("materials.deleteConfirm")}
        confirmText={t("common.delete")}
        cancelText={t("common.cancel")}
        onConfirm={handleDelete}
        onCancel={() => {
          setShowDeleteModal(false);
          setSelectedMaterial(null);
        }}
        isDangerous
      />
    </div>
  );
}
