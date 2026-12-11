import { useEffect, useMemo, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  API,
  EmptyState,
  FilterTabs,
  FooterBand,
  Icon,
  PageHeader,
  StatCard,
  fetchList,
  isRead,
} from "../../components/donor/DonorUI";

const FILTERS = ["All", "Unread", "Read"];

// Pick an icon from the message text so each notification feels distinct
const kindOf = (message = "") => {
  const m = message.toLowerCase();
  if (m.includes("accept")) return { icon: "check", accent: false };
  if (m.includes("urgent")) return { icon: "alert", accent: true };
  if (m.includes("complet") || m.includes("fund")) return { icon: "checkCircle", accent: false };
  if (m.includes("respon") || m.includes("offer")) return { icon: "handshake", accent: true };
  return { icon: "bell", accent: false };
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

const timeOf = (date) => new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/* ---------- Notification row ---------- */
function NotificationRow({ note, index, onRead }) {
  const read = isRead(note);
  const { icon, accent } = kindOf(note.message);

  return (
    <div
      style={{ animationDelay: `${index * 50}ms` }}
      className={`donor-font portal-item group relative flex items-start gap-4 overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
        read ? "border-slate-200 bg-white hover:border-primary-200" : "border-accent-200 bg-accent-50/40 hover:border-accent-300"
      }`}
    >
      {!read && (
        <span
          style={ACCENT_BG}
          className="absolute inset-y-0 left-0 w-1 transition-transform duration-300 group-hover:scale-y-110"
        />
      )}

      <span
        style={!read && accent ? ACCENT_BG : undefined}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${
          read ? "bg-slate-100 text-slate-400" : accent ? "text-white shadow-md" : "bg-primary-600 text-white shadow-md"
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

        <p className={`mt-1.5 text-sm leading-6 ${read ? "text-slate-500" : "font-semibold text-slate-900"}`}>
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
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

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

  const unreadCount = useMemo(() => notifications.filter((n) => !isRead(n)).length, [notifications]);

  const todayCount = useMemo(
    () => notifications.filter((n) => dayLabel(n.createdAt) === "Today").length,
    [notifications]
  );

  const counts = {
    All: notifications.length,
    Unread: unreadCount,
    Read: notifications.length - unreadCount,
  };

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
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true, read: true } : n)));

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));

  const stats = [
    { icon: "bell", label: "Total", value: notifications.length, note: "All updates", tone: "primary" },
    { icon: "alert", label: "Unread", value: unreadCount, note: "Need your attention", tone: "accent" },
    { icon: "clock", label: "Today", value: todayCount, note: "Received today", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-10">
          <PageHeader
            eyebrow="Stay updated"
            title="Notifications"
            subtitle="Updates on your donations and the needs you responded to."
            actions={
              unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  style={ACCENT_BG}
                  className="donor-font flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
                >
                  <Icon name="checkAll" className="h-4 w-4" />
                  Mark all as read
                </button>
              )
            }
          />

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Filters */}
          <section>
            <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          </section>

          {/* List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              title={filter === "All" ? "No notifications yet" : `No ${filter.toLowerCase()} notifications`}
              text="Updates from NGOs and your donations will appear here."
              action={
                filter !== "All" && (
                  <button
                    onClick={() => setFilter("All")}
                    className="donor-font rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
                  >
                    Show all
                  </button>
                )
              }
            />
          ) : (
            <div className="space-y-8">
              {groups.map(([label, items]) => (
                <section key={label}>
                  <div className="mb-4 flex items-center gap-3">
                    <h2 className="donor-display text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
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

          <FooterBand
            title="Want to see more needs?"
            text="Respond to a request and your updates will show up here."
            to="/donor/needs"
            label="Browse needs"
          />
        </div>
      </div>
    </div>
  );
}

export default Notifications;
