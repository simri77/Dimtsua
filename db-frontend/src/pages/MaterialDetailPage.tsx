import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMaterial, useCreateMaterialMutation, useUpdateMaterialMutation } from "../api/hooks";

export function MaterialDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";
  const { data: material, isLoading } = useMaterial(id || "");
  const createMutation = useCreateMaterialMutation();
  const updateMutation = useUpdateMaterialMutation();

  const [formData, setFormData] = useState({
    title: "",
    body: "",
    language: "am",
    category: "harassment",
    status: "draft",
  });

  if (!isNew && isLoading) {
    return <div className="hv-card p-4">{t("common.loading")}</div>;
  }

  if (!isNew && !material) {
    return <div className="hv-card p-4 text-red-600">{t("common.error")}</div>;
  }

  if (!isNew && material) {
    setFormData({
      title: material.title,
      body: material.body,
      language: material.language,
      category: material.category,
      status: material.status,
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        await createMutation.mutateAsync(formData);
      } else {
        await updateMutation.mutateAsync({ id: material!.id, body: formData });
      }
      navigate("/materials");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg">
          {isNew ? t("materials.create") : t("materials.edit")}
        </h1>
        <button onClick={() => navigate("/materials")} className="hv-btn-ghost">
          {t("common.back")}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="hv-card space-y-4">
        <div>
          <label className="hv-label">{t("materials.title")}</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="hv-input"
            required
          />
        </div>
        <div>
          <label className="hv-label">{t("materials.body")}</label>
          <textarea
            value={formData.body}
            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            className="hv-input"
            rows={10}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="hv-label">{t("materials.language")}</label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="hv-input"
              required
            >
              <option value="am">አማርኛ</option>
              <option value="om">Afaan Oromoo</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="hv-label">{t("materials.category")}</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="hv-input"
              required
            >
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
        <div>
          <label className="hv-label">{t("materials.status")}</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="hv-input"
            required
          >
            <option value="draft">{t("materials.draft")}</option>
            <option value="published">{t("materials.published")}</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="hv-btn-primary"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {t("common.save")}
          </button>
          <button type="button" onClick={() => navigate("/materials")} className="hv-btn-secondary">
            {t("common.cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
