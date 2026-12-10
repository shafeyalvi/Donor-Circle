import { useEffect, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import NeedsSearchBar from "../../components/NeedsSearchBar";

const categoryIcons = {
  "Food & Ration": "🍲",
  Education: "📚",
  Medical: "🩺",
  Clothing: "🧥",
  Shelter: "🏠",
  Water: "💧",
};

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

  // Summary numbers for the hero
  const ngoCount = new Set(
    allNeeds
      .map((n) => n.ngo?._id || n.ngo?.ngoName || n.ngo?.name)
      .filter(Boolean)
  ).size;
  const categoryCount = new Set(
    allNeeds.map((n) => n.category).filter(Boolean)
  ).size;
  const urgentCount = allNeeds.filter(
    (n) => n.urgent === true || n.priority === "urgent"
  ).length;

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-primary-50 px-4 pb-12 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* Hero */}
          <section className="mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 px-7 py-9 text-white shadow-lg sm:px-10 sm:py-11">
            <div className="grid items-center gap-8 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold tracking-wide">
                  <span className="h-2 w-2 rounded-full bg-accent-300" />
                  DONOR COMMUNITY
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  Welcome back, {donorName}!
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-primary-100 sm:text-base">
                  Verified NGOs post their real, day-to-day needs. Pick
                  one, respond, and see the difference you make.
                </p>

                <a
                  href="#needs"
                  className="portal-btn mt-7 inline-flex rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-accent-600"
                >
                  Explore needs ↓
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3 lg:col-span-2">
                {[
                  { label: "Open needs", value: loading ? "..." : allNeeds.length },
                  { label: "NGO partners", value: loading ? "..." : ngoCount },
                  { label: "Urgent", value: loading ? "..." : urgentCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/20 bg-white/10 p-4 text-center"
                  >
                    <p className="text-2xl font-extrabold sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-primary-100">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section heading */}
          <div
            id="needs"
            className="mb-6 flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                Make an impact
              </p>
              <h2 className="text-2xl font-extrabold text-primary-900 sm:text-3xl">
                Explore community needs
              </h2>
              <p className="mt-2 text-sm text-primary-700/70">
                Discover opportunities to support people in need.
              </p>
            </div>

            <div className="rounded-xl border border-primary-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-primary-700/70">Showing</p>
              <p className="text-xl font-extrabold text-primary-700">
                {loading ? "..." : `${filteredNeeds.length} needs`}
              </p>
            </div>
          </div>

          {/* Search and filters */}
          <div className="portal-card mb-8 rounded-2xl border border-primary-100 bg-white p-3 shadow-sm sm:p-5">
            <NeedsSearchBar
              onSearch={setSearchText}
              onFilter={setActiveCategory}
            />
          </div>

          {/* Need cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading &&
              [1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-primary-100 bg-white p-6"
                >
                  <div className="h-6 w-24 rounded-full bg-primary-100" />
                  <div className="mt-5 h-6 w-3/4 rounded bg-primary-100" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-primary-50" />
                  <div className="mt-6 h-4 w-full rounded bg-primary-50" />
                  <div className="mt-2 h-4 w-5/6 rounded bg-primary-50" />
                  <div className="mt-6 h-11 rounded-xl bg-primary-100" />
                </div>
              ))}

            {!loading &&
              filteredNeeds.map((need, index) => {
                const isUrgent =
                  need.urgent === true || need.priority === "urgent";
                const total = Number(need.quantity) || 0;
                const done = Number(need.fulfilled ?? need.collected) || 0;
                const pct = total
                  ? Math.min(100, Math.round((done / total) * 100))
                  : null;

                return (
                  <div
                    key={need._id}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="portal-item portal-card group flex flex-col rounded-2xl border border-primary-100 bg-white p-6 shadow-sm hover:border-primary-300"
                  >
                    {/* Top: category + status */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-primary-100 px-3 py-1.5 text-xs font-bold text-primary-800">
                        {categoryIcons[need.category] || "💚"} {need.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          isUrgent
                            ? "bg-accent-100 text-accent-700"
                            : "bg-primary-50 text-primary-700"
                        }`}
                      >
                        {isUrgent ? "Urgent" : "Active"}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="mt-5 flex-1">
                      <h3 className="text-xl font-bold leading-snug text-primary-900 transition-colors duration-200 group-hover:text-primary-600">
                        {need.title}
                      </h3>

                      <div className="mt-3 flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm">
                          🏢
                        </span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-primary-700/60">
                            Posted by
                          </p>
                          <p className="text-sm font-semibold text-primary-800">
                            {need.ngo?.ngoName || need.ngo?.name || "NGO"}
                          </p>
                        </div>
                      </div>

                      <p className="mt-5 line-clamp-3 text-sm leading-7 text-slate-600">
                        {need.description}
                      </p>

                      {/* Progress: shown only when the need has quantity data */}
                      {pct !== null && (
                        <div className="mt-5">
                          <div className="mb-2 flex justify-between text-xs font-semibold text-primary-800">
                            <span>
                              {done} / {total} done
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-primary-100">
                            <div
                              className="h-full rounded-full bg-primary-500 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom: action */}
                    <div className="mt-6 border-t border-primary-100 pt-5">
                      <button
                        onClick={() => handleRespond(need._id)}
                        disabled={respondingId === need._id}
                        className="portal-btn flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-primary-900/10 hover:bg-primary-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {respondingId === need._id ? "Sending..." : "I Want to Help"}
                        {respondingId !== need._id && (
                          <span className="transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Empty state */}
          {!loading && filteredNeeds.length === 0 && (
            <div className="mt-6 rounded-3xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-3xl">
                🔍
              </div>
              <h3 className="mt-5 text-xl font-bold text-primary-900">
                No needs found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                We couldn't find any needs matching your search. Try another
                keyword or category.
              </p>
              <button
                onClick={() => {
                  setSearchText("");
                  setActiveCategory("All");
                }}
                className="portal-btn mt-6 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white hover:bg-accent-600"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Footer message */}
          <div className="mt-12 rounded-2xl bg-primary-100 px-6 py-7 text-center">
            <p className="text-lg font-bold text-primary-800">
              Small acts, big impact. 💚
            </p>
            <p className="mt-2 text-sm text-primary-700">
              Your kindness can change someone's life.
            </p>
          </div>

        </div>
      </div>
    </>
  );
}

export default DonorDashboard;
