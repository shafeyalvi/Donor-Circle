import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";

export const API = `${API_URL}/api`;
export const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };
export const DEFAULT_MESSAGE = "I would like to help with this need.";

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  chevronDown: '<polyline points="6 9 12 15 18 9"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  arrowLeft: '<path d="M19 12H5M12 5l-7 7 7 7"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  checkAll: '<polyline points="18 6 7 17 2 12"/><polyline points="22 6 13 17 11 15"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  mapPin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  building:
    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  clipboard:
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  handshake:
    '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  users:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  utensils:
    '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M18 15V2c-2.2 0-4 2.2-4 6.5V13h4v9"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  shirt:
    '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  camera:
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  undo: '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
  save:
    '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  trash:
    '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
};

export function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || "" }}
    />
  );
}

/* ---------- Categories ---------- */
export const CATEGORY_ICON = {
  "Food & Ration": "utensils",
  Education: "book",
  Medical: "pulse",
  Clothing: "shirt",
  Shelter: "home",
  Water: "droplet",
};

export const CATEGORY_GRADIENT = {
  "Food & Ration": "from-accent-400 via-accent-500 to-accent-600",
  Education: "from-primary-400 via-primary-500 to-primary-600",
  Medical: "from-primary-500 via-primary-600 to-primary-800",
  Clothing: "from-accent-300 via-accent-400 to-accent-500",
  Shelter: "from-primary-300 via-primary-400 to-primary-600",
  Water: "from-primary-400 via-primary-500 to-accent-500",
};

export const CATEGORY_NAMES = Object.keys(CATEGORY_ICON);

/* ---------- Data helpers ---------- */
export const isUrgent = (n) => n.urgent === true || n.priority === "urgent";
export const isRead = (n) => n.isRead === true || n.read === true;
export const ngoName = (n) => n.ngo?.ngoName || n.ngo?.name || "NGO";

export const getProgress = (n) => {
  const total = Number(n.quantity) || 0;
  const done = Number(n.fulfilled ?? n.collected) || 0;
  if (!total) return null;
  return { done, total, pct: Math.min(100, Math.round((done / total) * 100)) };
};

export const timeAgo = (date) => {
  if (!date) return "";
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

// Returns [] on any failure so one broken endpoint never blanks the page
export const fetchList = async (url, headers) => {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

/* ---------- Toast ---------- */
export function useToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type, text) => setToast({ type, text });
  return [toast, showToast];
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className={`donor-font portal-item fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold text-white shadow-2xl ${
        toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
      }`}
    >
      <Icon name={toast.type === "success" ? "check" : "alert"} className="h-5 w-5 shrink-0" />
      {toast.text}
    </div>
  );
}

/* ---------- Navigation ---------- */
export function BackButton({ fallback = "/donor/dashboard" }) {
  const navigate = useNavigate();

  const handleBack = () => {
    const idx = window.history.state?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback);
  };

  return (
    <button
      onClick={handleBack}
      className="group donor-font inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:-translate-x-0.5 hover:border-primary-300 hover:text-primary-700 hover:shadow-md"
    >
      <Icon name="arrowLeft" className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
      Back
    </button>
  );
}

/* ---------- Page header banner ---------- */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  backFallback = "/donor/dashboard",
  showBack = true,
}) {
  return (
    <div className="space-y-6">
      {showBack && <BackButton fallback={backFallback} />}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            {eyebrow && <p className="text-sm font-semibold text-accent-200">{eyebrow}</p>}
            <h1 className="donor-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 max-w-xl text-base text-primary-100">{subtitle}</p>}
          </div>
          {actions}
        </div>
      </section>
    </div>
  );
}

/* ---------- Section heading ---------- */
export function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="donor-font text-xs font-semibold uppercase tracking-[0.18em] text-accent-600">{eyebrow}</p>
        )}
        <h2 className="donor-display mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/* ---------- Stat card ---------- */
export function StatCard({ icon, label, value, note, loading = false, tone = "primary" }) {
  const isAccent = tone === "accent";
  return (
    <div className="group donor-font relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl">
      <span
        className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${
          isAccent ? "from-accent-400 to-accent-600" : "from-primary-400 to-primary-600"
        }`}
      />
      <div className="flex items-center gap-3">
        <span
          style={isAccent ? ACCENT_BG : undefined}
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-white transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-lg ${
            isAccent ? "" : "bg-primary-600 group-hover:bg-primary-700"
          }`}
        >
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
      <p className="donor-display mt-4 text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-primary-800">
        {loading ? "—" : value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

/* ---------- Search input ---------- */
export function SearchInput({ value, onChange, placeholder = "Search...", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <Icon
        name="search"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="donor-font h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-11 pr-11 text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-primary-200 focus:border-primary-400 focus:bg-white focus:shadow-md focus:ring-4 focus:ring-primary-100 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <Icon name="x" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* ---------- Dropdown ---------- */
export function SelectField({ value, onChange, options, icon = "filter", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <Icon
        name={icon}
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="donor-font h-12 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-11 pr-11 text-sm font-semibold text-slate-700 outline-none transition-all duration-200 hover:border-primary-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevronDown"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}

/* ---------- Filter pills ---------- */
export function FilterTabs({ options, value, onChange, counts }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`donor-font flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              active
                ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/20"
                : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700"
            }`}
          >
            {opt}
            {counts && counts[opt] !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {counts[opt]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Results line ---------- */
export function ResultsBar({ loading, shown, total, noun = "items", hasFilters = false, onClear }) {
  return (
    <div className="donor-font flex flex-wrap items-center justify-between gap-3 px-1">
      <p className="text-sm text-slate-500">
        {loading ? (
          `Loading ${noun}...`
        ) : (
          <>
            Showing <span className="font-semibold text-slate-900">{shown}</span> of{" "}
            <span className="font-semibold text-slate-900">{total}</span> {noun}
          </>
        )}
      </p>
      {hasFilters && (
        <button
          onClick={onClear}
          className="text-sm font-semibold text-accent-600 transition-colors hover:text-accent-700"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon = "inbox", title, text, action }) {
  return (
    <div className="donor-font flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <Icon name={icon} className="h-8 w-8" />
      </span>
      <h3 className="donor-display mt-5 text-lg font-bold text-slate-900">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{text}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

/* ---------- Footer band ---------- */
export function FooterBand({ icon = "heart", title, text, to, label }) {
  return (
    <section className="group donor-font flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <div>
          <p className="donor-display font-bold">{title}</p>
          <p className="text-sm text-accent-50">{text}</p>
        </div>
      </div>
      <Link
        to={to}
        className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
      >
        {label}
      </Link>
    </section>
  );
}

/* ---------- Toggle switch (fixed) ---------- */
export function Toggle({ checked, onChange, label, description, icon }) {
  return (
    <div className="donor-font flex items-center justify-between gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-primary-50/60">
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${
              checked ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-400"
            }`}
          >
            <Icon name={icon} className="h-4 w-4" />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          {description && <p className="text-xs text-slate-500">{description}</p>}
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-100 ${
          checked ? "bg-primary-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* ---------- Form field ---------- */
export function Field({ label, hint, icon, error, rightSlot, className = "", ...props }) {
  const paddingLeft = icon ? "pl-11" : "pl-4";
  const paddingRight = rightSlot ? "pr-11" : "pr-4";

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <label className="donor-font text-sm font-semibold text-slate-700">{label}</label>
        {hint && <span className="donor-font text-xs text-slate-400">{hint}</span>}
      </div>

      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
        )}
        <input
          {...props}
          className={`donor-font h-12 w-full rounded-xl border bg-white text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-primary-200 focus:ring-4 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 disabled:hover:border-slate-200 ${paddingLeft} ${paddingRight} ${
            error ? "border-accent-400 focus:border-accent-500" : "border-slate-200 focus:border-primary-400"
          }`}
        />
        {rightSlot && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</div>}
      </div>

      {error && <p className="donor-font mt-1.5 text-xs font-medium text-accent-600">{error}</p>}
    </div>
  );
}

/* ---------- Need card ---------- */
export function NeedCard({ need, index = 0, sending = false, offered = false, onHelp, compact = false }) {
  const urgent = isUrgent(need);
  const progress = getProgress(need);
  const image = need.image || need.imageUrl;
  const categoryIcon = CATEGORY_ICON[need.category] || "heart";
  const gradient = CATEGORY_GRADIENT[need.category] || "from-primary-400 via-primary-500 to-primary-700";

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={`donor-font portal-item group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10 ${
        compact ? "w-72 shrink-0 snap-start sm:w-80" : ""
      }`}
    >
      <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {image ? (
          <img
            src={image}
            alt={need.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/90 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
            <Icon name={categoryIcon} className="h-16 w-16 drop-shadow-md" />
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold shadow-md ${
            urgent ? "bg-accent-600 text-white" : "bg-white text-primary-800"
          }`}
        >
          {urgent ? "Urgent" : "Active"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-accent-600">
          <Icon name="mapPin" className="h-3.5 w-3.5" />
          <span>
            {need.category}
            {need.location ? ` · ${need.location}` : ""}
          </span>
        </div>

        <h3 className="donor-display mt-2 text-base font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {need.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{need.description}</p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Icon name="building" className="h-3.5 w-3.5" />
          <span className="font-semibold text-primary-800">{ngoName(need)}</span>
        </div>

        {progress && (
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-slate-500">
                {progress.done} of {progress.total} covered
              </span>
              <span className="font-bold text-accent-600">{progress.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-700"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-5">
          <button
            onClick={() => onHelp?.(need)}
            disabled={sending || offered}
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed ${
              offered
                ? "bg-primary-100 text-primary-800"
                : "bg-primary-600 text-white shadow-md shadow-primary-600/20 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 active:translate-y-0 disabled:opacity-60"
            }`}
          >
            {offered ? (
              <>
                <Icon name="check" className="h-4 w-4" />
                Offer sent
              </>
            ) : sending ? (
              "Sending..."
            ) : (
              <>
                I want to help
                <Icon
                  name="arrowRight"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
