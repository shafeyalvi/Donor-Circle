import { useEffect, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

function Activity() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchMyResponses = async () => {
      try {
        const response = await fetch(`${API_URL}/api/responses/my-responses`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) {
          setResponses(data);
        }
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };

    fetchMyResponses();
  }, []);

  return (
    <>
      <DonorNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-slate-900">My Responses</h1>
        <p className="mt-2 text-slate-600">
          Needs you have responded to and their current status.
        </p>

        <div className="mt-8 space-y-4 max-w-2xl">

          {loading && <p className="text-slate-500">Loading...</p>}

          {!loading && responses.length === 0 && (
            <p className="text-slate-500">You haven't responded to any needs yet.</p>
          )}

          {responses.map((res) => (
            <div
              key={res._id}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
                  {res.need?.category}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    res.status === "Accepted"
                      ? "bg-accent-50 text-accent-700"
                      : res.status === "Completed"
                      ? "bg-green-50 text-green-600"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {res.status}
                </span>
              </div>

             <h3 className="mt-3 text-lg font-bold text-slate-900">
  {res.need?.title}
</h3>

<p className="mt-1 text-sm font-semibold text-slate-500">
  NGO: {res.ngo?.ngoName || res.ngo?.name}
</p>

{res.status === "Accepted" && (
  <div className="mt-3 flex flex-wrap gap-3">
    
     <a href={`tel:${res.ngo?.phone}`}
      className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
    >
      📞 Call NGO
    </a>
    
     <a href={`mailto:${res.ngo?.email}`}
      className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
    >
      ✉️ Email NGO
    </a>
  </div>
)}

<p className="mt-3 text-xs font-semibold text-slate-400">
  {new Date(res.createdAt).toLocaleDateString()}
</p>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default Activity;