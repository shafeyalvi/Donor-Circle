import { useEffect } from "react";
import { ACCENT_BG, Icon } from "../donor/DonorUI";

export const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "—";

const BADGE_TONES = {
  solid: "bg-primary-600 text-white",
  success: "bg-primary-50 text-primary-700 ring-1 ring-primary-200",
  danger: "bg-accent-50 text-accent-700 ring-1 ring-accent-200",
  neutral: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ tone = "neutral", icon, children }) {
  return (
    <span
      className={`donor-font inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-bold ${BADGE_TONES[tone]}`}
    >
      {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

export function Avatar({ name = "?" }) {
  return (
    <span className="donor-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-sm font-bold text-white shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

const ACTION_TONES = {
  solid:
    "border-transparent bg-primary-600 text-white shadow-md shadow-primary-600/20 hover:bg-primary-700 hover:shadow-lg",
  primary: "border-primary-200 text-primary-700 hover:border-primary-600 hover:bg-primary-600 hover:text-white",
  danger: "border-accent-200 text-accent-700 hover:border-accent-500 hover:bg-accent-500 hover:text-white",
  neutral: "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50",
};

export function ActionButton({ tone = "primary", disabled = false, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`donor-font inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${ACTION_TONES[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

export function DataTable({ columns, children }) {
  return (
    <div className="donor-font overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function TableMessage({ colSpan, icon = "inbox", children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="donor-font px-6 py-14 text-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <Icon name={icon} className="h-6 w-6" />
          </span>
          <p className="text-sm">{children}</p>
        </div>
      </td>
    </tr>
  );
}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = "Confirm",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      onClick={onCancel}
      className="donor-font fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="portal-item w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
      >
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            danger ? "bg-accent-50 text-accent-600" : "bg-primary-50 text-primary-700"
          }`}
        >
          <Icon name="alert" className="h-6 w-6" />
        </span>

        <h3 className="donor-display mt-5 text-lg font-bold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            style={danger ? ACCENT_BG : undefined}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 ${
              danger ? "hover:brightness-95" : "bg-primary-600 hover:bg-primary-700"
            }`}
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
