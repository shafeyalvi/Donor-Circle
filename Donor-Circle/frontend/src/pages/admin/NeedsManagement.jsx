import { useEffect, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import { API_URL } from "../../config";

function NeedsManagement() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  const fetchAllNeeds = async () => {
    try {
      const response = await fetch(`${API_URL}/api/needs/all-admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setNeeds(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAllNeeds();
  }, []);

  const handleRemove = async (id) => {
    if (!window.confirm("Are you sure you want to remove this need?")) return;
    try {
      const response = await fetch(`${API_URL}/api/needs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setNeeds(needs.filter((n) => n._id !== id));
      }
    } catch (err) {
      alert("Failed to remove need");
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-bgsoft p-8 pt-28">
        <h1 className="text-3xl font-black text-primary-900">Needs Management</h1>
        <p className="mt-2 text-slate-600">View and moderate all needs posted by NGOs.</p>

        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-primary-50 text-primary-700">
              <tr>
                <th className="px-6 py-3 font-semibold">Need Title</th>
                <th className="px-6 py-3 font-semibold">Posted By</th>
                <th className="px-6 py-3 font-semibold">Category</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="5">Loading...</td></tr>
              )}
              {!loading && needs.length === 0 && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="5">No needs found.</td></tr>
              )}
              {needs.map((need) => (
                <tr key={need._id} className="border-t border-slate-100">
                  <td className="px-6 py-4 font-semibold text-slate-900">{need.title}</td>
                  <td className="px-6 py-4 text-slate-600">{need.ngo?.ngoName || need.ngo?.name}</td>
                  <td className="px-6 py-4 text-slate-600">{need.category}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        need.status === "Active"
                          ? "bg-green-50 text-green-600"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {need.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleRemove(need._id)}
                      className="text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                      Remove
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

export default NeedsManagement;