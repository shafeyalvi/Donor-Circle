import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar";
import {
  ACCENT_BG,
  API,
  FooterBand,
  Icon,
  PageHeader,
  SectionTitle,
  StatCard,
  fetchList,
  timeAgo,
} from "../../components/donor/DonorUI";
import { Avatar, StatusBadge, authHeaders } from "../../components/admin/AdminUI";

const MANAGE_CARDS = [
  { to: "/admin/users", icon: "users", title: "Users", text: "View, block or unblock donor accounts." },
  { to: "/admin/ngos", icon: "shield", title: "NGOs", text: "Review verified NGOs and suspend them when needed." },
  { to: "/admin/needs", icon: "clipboard", title: "Needs", text: "Moderate needs and remove anything inappropriate." },
];

function AdminDashboard() {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const headers = authHeaders();
      const [pending, donorList, ngoList, needList] = await Promise.all([
        fetchList(`${API}/admin/ngo-requests`, headers),
        fetchList(`${API}/admin/users`, headers),
        fetchList(`${API}/admin/ngos`, headers),
        fetchList(`${API}/needs/all-admin`, headers),
      ]);
      setPendingRequests(pending);
      setDonors(donorList);
      setNgos(ngoList);
      setNeeds(needList);
      setLoading(false);
    };

    load();
  }, []);

  const activeNeedsCount = needs.filter((n) => n.status === "Active").length;

  const recentActivity = useMemo(() => {
    const items = [
      ...needs.map((n) => ({
        id: `need-${n._id}`,
        text:
          n.status === "Completed"
            ? `"${n.title}" was marked completed`
            : `${n.ngo?.ngoName || n.ngo?.name || "An NGO"} posted "${n.title}"`,
        date: n.createdAt,
      })),
      ...ngos.map((n) => ({
        id: `ngo-${n._id}`,
        text: `${n.ngoName || n.name} was verified`,
        date: n.updatedAt || n.createdAt,
      })),
      ...donors.map((d) => ({
        id: `donor-${d._id}`,
        text: `New donor ${d.name} registered`,
        date: d.createdAt,
      })),
    ];

    return items
      .filter((i) => i.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);
  }, [needs, ngos, donors]);

  const stats = [
    { to: "/admin/users", icon: "users", label: "Total donors", value: donors.length, note: "Registered accounts", tone: "primary" },
    { to: "/admin/ngos", icon: "shield", label: "Verified NGOs", value: ngos.length, note: "Approved organisations", tone: "accent" },
    { to: "/admin/ngo-requests", icon: "clock", label: "Pending requests", value: pendingRequests.length, note: "Waiting for review", tone: "accent" },
    { to: "/admin/needs", icon: "clipboard", label: "Active needs", value: activeNeedsCount, note: "Open to donors", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <AdminNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-12">
          <PageHeader
            showBack={false}
            eyebrow="Admin console"
            title="Welcome, Admin"
            subtitle="Overview of Donor Circle platform activity."
            actions={
              <Link
                to="/admin/ngo-requests"
                style={ACCENT_BG}
                className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                Review NGO requests
              </Link>
            }
          />

          {/* Stats */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <Link key={s.label} to={s.to} className="block">
                <StatCard
                  icon={s.icon}
                  label={s.label}
                  value={s.value}
                  note={s.note}
                  tone={s.tone}
                  loading={loading}
                />
              </Link>
            ))}
          </section>

          {/* Pending requests + activity */}
          <section className="grid gap-6 lg:grid-cols-3">
            {/* Pending requests */}
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <SectionTitle
                eyebrow="Verification"
                title="Pending NGO requests"
                action={
                  <Link
                    to="/admin/ngo-requests"
                    className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    View all
                    <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                }
              />

              <div className="space-y-3">
                {loading &&
                  [1, 2, 3].map((i) => (
                    <div key={i} className="h-16 animate-pulse rounded-xl bg-primary-50" />
                  ))}

                {!loading && pendingRequests.length === 0 && (
                  <p className="rounded-xl border border-dashed border-primary-200 px-4 py-10 text-center text-sm text-slate-500">
                    No pending requests right now.
                  </p>
                )}

                {!loading &&
                  pendingRequests.slice(0, 3).map((req, index) => {
                    const name = req.ngoName || req.name || "NGO";
                    return (
                      <div
                        key={req._id}
                        style={{ animationDelay: `${index * 70}ms` }}
                        className="portal-item group flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={name} />
                          <div className="min-w-0">
                            <p className="donor-display truncate font-bold text-slate-900">{name}</p>
                            <p className="mt-0.5 text-xs text-slate-500">Submitted {timeAgo(req.createdAt)}</p>
                          </div>
                        </div>
                        <StatusBadge tone="neutral" icon="clock">
                          Pending
                        </StatusBadge>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Recent activity */}
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <SectionTitle eyebrow="Updates" title="Recent activity" />

              <div className="space-y-3">
                {loading &&
                  [1, 2, 3].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-lg bg-primary-50" />
                  ))}

                {!loading && recentActivity.length === 0 && (
                  <p className="text-sm text-slate-500">No recent activity.</p>
                )}

                {!loading &&
                  recentActivity.map((a, index) => (
                    <div
                      key={a.id}
                      style={{ animationDelay: `${index * 60}ms` }}
                      className="portal-item group flex gap-3 rounded-lg p-3 transition-all duration-300 hover:bg-accent-50/50 hover:pl-4"
                    >
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-500 transition-transform duration-300 group-hover:scale-150" />
                      <div className="min-w-0">
                        <p className="text-sm text-slate-700">{a.text}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <Icon name="clock" className="h-3 w-3" />
                          {timeAgo(a.date)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>

          {/* Manage cards */}
          <section className="grid gap-5 sm:grid-cols-3">
            {MANAGE_CARDS.map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="donor-font group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
                  <Icon name={card.icon} className="h-5 w-5" />
                </span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-accent-600">Manage</p>
                <p className="donor-display mt-1 text-lg font-bold text-slate-900">{card.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">{card.text}</p>
                <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary-700">
                  Open
                  <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </p>
              </Link>
            ))}
          </section>

          <FooterBand
            icon="heart"
            title="Keep the platform trusted."
            text="Review requests quickly so verified NGOs can start posting."
            to="/admin/ngo-requests"
            label="Review requests"
          />
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
