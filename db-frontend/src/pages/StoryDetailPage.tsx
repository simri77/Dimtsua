import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useStory,
  useApproveStoryMutation,
  useRejectStoryMutation,
  useRemoveStoryMutation,
  useRedactStoryMutation,
} from "../api/hooks";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmModal } from "../components/ConfirmModal";

export function StoryDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: story, isLoading, error } = useStory(id || "");
  const approveMutation = useApproveStoryMutation();
  const rejectMutation = useRejectStoryMutation();
  const removeMutation = useRemoveStoryMutation();
  const redactMutation = useRedactStoryMutation();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [showRedactModal, setShowRedactModal] = useState(false);
  const [redactedContent, setRedactedContent] = useState("");
  const [checklist, setChecklist] = useState({
    noIdentifying: false,
    consentConfirmed: false,
    safeToPublish: false,
  });

  if (isLoading) {
    return <div className="hv-card p-4">{t("common.loading")}</div>;
  }

  if (error || !story) {
    return <div className="hv-card p-4 text-red-600">{t("common.error")}</div>;
  }

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync({ id: story.id, body: {} });
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleReject = async () => {
    try {
      await rejectMutation.mutateAsync({ id: story.id, body: { moderationNote: rejectNote } });
      setShowRejectModal(false);
      setRejectNote("");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleRemove = async () => {
    try {
      await removeMutation.mutateAsync(story.id);
      navigate("/stories");
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleRedact = async () => {
    try {
      await redactMutation.mutateAsync({ id: story.id, body: { content: redactedContent } });
      setShowRedactModal(false);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const openRedactModal = () => {
    setRedactedContent(story.content);
    setShowRedactModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg">{t("stories.detail")}</h1>
        <button onClick={() => navigate("/stories")} className="hv-btn-ghost">
          {t("common.back")}
        </button>
      </div>

      <div className="hv-card">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <span className="text-sm text-fg-secondary">{t("stories.status")}</span>
            <div className="mt-1">
              <StatusBadge status={story.status} />
            </div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("stories.language")}</span>
            <div className="mt-1">{story.language.toUpperCase()}</div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("stories.purpose")}</span>
            <div className="mt-1">{story.purpose}</div>
          </div>
          <div>
            <span className="text-sm text-fg-secondary">{t("stories.createdAt")}</span>
            <div className="mt-1">{new Date(story.createdAt).toLocaleString()}</div>
          </div>
        </div>

        {story.moderationNote && (
          <div className="bg-surface p-3 rounded-lg mb-4">
            <span className="text-sm text-fg-secondary">{t("stories.moderationNote")}</span>
            <p className="mt-1">{story.moderationNote}</p>
          </div>
        )}

        <div>
          <span className="text-sm text-fg-secondary">{t("stories.content")}</span>
          <p className="mt-2 whitespace-pre-wrap">{story.content}</p>
        </div>

        {story.redactedBy && (
          <div className="mt-4 text-sm text-fg-secondary">
            {t("stories.redactedBy")}: {story.redactedBy} (
            {new Date(story.redactedAt!).toLocaleString()})
          </div>
        )}
      </div>

      {/* Moderation Checklist */}
      {story.status === "pending" && (
        <div className="hv-card">
          <h2 className="text-lg font-semibold text-fg mb-4">{t("stories.checklist")}</h2>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={checklist.noIdentifying}
                onChange={(e) => setChecklist({ ...checklist, noIdentifying: e.target.checked })}
                className="rounded"
              />
              {t("stories.noIdentifying")}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={checklist.consentConfirmed}
                onChange={(e) => setChecklist({ ...checklist, consentConfirmed: e.target.checked })}
                className="rounded"
              />
              {t("stories.consentConfirmed")}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={checklist.safeToPublish}
                onChange={(e) => setChecklist({ ...checklist, safeToPublish: e.target.checked })}
                className="rounded"
              />
              {t("stories.safeToPublish")}
            </label>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="hv-card">
        <h2 className="text-lg font-semibold text-fg mb-4">{t("stories.actions")}</h2>
        <div className="flex flex-wrap gap-3">
          {story.status === "pending" && (
            <>
              <button
                onClick={handleApprove}
                className="hv-btn-primary"
                disabled={approveMutation.isPending || !Object.values(checklist).every(Boolean)}
              >
                {t("stories.approve")}
              </button>
              <button onClick={() => setShowRejectModal(true)} className="hv-btn-secondary">
                {t("stories.reject")}
              </button>
              <button onClick={openRedactModal} className="hv-btn-secondary">
                {t("stories.redact")}
              </button>
            </>
          )}
          {story.status !== "removed" && (
            <button
              onClick={handleRemove}
              className="hv-btn-danger"
              disabled={removeMutation.isPending}
            >
              {t("stories.remove")}
            </button>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <ConfirmModal
        isOpen={showRejectModal}
        title={t("stories.reject")}
        message={
          <div>
            <p>{t("stories.rejectConfirm")}</p>
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder={t("stories.moderationNote")}
              className="hv-input mt-4"
              rows={3}
              required
            />
          </div>
        }
        confirmText={t("stories.reject")}
        cancelText={t("common.cancel")}
        onConfirm={handleReject}
        onCancel={() => {
          setShowRejectModal(false);
          setRejectNote("");
        }}
        isDangerous
      />

      {/* Redact Modal */}
      <ConfirmModal
        isOpen={showRedactModal}
        title={t("stories.redact")}
        message={
          <textarea
            value={redactedContent}
            onChange={(e) => setRedactedContent(e.target.value)}
            className="hv-input"
            rows={10}
          />
        }
        confirmText={t("stories.save")}
        cancelText={t("common.cancel")}
        onConfirm={handleRedact}
        onCancel={() => {
          setShowRedactModal(false);
          setRedactedContent("");
        }}
      />
    </div>
  );
}
