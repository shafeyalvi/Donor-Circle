import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const API = `${API_URL}/api`;
const DEFAULT_MESSAGE = "I would like to help with this need.";
const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  clipboard:
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  handshake:
    '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  mapPin:
    '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  building:
    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  utensils:
    '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M18 15V2c-2.2 0-4 2.2-4 6.5V13h4v9"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  shirt:
    '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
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

/* ---------- Category styles ---------- */
const CATEGORY_ICON = {
  "Food & Ration": "utensils",
  Education: "book",
  Medical: "pulse",
  Clothing: "shirt",
  Shelter: "home",
  Water: "droplet",
};

const CATEGORY_STYLE = {
  "Food & Ration": "from-accent-400 via-accent-500 to-accent-600",
  Education: "from-primary-400 via-primary-500 to-primary-600",
  Medical: "from-primary-500 via-primary-600 to-primary-800",
  Clothing: "from-accent-300 via-accent-400 to-accent-500",
  Shelter: "from-primary-300 via-primary-400 to-primary-600",
  Water: "from-primary-400 via-primary-500 to-accent-500",
};

/* ---------- Helpers ---------- */
const isUrgent = (n) => n.urgent === true || n.priority === "urgent";
const ngoName = (n) => n.ngo?.ngoName || n.ngo?.name || "NGO";

const getProgress = (n) => {
  const total = Number(n.quantity) || 0;
  const done = Number(n.fulfilled ?? n.collected) || 0;
  if (!total) return null;
  return { done, total, pct: Math.min(100, Math.round((done / total) * 100)) };
};

const timeAgo = (date) => {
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

/* ---------- Components ---------- */
const STAT_TONES = {
  primary: {
    tileClass:
      "bg-primary-600 text-white group-hover:bg-primary-700 group-hover:shadow-lg group-hover:shadow-primary-600/40",
    tileStyle: undefined,
    bar: "from-primary-400 to-primary-600",
  },
  accent: {
    tileClass:
      "text-white group-hover:shadow-lg group-hover:shadow-accent-500/40 group-hover:brightness-95",
    tileStyle: ACCENT_BG,
    bar: "from-accent-400 to-accent-600",
  },
};

function StatCard({ icon, label, value, note, loading, tone = "primary" }) {
  const t = STAT_TONES[tone];
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl">
      <span
        className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${t.bar}`}
      />
      <div className="flex items-center gap-3">
        <span
          style={t.tileStyle}
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${t.tileClass}`}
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

function SectionHeader({ eyebrow, title, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function NeedCard({ need, sending, offered, onHelp, index }) {
  const urgent = isUrgent(need);
  const progress = getProgress(need);
  const image = need.image || need.imageUrl;
  const categoryIcon = CATEGORY_ICON[need.category] || "heart";
  const gradient =
    CATEGORY_STYLE[need.category] || "from-primary-400 via-primary-500 to-primary-700";

  return (
    <article
      style={{ animationDelay: `${index * 70}ms` }}
      className="portal-item group flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10 sm:w-80"
    >
      <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {image ? (
          <img
            src={image}
            alt={need.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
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

        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {need.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
          {need.description}
        </p>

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
            onClick={() => onHelp(need)}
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

/* ---------- Dashboard ---------- */
function DonorDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const donorName = user?.name || "Donor";

  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [toast, setToast] = useState(null);

  const carouselRef = useRef(null);
  const needsRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const [n, r, c] = await Promise.all([
        fetchList(`${API}/needs`, headers),
        fetchList(`${API}/responses/donor`, headers),
        fetchList(`${API}/notifications`, headers),
      ]);
      setNeeds(n);
      setResponses(r);
      setNotifications(c);
      setLoading(false);
    };

    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const ngoCount = useMemo(
    () =>
      new Set(
        needs.map((n) => n.ngo?._id || n.ngo?.ngoName || n.ngo?.name).filter(Boolean)
      ).size,
    [needs]
  );

  const offeredIds = useMemo(
    () => new Set(responses.map((r) => r.need?._id).filter(Boolean)),
    [responses]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const recentResponses = [...responses]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const recentNotifications = notifications.slice(0, 4);

  const showToast = (type, text) => setToast({ type, text });

  const sendHelp = async (need) => {
    const token = localStorage.getItem("token");
    setRespondingId(need._id);

    try {
      const res = await fetch(`${API}/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ needId: need._id, message: DEFAULT_MESSAGE }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Failed to respond");
        return;
      }

      setResponses((prev) => [
        {
          _id: data._id || `local-${Date.now()}`,
          status: "Pending",
          need,
          ngo: need.ngo,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast("success", "Your response has been sent to the NGO.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setRespondingId(null);
    }
  };

  const markRead = (id) =>
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );

  const scrollCarousel = (dir) =>
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  const stats = [
    { icon: "clipboard", label: "Open needs", value: needs.length, note: "Across the community", tone: "primary" },
    { icon: "shield", label: "Verified NGOs", value: ngoCount, note: "Ready to make an impact", tone: "accent" },
    { icon: "handshake", label: "Offers sent", value: responses.length, note: "Your giving activity", tone: "primary" },
    { icon: "bell", label: "Unread updates", value: unreadCount, note: "From your circle", tone: "accent" },
  ];

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-12">

          {/* Header banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-accent-200">Donor workspace</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Welcome back, {donorName}
                </h1>
                <p className="mt-2 text-base text-primary-100">
                  Your generosity is creating real change.
                </p>
              </div>

              <button
                onClick={() => needsRef.current?.scrollIntoView({ behavior: "smooth" })}
                style={ACCENT_BG}
                className="portal-btn rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                Explore needs
              </button>
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Needs carousel */}
          <section ref={needsRef}>
            <SectionHeader
              eyebrow="Live requests"
              title="Needs worth a closer look"
              action={
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Previous"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:-translate-x-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white"
                  >
                    <Icon name="chevronLeft" className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => scrollCarousel(1)}
                    aria-label="Next"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:translate-x-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white"
                  >
                    <Icon name="chevronRight" className="h-4 w-4" />
                  </button>
                  <Link
                    to="/donor/needs"
                    className="group ml-3 flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    View all
                    <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              }
            />

            {loading ? (
              <div className="flex gap-5 overflow-hidden">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-80 w-72 shrink-0 animate-pulse rounded-2xl bg-primary-100 sm:w-80" />
                ))}
              </div>
            ) : needs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
                No live needs right now. Check back soon.
              </div>
            ) : (
              <div
                ref={carouselRef}
                className="flex snap-x gap-5 overflow-x-auto px-1 pb-6 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {needs.map((need, index) => (
                  <NeedCard
                    key={need._id}
                    need={need}
                    index={index}
                    sending={respondingId === need._id}
                    offered={offeredIds.has(need._id)}
                    onHelp={sendHelp}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Activity + updates */}
          <section className="grid gap-6 lg:grid-cols-3">

            {/* Your activity */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <SectionHeader eyebrow="Your activity" title="Giving in motion" />

              <div className="space-y-3">
                {!loading && recentResponses.length === 0 && (
                  <p className="text-sm text-slate-500">
                    You haven't offered help yet. Pick a need above to start.
                  </p>
                )}

                {recentResponses.map((r) => (
                  <div
                    key={r._id}
                    className="group relative flex items-start justify-between gap-3 overflow-hidden rounded-xl border border-slate-100 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-200 hover:bg-accent-50/40 hover:shadow-md"
                  >
                    <span className="absolute inset-y-0 left-0 w-1 bg-accent-500 scale-y-50 opacity-0 transition-all duration-300 group-hover:scale-y-100 group-hover:opacity-100" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {r.need?.title || "Offer sent"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Icon name="clock" className="h-3 w-3" />
                        {timeAgo(r.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold ${
                        r.status === "Accepted"
                          ? "bg-primary-600 text-white"
                          : "bg-accent-100 text-accent-700"
                      }`}
                    >
                      {r.status || "Pending"}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to="/donor/ngos"
                className="group mt-6 flex items-center justify-between rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary-600/30"
              >
                Meet trusted organisations
                <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>

            {/* Latest updates */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <SectionHeader
                eyebrow="Stay connected"
                title="Latest updates"
                action={
                  <Link
                    to="/donor/notifications"
                    className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    All notifications
                    <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                }
              />

              <div className="divide-y divide-slate-100">
                {!loading && recentNotifications.length === 0 && (
                  <p className="py-6 text-sm text-slate-500">No updates yet.</p>
                )}

                {recentNotifications.map((n) => (
                  <div
                    key={n._id}
                    className={`flex items-center justify-between gap-4 rounded-lg px-3 py-4 transition-all duration-300 hover:bg-primary-50/60 hover:pl-4 ${
                      n.read ? "" : "bg-accent-50/30"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        style={n.read ? undefined : ACCENT_BG}
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 hover:scale-110 ${
                          n.read ? "bg-slate-100 text-slate-400" : "text-white"
                        }`}
                      >
                        <Icon name="bell" className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm ${n.read ? "text-slate-500" : "font-semibold text-slate-900"}`}>
                          {n.title || n.message}
                        </p>
                        {n.title && n.message && (
                          <p className="mt-0.5 text-sm text-slate-500">{n.message}</p>
                        )}
                        <p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
                      </div>
                    </div>

                    {n.read ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary-600">
                        <Icon name="check" className="h-3.5 w-3.5" />
                        Read
                      </span>
                    ) : (
                      <button
                        onClick={() => markRead(n._id)}
                        className="shrink-0 rounded-lg border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white hover:shadow-md"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer band */}
          <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold">Small acts, big impact.</p>
                <p className="text-sm text-accent-50">Your kindness can change someone's life.</p>
              </div>
            </div>
            <Link
              to="/donor/needs"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              Browse all needs
            </Link>
          </section>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`portal-item fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium text-white shadow-2xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          <Icon name={toast.type === "success" ? "check" : "alert"} className="h-5 w-5 shrink-0" />
          {toast.text}
        </div>
      )}
    </>
  );
}

export default DonorDashboard;
