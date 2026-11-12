import { useEffect, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import { API_URL, fileUrl } from "../../config";

function NGORequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchRequests = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/ngo-requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to load requests");
        setLoading(false);
        return;
      }

      setRequests(data);
      setLoading(false);
    } catch (err) {
      setError("Server error. Please try again.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/ngo-requests/${id}/approve`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setRequests(requests.filter((req) => req._id !== id));
      }
    } catch (err) {
      alert("Failed to approve NGO");
    }
  };

  const handleReject = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/ngo-requests/${id}/reject`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setRequests(requests.filter((req) => req._id !== id));
      }
    } catch (err) {
      alert("Failed to reject NGO");
    }
  };

  return (
    <>
      <AdminNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-primary-900">NGO Verification Requests</h1>
        <p className="mt-2 text-slate-600">
          Review and approve or reject NGO registration requests.
        </p>

        <div className="mt-8 space-y-4 max-w-3xl">

          {loading && <p className="text-slate-500">Loading requests...</p>}
          {error && <p className="text-red-600">{error}</p>}

          {!loading && requests.length === 0 && (
            <p className="text-slate-500">No pending requests right now.</p>
          )}

          {requests.map((req) => (
            <div
              key={req._id}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-slate-900">{req.ngoName || req.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{req.email}</p>
              <p className="mt-1 text-sm text-slate-500">Reg #: {req.registrationNumber || "N/A"}</p>
              <p className="mt-1 text-xs text-slate-400">
                Submitted {new Date(req.createdAt).toLocaleDateString()}
              </p>
              <p className="mt-1 text-sm text-slate-500">Phone: {req.phone || "N/A"}</p>
<p className="mt-1 text-sm text-slate-500">Address: {req.address || "N/A"}</p>

<div className="mt-4">
  <p className="text-sm font-semibold text-slate-700">Verification Documents</p>

  {!req.documents || req.documents.length === 0 ? (
    <p className="mt-1 text-sm text-slate-400">No documents uploaded</p>
  ) : (
    <div className="mt-2 flex flex-wrap gap-2">
      {req.documents.map((doc) => (
        <a
          key={doc._id || doc.fileName}
          href={fileUrl(doc.fileName)}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
        >
          {doc.originalName}
        </a>
      ))}
    </div>
  )}
</div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => handleApprove(req._id)}
                  className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(req._id)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default NGORequests;