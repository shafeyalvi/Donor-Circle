import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };
const STEPS = ["Pending", "Accepted", "Completed"];

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  building:
    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  clipboard:
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  handshake:
    '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  utensils:
    '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M18 15V2c-2.2 0-4 2.2-4 6.5V13h4v9"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  shirt:
    '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
};

const CATEGORY_ICON = {
  "Food & Ration": "utensils",
  Education: "book",
  Medical: "pulse",
  Clothing: "shirt",
  Shelter: "home",
  Water: "droplet",
};

function Icon({ name, className = "h-5 w-5" }) {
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

/* ---------- Helpers ---------- */
const statusIndex = (s) => {
  const i = STEPS.indexOf(s);
  return i === -1 ? 0 : i;
};

const statusBadge = (s) => {
  if (s === "Accepted") return "text-white";
  if (s === "Completed") return "bg-primary-600 text-white";
  return "bg-slate-100 text-slate-600";
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";

// Returns [] on any failure so one broken endpoint never blanks the page
const fetchList = async (url, headers) => {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

/* ---------- Stat card ---------- */
function StatCard({ icon, label, value, note, loading, accent = false }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl">
      <span
        className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${
          accent ? "from-accent-400 to-accent-600" : "from-primary-400 to-primary-600"
        }`}
      />
      <div className="flex items-center gap-3">
        <span
          style={accent ? ACCENT_BG : undefined}
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-white transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-lg ${
            accent ? "" : "bg-primary-600 group-hover:bg-primary-700"
          }`}
        >
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-primary-800">
        {loading ? "—" : value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

/* ---------- Progress stepper ---------- */
function Stepper({ status }) {
  const current = statusIndex(status);
  return (
    <div className="flex items-center">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-500 ${
                  done
                    ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/30"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {done && i < current ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={`mt-1.5 text-[11px] font-semibold ${done ? "text-primary-700" : "text-slate-400"}`}>
                {step}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span className="mx-2 mb-5 h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className={`block h-full origin-left bg-gradient-to-r from-primary-400 to-primary-600 transition-transform duration-700 ${
                    i < current ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Response card ---------- */
function ResponseCard({ res, index }) {
  const status = res.status || "Pending";
  const accepted = status === "Accepted";
  const categoryIcon = CATEGORY_ICON[res.need?.category] || "clipboard";
  const phone = res.ngo?.phone;
  const email = res.ngo?.email;

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="portal-item group relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl sm:flex-row sm:items-start"
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100 ${
          accepted ? "bg-accent-500" : "bg-primary-500"
        }`}
      />

      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
        <Icon name={categoryIcon} className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-accent-600">{res.need?.category || "Need"}</span>
          <span
            style={accepted ? ACCENT_BG : undefined}
            className={`rounded-md px-2.5 py-1 text-xs font-bold ${statusBadge(status)}`}
          >
            {status}
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {res.need?.title || "Untitled need"}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <Icon name="building" className="h-3.5 w-3.5" />
          <span className="font-semibold text-primary-800">{res.ngo?.ngoName || res.ngo?.name || "NGO"}</span>
        </p>

        <div className="mt-5">
          <Stepper status={status} />
        </div>

        {accepted && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-2 rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
              >
                <Icon name="phone" className="h-3.5 w-3.5" />
                Call NGO
              </a>
            ) : (
              <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400">
                <Icon name="phone" className="h-3.5 w-3.5" />
                No phone listed
              </span>
            )}

            {email ? (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 rounded-lg border border-primary-200 px-3.5 py-2 text-xs font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white hover:shadow-md"
              >
                <Icon name="mail" className="h-3.5 w-3.5" />
                Email NGO
              </a>
            ) : (
              <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400">
                <Icon name="mail" className="h-3.5 w-3.5" />
                No email listed
              </span>
            )}
          </div>
        )}

        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Icon name="clock" className="h-3 w-3" />
          {formatDate(res.createdAt)}
        </p>
      </div>
    </article>
  );
}

/* ---------- Page ---------- */
function Activity() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const data = await fetchList(`${API_URL}/api/responses/my-responses`, headers);
      setResponses(data);
      setLoading(false);
    };

    load();
  }, []);

  const counts = useMemo(() => {
    const c = { All: responses.length, Pending: 0, Accepted: 0, Completed: 0 };
    responses.forEach((r) => {
      const s = r.status || "Pending";
      if (c[s] !== undefined) c[s]++;
    });
    return c;
  }, [responses]);

  const visible = useMemo(() => {
    const list =
      filter === "All" ? responses : responses.filter((r) => (r.status || "Pending") === filter);
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [responses, filter]);

  const tabs = ["All", "Pending", "Accepted", "Completed"];

  const stats = [
    { icon: "handshake", label: "Total offers", value: counts.All, note: "All your responses", accent: false },
    { icon: "check", label: "Accepted", value: counts.Accepted, note: "NGO confirmed your offer", accent: true },
    { icon: "checkCircle", label: "Completed", value: counts.Completed, note: "Delivered and closed", accent: false },
  ];

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-10">

          {/* Header banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

            <div className="relative">
              <p className="text-sm font-semibold text-accent-200">Your giving</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My responses</h1>
              <p className="mt-2 max-w-xl text-base text-primary-100">
                Track the needs you responded to and see where each one stands.
              </p>
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Filter tabs */}
          <section className="flex flex-wrap items-center gap-2">
            {tabs.map((t) => {
              const active = filter === t;
              return (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    active
                      ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700"
                  }`}
                >
                  {t}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {counts[t]}
                  </span>
                </button>
              );
            })}
          </section>

          {/* List */}
          {loading ? (
            <div className="space-y-5">
              {[1, 2].map((i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Icon name="inbox" className="h-8 w-8" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {filter === "All" ? "No responses yet" : `No ${filter.toLowerCase()} responses`}
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                {filter === "All"
                  ? "Once you offer help on a need, it will show up here."
                  : "Try another status to see your other responses."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {filter !== "All" && (
                  <button
                    onClick={() => setFilter("All")}
                    className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    Show all
                  </button>
                )}
                <Link
                  to="/donor/needs"
                  style={ACCENT_BG}
                  className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
                >
                  Browse needs
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {visible.map((res, index) => (
                <ResponseCard key={res._id} res={res} index={index} />
              ))}
            </div>
          )}

          {/* Footer band */}
          <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold">Keep the momentum going.</p>
                <p className="text-sm text-accent-50">Find another need you can help with today.</p>
              </div>
            </div>
            <Link
              to="/donor/needs"
              className="flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              Browse needs
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}

export default Activity;
