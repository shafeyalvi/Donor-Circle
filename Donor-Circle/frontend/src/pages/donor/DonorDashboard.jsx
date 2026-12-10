import { useEffect, useMemo, useRef, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";

const CATEGORIES = [
  { name: "Food & Ration", icon: "🍲" },
  { name: "Education", icon: "📚" },
  { name: "Medical", icon: "🩺" },
  { name: "Clothing", icon: "🧥" },
  { name: "Shelter", icon: "🏠" },
  { name: "Water", icon: "💧" },
];

const SAVED_KEY = "donorSavedNeeds";
const DEFAULT_MESSAGE = "I would like to help with this need.";

const categoryIcon = (name) =>
  CATEGORIES.find((c) => c.name === name)?.icon || "💚";

const isUrgent = (need) =>
  need.urgent === true || need.priority === "urgent";

const getProgress = (need) => {
  const total = Number(need.quantity) || 0;
  const done = Number(need.fulfilled ?? need.collected) || 0;
  if (!total) return null;
  return { done, total, pct: Math.min(100, Math.round((done / total) * 100)) };
};

const ngoName = (need) => need.ngo?.ngoName || need.ngo?.name || "NGO";

/* ---------- Need card ---------- */
function NeedCard({
  need,
  index,
  isSaved,
  isExpanded,
  onSave,
  onToggleExpand,
  onHelp,
  compact = false,
}) {
  const urgent = isUrgent(need);
  const progress = getProgress(need);
  const description = need.description || "";
  const isLong = description.length > 120;

  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className={`portal-item portal-card flex flex-col rounded-2xl border border-primary-100 bg-white p-6 shadow-sm hover:border-primary-300 ${
        compact ? "w-72 shrink-0 snap-start sm:w-80" : ""
      }`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-primary-100 px-3 py-1.5 text-xs font-bold text-primary-800">
          {categoryIcon(need.category)} {need.category}
        </span>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              urgent ? "bg-accent-100 text-accent-700" : "bg-primary-50 text-primary-700"
            }`}
          >
            {urgent ? "Urgent" : "Active"}
          </span>

          <button
            onClick={() => onSave(need._id)}
            aria-label={isSaved ? "Remove from saved" : "Save need"}
            className={`portal-chip flex h-9 w-9 items-center justify-center rounded-xl border text-lg ${
              isSaved
                ? "border-accent-300 bg-accent-50 text-accent-600"
                : "border-primary-100 text-primary-400 hover:bg-primary-50"
            }`}
          >
            {isSaved ? "♥" : "♡"}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-5 flex-1">
        <h3 className="text-xl font-bold leading-snug text-primary-900 transition-colors duration-200 hover:text-primary-600">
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
            <p className="text-sm font-semibold text-primary-800">{ngoName(need)}</p>
          </div>
        </div>

        <p
          className={`mt-5 text-sm leading-7 text-slate-600 ${
            isExpanded ? "" : "line-clamp-3"
          }`}
        >
          {description}
        </p>

        {isLong && (
          <button
            onClick={() => onToggleExpand(need._id)}
            className="mt-1 text-xs font-bold text-primary-600 hover:text-primary-800"
          >
            {isExpanded ? "Show less" : "Read more"}
          </button>
        )}

        {progress && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs font-semibold text-primary-800">
              <span>
                {progress.done} / {progress.total} done
              </span>
              <span>{progress.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-700"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action */}
      <div className="mt-6 border-t border-primary-100 pt-5">
        <button
          onClick={() => onHelp(need)}
          className="portal-btn flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-primary-900/10 hover:bg-primary-700 hover:shadow-lg"
        >
          I Want to Help
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function DonorDashboard() {
  const donorName = JSON.parse(localStorage.getItem("user"))?.name || "Donor";
  const token = localStorage.getItem("token");

  const [allNeeds, setAllNeeds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All"); // All | Urgent | Active
  const [sortBy, setSortBy] = useState("newest"); // newest | most-help | nearly-done

  const [saved, setSaved] = useState(() =>
    JSON.parse(localStorage.getItem(SAVED_KEY) || "[]")
  );
  const [expanded, setExpanded] = useState({});
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);

  const carouselRef = useRef(null);
  const needsSectionRef = useRef(null);

  // Load needs
  useEffect(() => {
    const fetchNeeds = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/needs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) setAllNeeds(data);
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };
    fetchNeeds();
  }, []);

  // Persist saved needs
  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close modal with Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelectedNeed(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const urgentNeeds = useMemo(() => allNeeds.filter(isUrgent), [allNeeds]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    allNeeds.forEach((n) => {
      counts[n.category] = (counts[n.category] || 0) + 1;
    });
    return counts;
  }, [allNeeds]);

  const ngoCount = useMemo(
    () =>
      new Set(
        allNeeds
          .map((n) => n.ngo?._id || n.ngo?.ngoName || n.ngo?.name)
          .filter(Boolean)
      ).size,
    [allNeeds]
  );

  const visibleNeeds = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = allNeeds.filter((n) => {
      const matchesCategory =
        activeCategory === "All" || n.category === activeCategory;
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Urgent" ? isUrgent(n) : !isUrgent(n));
      const matchesSearch =
        !q ||
        (n.title || "").toLowerCase().includes(q) ||
        ngoName(n).toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesSearch;
    });

    const pct = (n) => getProgress(n)?.pct ?? 0;

    if (sortBy === "most-help") list.sort((a, b) => pct(a) - pct(b));
    else if (sortBy === "nearly-done") list.sort((a, b) => pct(b) - pct(a));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [allNeeds, searchText, activeCategory, statusFilter, sortBy]);

  const toggleSave = (id) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleExpand = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const openHelp = (need) => {
    setMessage(DEFAULT_MESSAGE);
    setSelectedNeed(need);
  };

  const submitResponse = async () => {
    if (!selectedNeed) return;
    setSending(true);

    try {
      const response = await fetch("http://localhost:5000/api/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          needId: selectedNeed._id,
          message: message.trim() || DEFAULT_MESSAGE,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setToast({ type: "error", text: data.message || "Failed to respond" });
        return;
      }

      setToast({ type: "success", text: "Your response has been sent to the NGO!" });
      setSelectedNeed(null);
    } catch (err) {
      setToast({ type: "error", text: "Server error. Please try again." });
    } finally {
      setSending(false);
    }
  };

  const pickCategory = (name) => {
    setActiveCategory((current) => (current === name ? "All" : name));
    needsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearFilters = () => {
    setSearchText("");
    setActiveCategory("All");
    setStatusFilter("All");
    setSortBy("newest");
  };

  const scrollCarousel = (dir) =>
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  const stats = [
    { label: "Open needs", value: allNeeds.length },
    { label: "Urgent now", value: urgentNeeds.length },
    { label: "NGO partners", value: ngoCount },
    { label: "Saved by you", value: saved.length },
  ];

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-primary-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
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
                  Verified NGOs post their real, day-to-day needs. Pick one,
                  respond, and see the difference you make.
                </p>

                <button
                  onClick={() => needsSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="portal-btn mt-7 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-accent-600"
                >
                  Explore needs ↓
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-2">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="portal-card rounded-2xl border border-white/20 bg-white/10 p-4 text-center"
                  >
                    <p className="text-2xl font-extrabold sm:text-3xl">
                      {loading ? "..." : stat.value}
                    </p>
                    <p className="mt-1 text-xs text-primary-100">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Browse by cause */}
          <section className="mb-12">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
              Browse by cause
            </p>
            <h2 className="mb-6 text-2xl font-extrabold text-primary-900 sm:text-3xl">
              Pick a cause close to your heart
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    onClick={() => pickCategory(cat.name)}
                    className={`portal-card rounded-2xl border p-5 text-left ${
                      active
                        ? "border-primary-600 bg-primary-600 text-white shadow-lg"
                        : "border-primary-100 bg-white text-primary-900 hover:border-primary-300"
                    }`}
                  >
                    <span className="text-3xl">{cat.icon}</span>
                    <p className="mt-3 font-bold">{cat.name}</p>
                    <p className={`mt-1 text-xs ${active ? "text-primary-100" : "text-primary-700/70"}`}>
                      {categoryCounts[cat.name] || 0} needs
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Urgent carousel */}
          {!loading && urgentNeeds.length > 0 && (
            <section className="mb-12">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                    Needs right now
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-primary-900">
                    Urgent requests
                  </h2>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Previous"
                    className="portal-chip flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                  >
                    ‹
                  </button>
                  <button
                    onClick={() => scrollCarousel(1)}
                    aria-label="Next"
                    className="portal-chip flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                  >
                    ›
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                className="flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {urgentNeeds.map((need, index) => (
                  <NeedCard
                    key={need._id}
                    need={need}
                    index={index}
                    compact
                    isSaved={saved.includes(need._id)}
                    isExpanded={!!expanded[need._id]}
                    onSave={toggleSave}
                    onToggleExpand={toggleExpand}
                    onHelp={openHelp}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Needs list */}
          <section ref={needsSectionRef} id="needs">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
                  Live needs
                </p>
                <h2 className="text-2xl font-extrabold text-primary-900 sm:text-3xl">
                  Explore community needs
                </h2>
              </div>
              <div className="rounded-xl border border-primary-200 bg-white px-4 py-3 shadow-sm">
                <p className="text-xs text-primary-700/70">Showing</p>
                <p className="text-xl font-extrabold text-primary-700">
                  {loading ? "..." : `${visibleNeeds.length} needs`}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="portal-card mb-8 flex flex-col gap-4 rounded-2xl border border-primary-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary-400">
                    🔍
                  </span>
                  <input
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search by need or NGO name"
                    className="portal-field w-full rounded-xl border border-primary-100 bg-primary-50/50 py-3 pl-11 pr-4 text-sm text-primary-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-primary-100 bg-white px-4 py-3 text-sm font-semibold text-primary-800 outline-none focus:border-primary-400"
                >
                  <option value="newest">Newest first</option>
                  <option value="most-help">Needs most help</option>
                  <option value="nearly-done">Nearly completed</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["All", "Urgent", "Active"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`portal-chip rounded-full px-4 py-2 text-xs font-bold ${
                      statusFilter === s
                        ? s === "Urgent"
                          ? "bg-accent-500 text-white"
                          : "bg-primary-600 text-white"
                        : "bg-primary-50 text-primary-700 hover:bg-primary-100"
                    }`}
                  >
                    {s}
                  </button>
                ))}

                {(activeCategory !== "All" || statusFilter !== "All" || searchText) && (
                  <button
                    onClick={clearFilters}
                    className="ml-auto text-xs font-bold text-accent-600 hover:text-accent-700"
                  >
                    Clear all filters ×
                  </button>
                )}
              </div>
            </div>

            {/* Grid */}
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
                visibleNeeds.map((need, index) => (
                  <NeedCard
                    key={need._id}
                    need={need}
                    index={index}
                    isSaved={saved.includes(need._id)}
                    isExpanded={!!expanded[need._id]}
                    onSave={toggleSave}
                    onToggleExpand={toggleExpand}
                    onHelp={openHelp}
                  />
                ))}
            </div>

            {/* Empty state */}
            {!loading && visibleNeeds.length === 0 && (
              <div className="mt-6 rounded-3xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-3xl">
                  🔍
                </div>
                <h3 className="mt-5 text-xl font-bold text-primary-900">No needs found</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                  Try another keyword, category or status.
                </p>
                <button
                  onClick={clearFilters}
                  className="portal-btn mt-6 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white hover:bg-accent-600"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          {/* Footer message */}
          <div className="mt-14 rounded-2xl bg-primary-100 px-6 py-7 text-center">
            <p className="text-lg font-bold text-primary-800">Small acts, big impact. 💚</p>
            <p className="mt-2 text-sm text-primary-700">
              Your kindness can change someone's life.
            </p>
          </div>
        </div>
      </div>

      {/* Help modal */}
      {selectedNeed && (
        <div
          onClick={() => setSelectedNeed(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-primary-900/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="portal-item w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
              Send your offer
            </p>
            <h3 className="mt-2 text-xl font-extrabold text-primary-900">
              {selectedNeed.title}
            </h3>
            <p className="mt-1 text-sm text-primary-700/80">by {ngoName(selectedNeed)}</p>

            {getProgress(selectedNeed) && (
              <p className="mt-4 rounded-xl bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-800">
                {getProgress(selectedNeed).done} / {getProgress(selectedNeed).total} already
                covered
              </p>
            )}

            <label className="mt-5 block text-sm font-semibold text-primary-900">
              Message to the NGO
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 300))}
              rows={4}
              className="mt-2 w-full resize-none rounded-xl border border-primary-100 p-3 text-sm text-slate-700 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <p className="mt-1 text-right text-xs text-slate-400">{message.length}/300</p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedNeed(null)}
                className="portal-btn flex-1 rounded-xl border border-primary-200 px-4 py-3 text-sm font-bold text-primary-700 hover:bg-primary-50"
              >
                Cancel
              </button>
              <button
                onClick={submitResponse}
                disabled={sending}
                className="portal-btn flex-1 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send to NGO"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`portal-item fixed bottom-6 right-6 z-[70] max-w-sm rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          {toast.text}
        </div>
      )}
    </>
  );
}

export default DonorDashboard;
