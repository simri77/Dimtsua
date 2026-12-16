import { useTranslation } from "react-i18next";

interface DataTableProps<T> {
  columns: {
    key: string;
    header: string;
    render?: (item: T) => React.ReactNode;
  }[];
  data: T[];
  loading?: boolean;
  error?: string | Error | null;
  pagination?: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading,
  error,
  pagination,
  emptyMessage,
}: DataTableProps<T>) {
  const { t } = useTranslation("common");

  if (loading) {
    return (
      <div className="hv-card flex items-center justify-center py-12">
        <span className="text-fg-secondary">{t("loading")}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="hv-card flex items-center justify-center py-12">
        <span className="text-red-600">{error instanceof Error ? error.message : error}</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="hv-card flex items-center justify-center py-12">
        <span className="text-fg-muted">{emptyMessage || t("noResults")}</span>
      </div>
    );
  }

  return (
    <div className="hv-table-wrap">
      <table className="hv-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => (
            <tr key={item.id || idx}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(item) : (item[col.key] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <span className="text-sm text-fg-secondary">
            {t("page")} {pagination.page} {t("of")} {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="hv-btn-ghost disabled:opacity-50"
            >
              {t("back")}
            </button>
            <button
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="hv-btn-ghost disabled:opacity-50"
            >
              {t("next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
