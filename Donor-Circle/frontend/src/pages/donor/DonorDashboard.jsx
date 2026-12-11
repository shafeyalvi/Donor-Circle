import { useEffect, useMemo, useRef, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  DEFAULT_MESSAGE,
  API,
  FooterBand,
  Icon,
  NeedCard,
  PageHeader,
  SectionTitle,
  StatCard,
  Toast,
  fetchList,
  isRead,
  timeAgo,
  useToast,
} from "../../components/donor/DonorUI";

function DonorDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const donorName = user?.name || "Donor";

  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [toast, showToast] = useToast();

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

  const unreadCount = notifications.filter((n) => !isRead(n)).length;

  const recentResponses = [...responses]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const recentNotifications = notifications.slice(0, 4);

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
      prev.map((n) => (n._id === id ? { ...n, isRead: true, read: true } : n))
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
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-12">
          <PageHeader
            showBack
            backFallback="/"
            eyebrow="Donor workspace"
            title={`Welcome back, ${donorName}`}
            subtitle="Your generosity is creating real change."
            actions={
              <button
                onClick={() => needsRef.current?.scrollIntoView({ behavior: "smooth" })}
                style={ACCENT_BG}
                className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                Explore needs
              </button>
            }
          />

          {/* Stats */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Needs carousel */}
          <section ref={needsRef}>
            <SectionTitle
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
                  <a
                    href="/donor/needs"
                    className="group ml-3 flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    View all
                    <Icon
                      name="arrowRight"
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>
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
              <div className="donor-font rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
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
                    compact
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
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <SectionTitle eyebrow="Your activity" title="Giving in motion" />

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
                    <span className="absolute inset-y-0 left-0 w-1 scale-y-50 bg-accent-500 opacity-0 transition-all duration-300 group-hover:scale-y-100 group-hover:opacity-100" />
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
                        r.status === "Accepted" ? "bg-primary-600 text-white" : "bg-accent-100 text-accent-700"
                      }`}
                    >
                      {r.status || "Pending"}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="/donor/ngos"
                className="group mt-6 flex items-center justify-between rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary-600/30"
              >
                Meet trusted organisations
                <Icon
                  name="arrowRight"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            </div>

            {/* Latest updates */}
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <SectionTitle
                eyebrow="Stay connected"
                title="Latest updates"
                action={
                  <a
                    href="/donor/notifications"
                    className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    All notifications
                    <Icon
                      name="arrowRight"
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>
                }
              />

              <div className="divide-y divide-slate-100">
                {!loading && recentNotifications.length === 0 && (
                  <p className="py-6 text-sm text-slate-500">No updates yet.</p>
                )}

                {recentNotifications.map((n) => {
                  const read = isRead(n);
                  return (
                    <div
                      key={n._id}
                      className={`flex items-center justify-between gap-4 rounded-lg px-3 py-4 transition-all duration-300 hover:bg-primary-50/60 hover:pl-4 ${
                        read ? "" : "bg-accent-50/30"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          style={read ? undefined : ACCENT_BG}
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 hover:scale-110 ${
                            read ? "bg-slate-100 text-slate-400" : "text-white"
                          }`}
                        >
                          <Icon name="bell" className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className={`text-sm ${read ? "text-slate-500" : "font-semibold text-slate-900"}`}>
                            {n.title || n.message}
                          </p>
                          {n.title && n.message && (
                            <p className="mt-0.5 text-sm text-slate-500">{n.message}</p>
                          )}
                          <p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
                        </div>
                      </div>

                      {read ? (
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
                  );
                })}
              </div>
            </div>
          </section>

          <FooterBand
            title="Small acts, big impact."
            text="Your kindness can change someone's life."
            to="/donor/needs"
            label="Browse all needs"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default DonorDashboard;
