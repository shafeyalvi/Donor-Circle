import { useEffect, useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

function MyNeeds() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchMyNeeds = async () => {
      try {
        const response = await fetch(`${API_URL}/api/needs/my-needs`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Failed to load needs");
          setLoading(false);
          return;
        }

        setNeeds(data);
        setLoading(false);
      } catch (err) {
        setError("Server error. Please try again.");
        setLoading(false);
      }
    };

    fetchMyNeeds();
  }, []);

  const handleMarkCompleted = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/needs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "Completed" }),
      });

      if (response.ok) {
        setNeeds(
          needs.map((n) => (n._id === id ? { ...n, status: "Completed" } : n))
        );
      }
    } catch (err) {
      alert("Failed to update need");
    }
  };

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8">

        <h1 className="text-3xl font-black text-primary-900">My Needs</h1>
        <p className="mt-2 text-slate-500">
          All the needs you have posted so far.
        </p>

        <div className="mt-8 space-y-4 max-w-3xl">

          {loading && <p className="text-slate-500">Loading...</p>}
          {error && <p className="text-red-600">{error}</p>}

          {!loading && needs.length === 0 && (
            <p className="text-slate-500">You haven't posted any needs yet.</p>
          )}

          {needs.map((need) => (
            <div
              key={need._id}
              className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm"
            >
              <div>
                <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
                  {need.category}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {need.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Posted {new Date(need.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    need.status === "Active"
                      ? "bg-green-50 text-green-600"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {need.status}
                </span>

                {need.status === "Active" && (
                  <button
                    onClick={() => handleMarkCompleted(need._id)}
                    className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default MyNeeds;