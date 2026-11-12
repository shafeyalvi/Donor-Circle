import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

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
          fetch(`${API_URL}/api/needs/my-needs`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/responses/ngo`, {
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

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-primary-900">
              Welcome, {storedUser?.ngoName || storedUser?.name} 👋
            </h1>
            <p className="mt-2 text-slate-500">
              Here's an overview of your activity on Donor Circle.
            </p>
          </div>

          <Link
            to="/ngo/add-need"
            className="rounded-xl bg-primary-600 px-5 py-3 font-bold text-white transition hover:bg-primary-700"
          >
            + Post New Need
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Active Needs</p>
            <p className="mt-2 text-3xl font-black text-primary-900">
              {loading ? "..." : activeCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Total Responses</p>
            <p className="mt-2 text-3xl font-black text-primary-900">
              {loading ? "..." : totalResponses}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Completed Needs</p>
            <p className="mt-2 text-3xl font-black text-primary-900">
              {loading ? "..." : completedCount}
            </p>
          </div>

        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-primary-900">Recent Needs</h2>
              <Link to="/ngo/my-needs" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {loading && <p className="text-sm text-slate-400">Loading...</p>}

              {!loading && recentNeeds.length === 0 && (
                <p className="text-sm text-slate-400">You haven't posted any needs yet.</p>
              )}

              {recentNeeds.map((need) => (
                <div
                  key={need._id}
                  className="flex items-center justify-between rounded-xl border border-primary-50 p-4"
                >
                  <div>
                    <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
                      {need.category}
                    </span>
                    <p className="mt-2 font-bold text-slate-900">{need.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{need.responseCount} donor responses</p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      need.status === "Active"
                        ? "bg-green-50 text-green-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {need.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-primary-900">Recent Activity</h2>

            <div className="mt-4 space-y-4">
              {loading && <p className="text-sm text-slate-400">Loading...</p>}

              {!loading && recentActivity.length === 0 && (
                <p className="text-sm text-slate-400">No recent activity.</p>
              )}

              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent-400" />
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
    </>
  );
}

export default NGODashboard;