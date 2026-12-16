import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLoginMutation } from "../api/hooks";

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await loginMutation.mutateAsync({ email, password });
      navigate("/");
    } catch (err) {
      setError(t("auth.invalidCredentials"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="hv-card max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-primary">{t("brand.title")}</h1>
          <p className="text-fg-secondary mt-1">{t("auth.loginTitle")}</p>
        </div>

        {error && (
          <div className="hv-alert bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="hv-label">{t("auth.email")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="hv-input"
              required
            />
          </div>
          <div>
            <label className="hv-label">{t("auth.password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="hv-input"
              required
            />
          </div>
          <button
            type="submit"
            className="hv-btn-primary w-full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? t("common.loading") : t("auth.signIn")}
          </button>
        </form>
      </div>
    </div>
  );
}
