import { useEffect, useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

function DonorResponses() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchResponses = async () => {
      try {
        const response = await fetch(`${API_URL}/api/responses/ngo`, {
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

    fetchResponses();
  }, []);

  const handleAccept = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/responses/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "Accepted" }),
      });

      if (response.ok) {
        setResponses(
          responses.map((r) => (r._id === id ? { ...r, status: "Accepted" } : r))
        );
      }
    } catch (err) {
      alert("Failed to update response");
    }
  };

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-primary-900">Donor Responses</h1>
        <p className="mt-2 text-slate-500">
          Donors who responded to your posted needs.
        </p>

        <div className="mt-8 space-y-4 max-w-2xl">

          {loading && <p className="text-slate-500">Loading...</p>}

          {!loading && responses.length === 0 && (
            <p className="text-slate-500">No responses yet.</p>
          )}

          {responses.map((res) => (
            <div
              key={res._id}
              className="rounded-2xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{res.donor?.name}</h3>
                <span className="text-xs font-semibold text-slate-400">
                  {new Date(res.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p className="mt-1 text-sm font-semibold text-primary-600">
                Re: {res.need?.title}
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {res.message}
              </p>

             <div className="mt-3 flex flex-wrap gap-3">
  
   <a href={`tel:${res.donor?.phone}`}
    className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
    >
    📞 {res.donor?.phone}
  </a>
  
    <a href={`mailto:${res.donor?.email}`}
    className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
  >
    ✉️ {res.donor?.email}
  </a>
</div>

              <div className="mt-4 flex items-center gap-3">
                {res.status === "Pending" ? (
                  <button
                    onClick={() => handleAccept(res._id)}
                    className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    Accept
                  </button>
                ) : (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                    {res.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default DonorResponses;