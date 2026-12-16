import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAdminSession, useChangePasswordMutation } from "../api/hooks";

export function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useAdminSession();
  const changePasswordMutation = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await changePasswordMutation.mutateAsync({ currentPassword, newPassword });
      navigate("/");
    } catch (err) {
      setError(t("common.error"));
    }
  };

  if (!user?.mustChangePassword) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="hv-card max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-primary">{t("auth.changePasswordTitle")}</h1>
          <p className="text-fg-secondary mt-1">{t("users.mustChangePassword")}</p>
        </div>

        {error && (
          <div className="hv-alert bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="hv-label">{t("auth.currentPassword")}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="hv-input"
              required
            />
          </div>
          <div>
            <label className="hv-label">{t("auth.newPassword")}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="hv-input"
              required
              minLength={8}
            />
          </div>
          <button
            type="submit"
            className="hv-btn-primary w-full"
            disabled={changePasswordMutation.isPending}
          >
            {changePasswordMutation.isPending ? t("common.loading") : t("auth.save")}
          </button>
        </form>
      </div>
    </div>
  );
}
