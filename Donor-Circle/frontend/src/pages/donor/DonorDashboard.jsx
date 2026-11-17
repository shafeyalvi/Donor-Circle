import { useEffect, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import NeedsSearchBar from "../../components/NeedsSearchBar";
import { API_URL } from "../../config";

function DonorDashboard() {
  const donorName = JSON.parse(localStorage.getItem("user"))?.name || "Donor";
  const token = localStorage.getItem("token");

  const [allNeeds, setAllNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchNeeds = async () => {
      try {
        const response = await fetch(`${API_URL}/api/needs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) {
          setAllNeeds(data);
        }
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };

    fetchNeeds();
  }, []);

  const handleRespond = async (needId) => {
  try {
    const response = await fetch(`${API_URL}/api/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        needId,
        message: "I would like to help with this need.",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Failed to respond");
      return;
    }

    alert("Your response has been sent to the NGO!");
  } catch (err) {
    alert("Server error. Please try again.");
  }
};

const filteredNeeds = allNeeds.filter((need) => {
  const matchesCategory =
    activeCategory === "All" || need.category === activeCategory;
  const matchesSearch = need.title
    .toLowerCase()
    .includes(searchText.toLowerCase());
  return matchesCategory && matchesSearch;
});

  return (
    <>
      <DonorNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <div className="mb-6">
          <h1 className="text-3xl font-black text-slate-900">
            Welcome, {donorName} 👋
          </h1>
          <p className="mt-2 text-slate-600">
            Browse active needs from verified NGOs.
          </p>
        </div>

        <NeedsSearchBar onSearch={setSearchText} onFilter={setActiveCategory} />

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {loading && <p className="text-slate-500">Loading needs...</p>}

          {!loading && filteredNeeds.map((need) => (
            <div
              key={need._id}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
                {need.category}
              </span>

              <h3 className="mt-3 text-lg font-bold text-slate-900">
                {need.title}
              </h3>

              <p className="mt-1 text-sm font-semibold text-slate-500">
                by {need.ngo?.ngoName || need.ngo?.name || "NGO"}
              </p>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {need.description}
              </p>

              <button
  onClick={() => handleRespond(need._id)}
  className="mt-4 w-full rounded-xl bg-primary-600 px-4 py-2 font-semibold text-white hover:bg-primary-700"
>
  I Want to Help
</button>
            </div>
          ))}

          {!loading && filteredNeeds.length === 0 && (
            <p className="text-slate-500">No matching needs found.</p>
          )}
        </div>

      </div>
    </>
  );
}

export default DonorDashboard;
