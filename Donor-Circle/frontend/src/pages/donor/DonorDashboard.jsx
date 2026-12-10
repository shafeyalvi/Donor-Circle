import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";

const API = "http://localhost:5000/api";
const DEFAULT_MESSAGE = "I would like to help with this need.";

const CATEGORY_ICON = {
  "Food & Ration": "🍲",
  Education: "📚",
  Medical: "🩺",
  Clothing: "🧥",
  Shelter: "🏠",
  Water: "💧",
};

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

/* ---------- Stat card ---------- */
function StatCard({ icon, label, value, sub, loading }) {
  return (
    <div className="portal-card group rounded-2xl border border-primary-100 bg-white p-5 shadow-sm hover:border-primary-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-primary-700/80">{label}</p>
          <p className="mt-2 text-3xl font-black text-primary-900">
            {loading ? "—" : value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{sub}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </span>
      </div>
    </div>
  );
}

/* ---------- Need card ---------- */
function NeedCard({ need, sending, offered, onHelp, index }) {
  const urgent = isUrgent(need);
  const progress = getProgress(need);
  const image = need.image || need.imageUrl;

  return (
    <article
      style={{ animationDelay: `${index * 80}ms` }}
      className="portal-item group flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-80"
    >
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-primary-100 via-primary-50 to-accent-50">
        {image ? (
          <img
            src={image}
            alt={need.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl transition-transform duration-500 group-hover:scale-110">
            {CATEGORY_ICON[need.category] || "💚"}
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
            urgent ? "bg-accent-500 text-white" : "bg-white text-primary-700"
          }`}
        >
          {urgent ? "Urgent" : "Active"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-accent-600">
          {need.category}
          {need.location ? ` · ${need.location}` : ""}
        </p>

        <h3 className="mt-1 text-lg font-bold leading-snug text-primary-900">
          {need.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {need.description}
        </p>

        <p className="mt-3 text-xs text-slate-500">
          by <span className="font-semibold text-primary-800">{ngoName(need)}</span>
        </p>

        {progress && (
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-primary-800">
              <span>
                {progress.done} / {progress.total}
              </span>
              <span>{progress.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-700"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={() => onHelp(need)}
          disabled={sending || offered}
          className={`portal-btn mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-sm disabled:cursor-not-allowed ${
            offered
              ? "bg-primary-50 text-primary-700"
              : "bg-primary-600 text-white hover:bg-primary-700 hover:shadow-md disabled:opacity-60"
          }`}
        >
          {offered ? "Offer sent ✓" : sending ? "Sending..." : "I Want to Help"}
          {!offered && !sending && (
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          )}
        </button>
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

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const urgentNeeds = useMemo(() => needs.filter(isUrgent), [needs]);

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
      showToast("success", "Your response has been sent to the NGO!");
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
    {
      icon: "📋",
      label: "Open needs",
      value: needs.length,
      sub: "Across the community",
    },
    {
      icon: "🏛️",
      label: "Verified NGOs",
      value: ngoCount,
      sub: "Ready to make an impact",
    },
    {
      icon: "🤝",
      label: "Offers sent",
      value: responses.length,
      sub: "Your giving activity",
    },
    {
      icon: "🔔",
      label: "Unread updates",
      value: unreadCount,
      sub: "Updates from your circle",
    },
  ];

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-primary-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">

          {/* Hero */}
          <section className="rounded-3xl border border-primary-100 bg-gradient-to-br from-white via-primary-50 to-accent-50 p-7 shadow-sm sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                  Donor workspace
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-900 sm:text-4xl">
                  Welcome back, {donorName}
                </h1>
                <p className="mt-2 text-base text-primary-700/80">
                  Your generosity is creating real change.
                </p>
              </div>

              <button
                onClick={() => needsRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="portal-btn rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-primary-700 hover:shadow-lg"
              >
                Explore needs
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((s) => (
                <StatCard key={s.label} {...s} loading={loading} />
              ))}
            </div>
          </section>

          {/* Needs worth a closer look */}
          <section ref={needsRef}>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                  Live requests
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-primary-900">
                  Needs worth a closer look
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Previous"
                  className="portal-chip flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                >
                  ‹
                </button>
                <button
                  onClick={() => scrollCarousel(1)}
                  aria-label="Next"
                  className="portal-chip flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                >
                  ›
                </button>
                <Link
                  to="/donor/needs"
                  className="ml-2 text-sm font-bold text-primary-600 hover:text-primary-800"
                >
                  All needs →
                </Link>
              </div>
            </div>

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
                className="flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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

            {/* Giving in motion */}
            <div className="portal-card rounded-2xl border border-primary-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                    Your activity
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-primary-900">
                    Giving in motion
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {!loading && recentResponses.length === 0 && (
                  <p className="text-sm text-slate-500">
                    You haven't offered help yet. Pick a need above to start.
                  </p>
                )}

                {recentResponses.map((r, index) => (
                  <div
                    key={r._id}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="portal-item portal-card flex items-start justify-between gap-3 rounded-xl border border-primary-100 p-4 hover:border-primary-300"
                  >
                    <div>
                      <p className="font-bold text-primary-900">
                        {r.quantity ? `${r.quantity} offered` : "Offer sent"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        For {r.need?.title || "a need"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{timeAgo(r.createdAt)}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-accent-100 px-3 py-1 text-xs font-bold text-accent-700">
                      {r.status || "Pending"}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to="/donor/ngos"
                className="portal-card mt-6 block rounded-xl bg-primary-50 p-4 hover:bg-primary-100"
              >
                <p className="text-sm font-bold text-primary-900">Meet trusted organisations</p>
                <p className="mt-1 text-xs text-primary-700/80">Find NGOs working near you →</p>
              </Link>
            </div>

            {/* Latest updates */}
            <div className="portal-card rounded-2xl border border-primary-100 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                    Stay connected
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-primary-900">
                    Latest updates
                  </h2>
                </div>
                <Link
                  to="/donor/notifications"
                  className="text-sm font-bold text-primary-600 hover:text-primary-800"
                >
                  All notifications →
                </Link>
              </div>

              <div className="mt-5 divide-y divide-primary-100">
                {!loading && recentNotifications.length === 0 && (
                  <p className="py-6 text-sm text-slate-500">No updates yet.</p>
                )}

                {recentNotifications.map((n, index) => (
                  <div
                    key={n._id}
                    style={{ animationDelay: `${index * 70}ms` }}
                    className="portal-item flex items-start justify-between gap-4 py-4"
                  >
                    <div className="flex gap-3">
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          n.read ? "bg-primary-100" : "portal-dot bg-accent-500"
                        }`}
                      />
                      <div>
                        <p className={`text-sm ${n.read ? "text-slate-600" : "font-bold text-primary-900"}`}>
                          {n.title || n.message}
                        </p>
                        {n.title && n.message && (
                          <p className="mt-1 text-sm text-slate-500">{n.message}</p>
                        )}
                        <p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
                      </div>
                    </div>

                    {n.read ? (
                      <span className="shrink-0 text-xs font-semibold text-slate-400">Read</span>
                    ) : (
                      <button
                        onClick={() => markRead(n._id)}
                        className="portal-chip shrink-0 rounded-lg border border-primary-200 px-3 py-1.5 text-xs font-bold text-primary-700 hover:bg-primary-50"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer message */}
          <div className="rounded-2xl bg-primary-100 px-6 py-7 text-center">
            <p className="text-lg font-bold text-primary-800">Small acts, big impact. 💚</p>
            <p className="mt-2 text-sm text-primary-700">
              Your kindness can change someone's life.
            </p>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`portal-item fixed bottom-6 right-6 z-[70] max-w-sm rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          {toast.text}
        </div>
      )}
    </>
  );
}

export default DonorDashboard;
