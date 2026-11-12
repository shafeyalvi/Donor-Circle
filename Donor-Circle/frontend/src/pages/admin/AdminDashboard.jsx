import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar";
import { API_URL } from "../../config";

function AdminDashboard() {
  const token = localStorage.getItem("token");

  const [pendingRequests, setPendingRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [pendingRes, donorsRes, ngosRes, needsRes] = await Promise.all([
          fetch(`${API_URL}/api/admin/ngo-requests`, { headers }),
          fetch(`${API_URL}/api/admin/users`, { headers }),
          fetch(`${API_URL}/api/admin/ngos`, { headers }),
          fetch(`${API_URL}/api/needs/all-admin`, { headers }),
        ]);

        const pendingData = await pendingRes.json();
        const donorsData = await donorsRes.json();
        const ngosData = await ngosRes.json();
        const needsData = await needsRes.json();

        if (pendingRes.ok) setPendingRequests(pendingData);
        if (donorsRes.ok) setDonors(donorsData);
        if (ngosRes.ok) setNgos(ngosData);
        if (needsRes.ok) setNeeds(needsData);
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };

    fetchAll();
  }, []);

  const activeNeedsCount = needs.filter((n) => n.status === "Active").length;

  const recentActivity = [
    ...needs.map((n) => ({
      text:
        n.status === "Completed"
          ? `'${n.title}' need marked completed`
          : `'${n.ngo?.ngoName || n.ngo?.name}' posted a new need`,
      date: new Date(n.createdAt),
    })),
    ...ngos.map((n) => ({
      text: `'${n.ngoName || n.name}' was verified`,
      date: new Date(n.updatedAt || n.createdAt),
    })),
    ...donors.map((d) => ({
      text: `New donor '${d.name}' registered`,
      date: new Date(d.createdAt),
    })),
  ]
    .sort((a, b) => b.date - a.date)
    .slice(0, 5);

  return (
    <>
      <AdminNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-primary-900">
              Welcome, Admin 👋
            </h1>
            <p className="mt-2 text-slate-600">
              Overview of Donor Circle platform activity.
            </p>
          </div>

          <Link
            to="/admin/ngo-requests"
            className="rounded-xl bg-primary-600 px-5 py-3 font-bold text-white transition hover:bg-primary-700"
          >
            Review NGO Requests
          </Link>
        </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <Link
            to="/admin/users"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary-300 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Total Donors</p>
            <p className="mt-3 text-4xl font-black text-primary-900">
              {loading ? "..." : donors.length}
            </p>
            <p className="mt-3 text-xs font-semibold text-primary-600">View all donors →</p>
          </Link>

          <Link
            to="/admin/ngos"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary-300 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Verified NGOs</p>
            <p className="mt-3 text-4xl font-black text-primary-900">
              {loading ? "..." : ngos.length}
            </p>
            <p className="mt-3 text-xs font-semibold text-primary-600">View all NGOs →</p>
          </Link>

          <Link
            to="/admin/ngo-requests"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary-300 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Pending Requests</p>
            <p className="mt-3 text-4xl font-black text-accent-600">
              {loading ? "..." : pendingRequests.length}
            </p>
            <p className="mt-3 text-xs font-semibold text-primary-600">Review requests →</p>
          </Link>

          <Link
            to="/admin/needs"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary-300 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Active Needs</p>
            <p className="mt-3 text-4xl font-black text-primary-900">
              {loading ? "..." : activeNeedsCount}
            </p>
            <p className="mt-3 text-xs font-semibold text-primary-600">View all needs →</p>
          </Link>

        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-primary-900">Pending NGO Requests</h2>
              <Link to="/admin/ngo-requests" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {loading && <p className="text-sm text-slate-400">Loading...</p>}

              {!loading && pendingRequests.length === 0 && (
                <p className="text-sm text-slate-400">No pending requests.</p>
              )}

              {pendingRequests.slice(0, 3).map((req) => (
                <div
                  key={req._id}
                  className="flex items-center justify-between rounded-xl border border-primary-50 p-4"
                >
                  <div>
                    <p className="font-bold text-slate-900">{req.ngoName || req.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Submitted {new Date(req.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
                    Pending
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

              {recentActivity.map((activity, i) => (
                <div key={i} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent-400" />
                  <div>
                    <p className="text-sm text-slate-700">{activity.text}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {activity.date.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">

          <Link to="/admin/users" className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <p className="text-sm font-semibold text-slate-500">Manage</p>
            <p className="mt-1 text-lg font-bold text-primary-900">Users</p>
            <p className="mt-2 text-sm text-slate-500">View, block or unblock donor accounts</p>
          </Link>

          <Link to="/admin/ngos" className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <p className="text-sm font-semibold text-slate-500">Manage</p>
            <p className="mt-1 text-lg font-bold text-primary-900">NGOs</p>
            <p className="mt-2 text-sm text-slate-500">View verified NGOs and suspend if needed</p>
          </Link>

          <Link to="/admin/needs" className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <p className="text-sm font-semibold text-slate-500">Manage</p>
            <p className="mt-1 text-lg font-bold text-primary-900">Needs</p>
            <p className="mt-2 text-sm text-slate-500">Moderate and remove inappropriate needs</p>
          </Link>

        </div>

      </div>
    </>
  );
}

export default AdminDashboard;