import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  checkAll: '<polyline points="18 6 7 17 2 12"/><polyline points="22 6 13 17 11 15"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  handshake:
    '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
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
const isRead = (n) => n.isRead === true || n.read === true;

// Pick an icon from the message text so each notification feels distinct
const kindOf = (message = "") => {
  const m = message.toLowerCase();
  if (m.includes("accept")) return { icon: "check", tone: "primary" };
  if (m.includes("urgent")) return { icon: "alert", tone: "accent" };
  if (m.includes("complet") || m.includes("fund")) return { icon: "checkCircle", tone: "primary" };
  if (m.includes("respon") || m.includes("offer")) return { icon: "handshake", tone: "accent" };
  return { icon: "bell", tone: "primary" };
};

const dayLabel = (date) => {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
};

const timeOf = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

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
function StatCard({ icon, label, value, note, loading, tone = "primary" }) {
  const isAccent = tone === "accent";
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl">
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
      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-primary-800">
        {loading ? "—" : value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

/* ---------- Notification row ---------- */
function NotificationRow({ note, index, onRead }) {
  const read = isRead(note);
  const { icon, tone } = kindOf(note.message);

  return (
    <div
      style={{ animationDelay: `${index * 50}ms` }}
      className={`portal-item group relative flex items-start gap-4 overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
        read
          ? "border-slate-200 bg-white hover:border-primary-200"
          : "border-accent-200 bg-accent-50/40 hover:border-accent-300"
      }`}
    >
      {!read && (
        <span
          style={ACCENT_BG}
          className="absolute inset-y-0 left-0 w-1 origin-top scale-y-100 transition-transform duration-300 group-hover:scale-y-110"
        />
      )}

      <span
        style={!read && tone === "accent" ? ACCENT_BG : undefined}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${
          read
            ? "bg-slate-100 text-slate-400"
            : tone === "accent"
            ? "text-white shadow-md"
            : "bg-primary-600 text-white shadow-md"
        }`}
      >
        <Icon name={icon} className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {!read && (
            <span className="rounded-md bg-accent-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent-700">
              New
            </span>
          )}
          <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
            <Icon name="clock" className="h-3 w-3" />
            {timeOf(note.createdAt)}
          </span>
        </div>

        <p
          className={`mt-1.5 text-sm leading-6 ${
            read ? "text-slate-500" : "font-semibold text-slate-900"
          }`}
        >
          {note.message}
        </p>
      </div>

      {read ? (
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary-600">
          <Icon name="check" className="h-3.5 w-3.5" />
          Read
        </span>
      ) : (
        <button
          onClick={() => onRead(note._id)}
          className="shrink-0 rounded-lg border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white hover:shadow-md"
        >
          Mark as read
        </button>
      )}
    </div>
  );
}

/* ---------- Page ---------- */
function Notifications() {
  const API = `${API_URL}/api`;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All"); // All | Unread | Read

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const data = await fetchList(`${API}/notifications`, headers);
      setNotifications(data);
      setLoading(false);
    };

    load();
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !isRead(n)).length,
    [notifications]
  );

  const todayCount = useMemo(
    () =>
      notifications.filter((n) => dayLabel(n.createdAt) === "Today").length,
    [notifications]
  );

  const visible = useMemo(() => {
    const list =
      filter === "Unread"
        ? notifications.filter((n) => !isRead(n))
        : filter === "Read"
        ? notifications.filter((n) => isRead(n))
        : notifications;

    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notifications, filter]);

  // Group by day: Today, Yesterday, then each date
  const groups = useMemo(() => {
    const map = new Map();
    visible.forEach((n) => {
      const label = dayLabel(n.createdAt);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(n);
    });
    return [...map.entries()];
  }, [visible]);

  // Local update only, since no mark-read endpoint is known yet
  const markRead = (id) =>
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true, read: true } : n))
    );

  const markAllRead = () =>
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true, read: true }))
    );

  const tabs = [
    { key: "All", count: notifications.length },
    { key: "Unread", count: unreadCount },
    { key: "Read", count: notifications.length - unreadCount },
  ];

  const stats = [
    { icon: "bell", label: "Total", value: notifications.length, note: "All updates", tone: "primary" },
    { icon: "alert", label: "Unread", value: unreadCount, note: "Need your attention", tone: "accent" },
    { icon: "clock", label: "Today", value: todayCount, note: "Received today", tone: "primary" },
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

            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-accent-200">Stay updated</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Notifications
                </h1>
                <p className="mt-2 max-w-xl text-base text-primary-100">
                  Updates on your donations and the needs you responded to.
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  style={ACCENT_BG}
                  className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
                >
                  <Icon name="checkAll" className="h-4 w-4" />
                  Mark all as read
                </button>
              )}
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
              const active = filter === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setFilter(t.key)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    active
                      ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700"
                  }`}
                >
                  {t.key}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </section>

          {/* List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Icon name="inbox" className="h-8 w-8" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {filter === "All" ? "No notifications yet" : `No ${filter.toLowerCase()} notifications`}
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Updates from NGOs and your donations will appear here.
              </p>
              {filter !== "All" && (
                <button
                  onClick={() => setFilter("All")}
                  className="portal-btn mt-6 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
                >
                  Show all
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {groups.map(([label, items]) => (
                <section key={label}>
                  <div className="mb-4 flex items-center gap-3">
                    <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                      {label}
                    </h2>
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs font-semibold text-slate-400">{items.length}</span>
                  </div>

                  <div className="space-y-3">
                    {items.map((note, index) => (
                      <NotificationRow key={note._id} note={note} index={index} onRead={markRead} />
                    ))}
                  </div>
                </section>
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
                <p className="font-bold">Want to see more needs?</p>
                <p className="text-sm text-accent-50">Respond to a request and your updates will show up here.</p>
              </div>
            </div>
            <Link
              to="/donor/needs"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              Browse needs
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}

export default Notifications;
