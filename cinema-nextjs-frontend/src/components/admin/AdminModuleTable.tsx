"use client";

import { Check, Search, Trash2 } from "lucide-react";

type Row = Record<string, unknown>;

type Column = {
  key: string;
  label: string;
};

type Props = {
  moduleKey: string;
  columns: Column[];
  rows: Row[];
  visibleRows: Row[];
  loading: boolean;
  busy: boolean;
  search: string;
  setSearch: (value: string) => void;
  canEdit: boolean;
  canRemove: boolean;
  onEdit: (row: Row) => void;
  onRemove: (row: Row) => void;
  onCancelOrder: (id: unknown) => void;
  onConfirmPayment: (row: Row) => void;
  getDisplayValue: (row: Row, columnKey: string) => string;
  getIdField: (row: Row) => string | undefined;
};

export default function AdminModuleTable({
  moduleKey,
  columns,
  rows,
  visibleRows,
  loading,
  busy,
  search,
  setSearch,
  canEdit,
  canRemove,
  onEdit,
  onRemove,
  onCancelOrder,
  onConfirmPayment,
  getDisplayValue,
  getIdField,
}: Props) {
  return (
    <div className="panel mt-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <strong>Danh sách dữ liệu</strong>
          <div className="small text-secondary">
            {visibleRows.length} / {rows.length} bản ghi
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 w-100">
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm..."
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải dữ liệu...</div>
      ) : visibleRows.length === 0 ? (
        <div className="empty-state">Không có dữ liệu.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle admin-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}

                {(canEdit || canRemove || moduleKey === "orders") && (
                  <th className="text-end">Thao tác</th>
                )}
              </tr>
            </thead>

            <tbody>
              {visibleRows.map((row, index) => {
                const idField = getIdField(row);
                const rowId = idField ? row[idField] : index;

                // Trạng thái đơn hàng
                const status = String(row.status ?? "").toUpperCase();

                // Thông tin thanh toán
                const paymentMethod = String(
                  row.paymentMethod ?? "",
                ).toUpperCase();

                const paymentStatus = String(
                  row.paymentStatus ?? "",
                ).toUpperCase();

                const paymentId = row.paymentId;

                // Điều kiện xác nhận thanh toán
                const canConfirmPayment =
                  moduleKey === "orders" &&
                  status === "PENDING" &&
                  paymentMethod === "BANK_TRANSFER" &&
                  paymentStatus === "PENDING" &&
                  paymentId !== null &&
                  paymentId !== undefined &&
                  String(paymentId).trim() !== "";

                // Điều kiện hủy đơn hàng
                const canCancelOrder =
                  moduleKey === "orders" &&
                  status !== "CANCELLED" &&
                  status !== "PAID";

                return (
                  <tr key={String(rowId)}>
                    {columns.map((column) => {
                      const key = column.key.toLowerCase();

                      const isMoney =
                        key.includes("amount") || key.includes("price");

                      const value = row[column.key];

                      return (
                        <td key={column.key}>
                          {isMoney &&
                          value !== null &&
                          value !== undefined &&
                          value !== ""
                            ? Number(value).toLocaleString("vi-VN") + " đ"
                            : getDisplayValue(row, column.key)}
                        </td>
                      );
                    })}

                    {(canEdit || canRemove || moduleKey === "orders") && (
                      <td className="text-end text-nowrap">
                        {canEdit && (
                          <button
                            type="button"
                            className="btn-outline-cinema py-1 px-2 me-1"
                            onClick={() => onEdit(row)}
                            disabled={busy}
                          >
                            Sửa
                          </button>
                        )}

                        {canRemove && (
                          <button
                            type="button"
                            className="icon-button d-inline-grid"
                            onClick={() => onRemove(row)}
                            disabled={busy}
                            title="Xóa"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}

                        {/* Xác nhận thanh toán chuyển khoản */}
                        {canConfirmPayment && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm me-1"
                            onClick={() => onConfirmPayment(row)}
                            disabled={busy}
                          >
                            <Check size={15} className="me-1" />
                            Xác nhận thanh toán
                          </button>
                        )}

                        {/* Hủy đơn hàng */}
                        {canCancelOrder && (
                          <button
                            type="button"
                            className="btn-outline-cinema py-1 px-2"
                            onClick={() => onCancelOrder(row.orderId)}
                            disabled={busy}
                          >
                            Hủy đơn
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
