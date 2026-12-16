import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useUsers,
  useActivateUserMutation,
  useDeactivateUserMutation,
  useResetUserPasswordMutation,
} from "../api/hooks";
import { DataTable } from "../components/DataTable";
import { ConfirmModal } from "../components/ConfirmModal";

export function UsersPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [active, setActive] = useState<boolean | undefined>(undefined);

  const { data, isLoading, error } = useUsers({
    page,
    limit: 20,
    role: role || undefined,
    active,
  });

  const activateMutation = useActivateUserMutation();
  const deactivateMutation = useDeactivateUserMutation();
  const resetPasswordMutation = useResetUserPasswordMutation();

  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [tempPassword, setTempPassword] = useState("");

  const handleActivate = async (id: string) => {
    try {
      await activateMutation.mutateAsync(id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
      await deactivateMutation.mutateAsync(id);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const handleResetPassword = async () => {
    if (!selectedUser) return;
    try {
      const result = await resetPasswordMutation.mutateAsync(selectedUser.id);
      if (!result?.temporaryPassword) {
        throw new Error("The server did not return a temporary password.");
      }
      setTempPassword(result.temporaryPassword);
    } catch (err) {
      alert(t("common.error"));
    }
  };

  const columns = [
    {
      key: "name",
      header: t("users.name") || "Name",
      render: (item: any) => item.name,
    },
    {
      key: "email",
      header: t("users.email") || "Email",
      render: (item: any) => item.email,
    },
    {
      key: "role",
      header: t("users.role") || "Role",
      render: (item: any) => item.role,
    },
    {
      key: "organizationName",
      header: t("users.organization") || "Organization",
      render: (item: any) => item.organizationName || "-",
    },
    {
      key: "isActive",
      header: t("users.status") || "Status",
      render: (item: any) => (item.isActive ? t("users.active") : t("users.inactive")),
    },
    {
      key: "actions",
      header: t("common.actions") || "Actions",
      render: (item: any) => (
        <div className="flex gap-2">
          {item.isActive ? (
            <button onClick={() => handleDeactivate(item.id)} className="hv-btn-ghost text-xs">
              {t("users.deactivate")}
            </button>
          ) : (
            <button onClick={() => handleActivate(item.id)} className="hv-btn-ghost text-xs">
              {t("users.activate")}
            </button>
          )}
          <button
            onClick={() => {
              setSelectedUser(item);
              setTempPassword("");
              setShowResetModal(true);
            }}
            className="hv-btn-ghost text-xs"
          >
            {t("users.resetPassword")}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-fg">{t("users.title")}</h1>

      <div className="hv-card">
        <div className="flex flex-wrap gap-4">
          <select value={role} onChange={(e) => setRole(e.target.value)} className="hv-input w-40">
            <option value="">{t("common.all")}</option>
            <option value="org_admin">{t("users.orgAdmin")}</option>
            <option value="volunteer">{t("users.volunteer")}</option>
          </select>
          <select
            value={active === undefined ? "" : active.toString()}
            onChange={(e) =>
              setActive(e.target.value === "" ? undefined : e.target.value === "true")
            }
            className="hv-input w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="true">{t("users.active")}</option>
            <option value="false">{t("users.inactive")}</option>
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
        isOpen={showResetModal}
        title={t("users.resetPassword")}
        message={
          tempPassword ? (
            <div className="space-y-4">
              <p className="text-fg-secondary">{t("users.tempPassword")}:</p>
              <div className="bg-surface p-4 rounded-lg font-mono text-lg">{tempPassword}</div>
              <p className="text-sm text-fg-muted">{t("users.tempPasswordWarning")}</p>
            </div>
          ) : (
            <p>{t("users.resetPasswordConfirm")}</p>
          )
        }
        confirmText={tempPassword ? t("common.close") : t("users.resetPassword")}
        cancelText={t("common.cancel")}
        onConfirm={tempPassword ? () => setShowResetModal(false) : handleResetPassword}
        onCancel={() => {
          setShowResetModal(false);
          setTempPassword("");
          setSelectedUser(null);
        }}
      />
    </div>
  );
}
