import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";

function NGODashboard() {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [needsRes, responsesRes] = await Promise.all([
          fetch("http://localhost:5000/api/needs/my-needs", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/responses/ngo", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const needsData = await needsRes.json();
        const responsesData = await responsesRes.json();

        if (needsRes.ok) setNeeds(needsData);
        if (responsesRes.ok) setResponses(responsesData);
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const activeCount = needs.filter((n) => n.status === "Active").length;
  const completedCount = needs.filter((n) => n.status === "Completed").length;
  const totalResponses = responses.length;

  const recentNeeds = [...needs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3)
    .map((need) => ({
      ...need,
      responseCount: responses.filter((r) => r.need?._id === need._id).length,
    }));

  const recentActivity = [...responses]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map((r) => ({
      id: r._id,
      text:
        r.status === "Accepted"
          ? `You accepted ${r.donor?.name}'s response for "${r.need?.title}"`
          : `${r.donor?.name} responded to "${r.need?.title}"`,
      time: new Date(r.createdAt).toLocaleString(),
    }));

  const stats = [
    { label: "Active needs", value: activeCount, icon: "📢" },
    { label: "Total responses", value: totalResponses, icon: "🤝" },
    { label: "Completed needs", value: completedCount, icon: "✅" },
  ];

  return (
    <>
      <NGONavbar />

      <div className="portal-page min-h-screen bg-primary-50 px-4 pb-12 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* Hero */}
          <section className="mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 px-7 py-9 text-white shadow-lg sm:px-10 sm:py-11">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold tracking-wide">
                  <span className="h-2 w-2 rounded-full bg-accent-300" />
                  NGO PARTNER
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Welcome, {storedUser?.ngoName || storedUser?.name} 👋
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-7 text-primary-100 sm:text-base">
                  Here's an overview of your needs and the donors who want to help.
                </p>
              </div>

              <Link
                to="/ngo/add-need"
                className="portal-btn rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-accent-600"
              >
                + Post new need
              </Link>
            </div>
          </section>

          {/* Stats */}
          <div className="mb-8 grid gap-5 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="portal-card flex items-center gap-4 rounded-2xl border border-primary-100 bg-white p-6 shadow-sm"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-2xl">
                  {stat.icon}
                </span>
                <div>
                  <p className="text-sm font-semibold text-primary-700/70">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-3xl font-black text-primary-900">
                    {loading ? "..." : stat.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Recent needs + activity */}
          <div className="grid gap-6 lg:grid-cols-3">

            {/* Recent needs */}
            <div className="portal-card rounded-2xl border border-primary-100 bg-white p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                    Your needs
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-primary-900">
                    Recent needs
                  </h2>
                </div>
                <Link
                  to="/ngo/my-needs"
                  className="text-sm font-semibold text-primary-600 hover:text-primary-800"
                >
                  View all →
                </Link>
              </div>

              <div className="mt-5 space-y-3">
                {loading && <p className="text-sm text-slate-500">Loading...</p>}

                {!loading && recentNeeds.length === 0 && (
                  <div className="rounded-xl border border-dashed border-primary-200 px-4 py-8 text-center">
                    <p className="text-sm text-slate-500">
                      You haven't posted any needs yet.
                    </p>
                    <Link
                      to="/ngo/add-need"
                      className="mt-3 inline-block text-sm font-bold text-accent-600 hover:text-accent-700"
                    >
                      Post your first need
                    </Link>
                  </div>
                )}

                {recentNeeds.map((need, index) => (
                  <div
                    key={need._id}
                    style={{ animationDelay: `${index * 70}ms` }}
                    className="portal-item portal-card flex items-center justify-between gap-4 rounded-xl border border-primary-100 p-4 hover:border-primary-300"
                  >
                    <div>
                      <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-800">
                        {need.category}
                      </span>
                      <p className="mt-2 font-bold text-primary-900">{need.title}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {need.responseCount} donor {need.responseCount === 1 ? "response" : "responses"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                        need.status === "Active"
                          ? "bg-primary-100 text-primary-700"
                          : "bg-accent-100 text-accent-700"
                      }`}
                    >
                      {need.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent activity */}
            <div className="portal-card rounded-2xl border border-primary-100 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                Updates
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-primary-900">
                Recent activity
              </h2>

              <div className="mt-5 space-y-5">
                {loading && <p className="text-sm text-slate-500">Loading...</p>}

                {!loading && recentActivity.length === 0 && (
                  <p className="text-sm text-slate-500">No recent activity.</p>
                )}

                {recentActivity.map((activity, index) => (
                  <div
                    key={activity.id}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="portal-item flex gap-3"
                  >
                    <span className="portal-dot mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-accent-400" />
                    <div>
                      <p className="text-sm text-slate-700">{activity.text}</p>
                      <p className="mt-1 text-xs text-slate-400">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default NGODashboard;
