
import { useEffect, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import NeedsSearchBar from "../../components/NeedsSearchBar";

function DonorDashboard() {
  const donorName =
    JSON.parse(localStorage.getItem("user"))?.name || "Donor";
  const token = localStorage.getItem("token");

  const [allNeeds, setAllNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [respondingId, setRespondingId] = useState(null);

  useEffect(() => {
    const fetchNeeds = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/needs", {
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
      setRespondingId(needId);

      const response = await fetch("http://localhost:5000/api/responses", {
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
    } finally {
      setRespondingId(null);
    }
  };

  const filteredNeeds = allNeeds.filter((need) => {
    const matchesCategory =
      activeCategory === "All" || need.category === activeCategory;

    const matchesSearch = (need.title || "")
      .toLowerCase()
      .includes(searchText.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <DonorNavbar />

      <div className="min-h-screen bg-[#F5F7FB] px-4 pb-12 pt-28 sm:px-6 lg:px-10">

        <div className="mx-auto max-w-7xl">

          {/* Welcome Section */}
          <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#174B43] via-[#206B5B] to-[#31977B] px-7 py-9 text-white shadow-xl sm:px-10 sm:py-11">

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-emerald-300/10 blur-2xl" />

            <div className="relative z-10 max-w-2xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-emerald-50">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                DONOR COMMUNITY
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                Welcome back, {donorName}!
                <span className="ml-2">👋</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/90 sm:text-base">
                Every small act of kindness creates a big difference.
                Explore the needs of verified NGOs and find a way to
                make someone's day better.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#175C4D] shadow-md">
                  Explore Needs ↓
                </span>

                <span className="text-sm text-emerald-50">
                  Together, we can make a difference.
                </span>
              </div>
            </div>
          </div>

          {/* Section Heading */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#27836B]">
                Make an impact
              </p>

              <h2 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                Explore Community Needs
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Discover opportunities to support people in need.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-slate-500">Available needs</p>
              <p className="text-xl font-extrabold text-[#21836B]">
                {loading ? "..." : filteredNeeds.length}
              </p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-7 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-5">
            <NeedsSearchBar
              onSearch={setSearchText}
              onFilter={setActiveCategory}
            />
          </div>

          {/* Needs Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {/* Loading State */}
            {loading &&
              [1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="h-6 w-24 rounded-full bg-slate-200" />
                  <div className="mt-5 h-6 w-3/4 rounded bg-slate-200" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
                  <div className="mt-6 h-4 w-full rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
                  <div className="mt-6 h-11 rounded-xl bg-slate-200" />
                </div>
              ))}

            {/* Need Cards */}
            {!loading &&
              filteredNeeds.map((need, index) => (
                <div
                  key={need._id}
                  style={{
                    animationDelay: `${index * 80}ms`,
                  }}
                  className="group flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                >
                  {/* Card Top */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#23836B]">
                      {need.category}
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F8F5] text-lg transition-all duration-300 group-hover:rotate-12 group-hover:bg-emerald-100">
                      💚
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="mt-5 flex-1">
                    <h3 className="text-xl font-bold leading-snug text-slate-800 transition-colors duration-200 group-hover:text-[#21836B]">
                      {need.title}
                    </h3>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-sm">
                        🏢
                      </span>

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Posted by
                        </p>
                        <p className="text-sm font-semibold text-slate-600">
                          {need.ngo?.ngoName || need.ngo?.name || "NGO"}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 line-clamp-3 text-sm leading-7 text-slate-500">
                      {need.description}
                    </p>
                  </div>

                  {/* Card Bottom */}
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <button
                      onClick={() => handleRespond(need._id)}
                      disabled={respondingId === need._id}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#21836B] px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#176B56] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {respondingId === need._id
                        ? "Sending..."
                        : "I Want to Help"}

                      {respondingId !== need._id && (
                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* Empty State */}
          {!loading && filteredNeeds.length === 0 && (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                🔍
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-800">
                No needs found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn't find any needs matching your search.
                Try another keyword or category.
              </p>

              <button
                onClick={() => {
                  setSearchText("");
                  setActiveCategory("All");
                }}
                className="mt-6 rounded-xl bg-[#21836B] px-6 py-3 text-sm font-bold text-white transition-all duration-300 hover:bg-[#176B56] hover:shadow-lg"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Bottom Message */}
          <div className="mt-12 rounded-2xl bg-[#E8F4EF] px-6 py-7 text-center">
            <p className="text-lg font-bold text-[#175C4D]">
              Small acts, big impact. 💚
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Your kindness can change someone's life.
            </p>
          </div>

        </div>
      </div>
    </>
  );
}

export default DonorDashboard;
