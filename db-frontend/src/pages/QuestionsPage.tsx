import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useQuestions,
  useAnswerQuestionMutation,
  usePublishQuestionMutation,
  useUnpublishQuestionMutation,
} from "../api/hooks";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

export function QuestionsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [published, setPublished] = useState<boolean | undefined>(undefined);

  const { data, isLoading, error } = useQuestions({
    page,
    limit: 20,
    status: status || undefined,
    published,
  });

  const answerMutation = useAnswerQuestionMutation();
  const publishMutation = usePublishQuestionMutation();
  const unpublishMutation = useUnpublishQuestionMutation();

  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [isGeneralInfo, setIsGeneralInfo] = useState(true);
  const [isPublished, setIsPublished] = useState(false);

  const handleAnswer = async () => {
    if (!selectedQuestion) return;
    try {
      await answerMutation.mutateAsync({
        id: selectedQuestion.id,
        body: { answer, isGeneralInfoLabel: isGeneralInfo, isPublished },
      });
      setShowAnswerModal(false);
      setAnswer("");
      setSelectedQuestion(null);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await publishMutation.mutateAsync(id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      await unpublishMutation.mutateAsync(id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const columns = [
    {
      key: "text",
      header: t("questions.text") || "Question",
      render: (item: any) => (
        <div>
          <p className="text-fg">{item.text}</p>
          <p className="text-xs text-fg-muted">{item.language.toUpperCase()}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: t("questions.status") || "Status",
      render: (item: any) => <StatusBadge status={item.status} />,
    },
    {
      key: "isPublished",
      header: t("questions.published") || "Published",
      render: (item: any) => (item.isPublished ? t("common.yes") : t("common.no")),
    },
    {
      key: "answer",
      header: t("questions.answer") || "Answer",
      render: (item: any) => item.answer || "-",
    },
    {
      key: "actions",
      header: t("common.actions") || "Actions",
      render: (item: any) => (
        <div className="flex gap-2">
          {item.status === "pending" && (
            <button
              onClick={() => {
                setSelectedQuestion(item);
                setShowAnswerModal(true);
              }}
              className="hv-btn-ghost text-xs"
            >
              {t("questions.answer")}
            </button>
          )}
          {item.status === "answered" && (
            <>
              {item.isPublished ? (
                <button onClick={() => handleUnpublish(item.id)} className="hv-btn-ghost text-xs">
                  {t("questions.unpublish")}
                </button>
              ) : (
                <button onClick={() => handlePublish(item.id)} className="hv-btn-ghost text-xs">
                  {t("questions.publish")}
                </button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("questions.title")}</h1>

      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="pending">{t("questions.pending")}</option>
            <option value="answered">{t("questions.answered")}</option>
            <option value="rejected">{t("questions.rejected")}</option>
          </select>
          <select
            value={published === undefined ? "" : published.toString()}
            onChange={(e) =>
              setPublished(e.target.value === "" ? undefined : e.target.value === "true")
            }
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="true">{t("questions.published")}</option>
            <option value="false">{t("questions.unpublished")}</option>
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
        isOpen={showAnswerModal}
        title={t("questions.answer")}
        message={
          <div className="space-y-4">
            <p className="text-fg-secondary">{selectedQuestion?.text}</p>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={t("questions.answer")}
              className="hv-input"
              rows={5}
              required
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isGeneralInfo}
                onChange={(e) => setIsGeneralInfo(e.target.checked)}
                className="rounded"
              />
              {t("questions.isGeneralInfo")}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="rounded"
              />
              {t("questions.publish")}
            </label>
          </div>
        }
        confirmText={t("common.save")}
        cancelText={t("common.cancel")}
        onConfirm={handleAnswer}
        onCancel={() => {
          setShowAnswerModal(false);
          setAnswer("");
          setSelectedQuestion(null);
        }}
      />
    </div>
  );
}
