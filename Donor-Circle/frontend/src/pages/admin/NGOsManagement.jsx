import { useEffect, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import { API_URL } from "../../config";

function NGOsManagement() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  const fetchNGOs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/ngos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setNgos(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNGOs();
  }, []);

  const handleToggleSuspend = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/ngos/${id}/toggle-suspend`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) fetchNGOs();
    } catch (err) {
      alert("Failed to update NGO");
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-bgsoft p-8 pt-28">
        <h1 className="text-3xl font-black text-primary-900">NGOs Management</h1>
        <p className="mt-2 text-slate-600">View and manage all verified NGOs on the platform.</p>

        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-primary-50 text-primary-700">
              <tr>
                <th className="px-6 py-3 font-semibold">NGO Name</th>
                <th className="px-6 py-3 font-semibold">Email</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="4">Loading...</td></tr>
              )}
              {!loading && ngos.length === 0 && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="4">No verified NGOs found.</td></tr>
              )}
              {ngos.map((ngo) => (
                <tr key={ngo._id} className="border-t border-slate-100">
                  <td className="px-6 py-4 font-semibold text-slate-900">{ngo.ngoName || ngo.name}</td>
                  <td className="px-6 py-4 text-slate-600">{ngo.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        !ngo.isBlocked
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {ngo.isBlocked ? "Suspended" : "✓ Verified"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleSuspend(ngo._id)}
                      className="text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                      {ngo.isBlocked ? "Unsuspend" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default NGOsManagement;