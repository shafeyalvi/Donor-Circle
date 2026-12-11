import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const API = `${API_URL}/api`;
const DEFAULT_MESSAGE = "I would like to help with this need.";
const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  mapPin:
    '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  building:
    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  utensils:
    '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M18 15V2c-2.2 0-4 2.2-4 6.5V13h4v9"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  shirt:
    '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || "" }}
    />
  );
}

/* ---------- Category styles ---------- */
const CATEGORY_ICON = {
  "Food & Ration": "utensils",
  Education: "book",
  Medical: "pulse",
  Clothing: "shirt",
  Shelter: "home",
  Water: "droplet",
};

const CATEGORY_STYLE = {
  "Food & Ration": "from-accent-400 via-accent-500 to-accent-600",
  Education: "from-primary-400 via-primary-500 to-primary-600",
  Medical: "from-primary-500 via-primary-600 to-primary-800",
  Clothing: "from-accent-300 via-accent-400 to-accent-500",
  Shelter: "from-primary-300 via-primary-400 to-primary-600",
  Water: "from-primary-400 via-primary-500 to-accent-500",
};

const DEFAULT_CATEGORIES = Object.keys(CATEGORY_ICON);

/* ---------- Helpers ---------- */
const isUrgent = (n) => n.urgent === true || n.priority === "urgent";
const ngoName = (n) => n.ngo?.ngoName || n.ngo?.name || "NGO";

const getProgress = (n) => {
  const total = Number(n.quantity) || 0;
  const done = Number(n.fulfilled ?? n.collected) || 0;
  if (!total) return null;
  return { done, total, pct: Math.min(100, Math.round((done / total) * 100)) };
};

const timeAgo = (date) => {
  if (!date) return "";
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

// Returns [] on any failure so one broken endpoint never blanks the page
const fetchList = async (url, headers) => {
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

/* ---------- Need card ---------- */
function NeedCard({ need, index, sending, offered, onHelp }) {
  const urgent = isUrgent(need);
  const progress = getProgress(need);
  const image = need.image || need.imageUrl;
  const categoryIcon = CATEGORY_ICON[need.category] || "heart";
  const gradient =
    CATEGORY_STYLE[need.category] || "from-primary-400 via-primary-500 to-primary-700";

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="portal-item group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10"
    >
      <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {image ? (
          <img
            src={image}
            alt={need.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
            <Icon name={categoryIcon} className="h-16 w-16 drop-shadow-md" />
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold shadow-md ${
            urgent ? "bg-accent-600 text-white" : "bg-white text-primary-800"
          }`}
        >
          {urgent ? "Urgent" : "Active"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-accent-600">
          <Icon name="mapPin" className="h-3.5 w-3.5" />
          <span>
            {need.category}
            {need.location ? ` · ${need.location}` : ""}
          </span>
        </div>

        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {need.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
          {need.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Icon name="building" className="h-3.5 w-3.5" />
          <span className="font-semibold text-primary-800">{ngoName(need)}</span>
        </div>

        {progress && (
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-slate-500">
                {progress.done} of {progress.total} covered
              </span>
              <span className="font-bold text-accent-600">{progress.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-700"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-5">
          <button
            onClick={() => onHelp(need)}
            disabled={sending || offered}
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed ${
              offered
                ? "bg-primary-100 text-primary-800"
                : "bg-primary-600 text-white shadow-md shadow-primary-600/20 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 active:translate-y-0 disabled:opacity-60"
            }`}
          >
            {offered ? (
              <>
                <Icon name="check" className="h-4 w-4" />
                Offer sent
              </>
            ) : sending ? (
              "Sending..."
            ) : (
              <>
                I want to help
                <Icon
                  name="arrowRight"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ---------- Page ---------- */
function Needs() {
  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const [n, r] = await Promise.all([
        fetchList(`${API}/needs`, headers),
        fetchList(`${API}/responses/donor`, headers),
      ]);
      setNeeds(n);
      setResponses(r);
      setLoading(false);
    };

    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const offeredIds = useMemo(
    () => new Set(responses.map((r) => r.need?._id).filter(Boolean)),
    [responses]
  );

  const categories = useMemo(() => {
    const fromData = needs.map((n) => n.category).filter(Boolean);
    return [...new Set([...DEFAULT_CATEGORIES, ...fromData])];
  }, [needs]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    needs.forEach((n) => {
      counts[n.category] = (counts[n.category] || 0) + 1;
    });
    return counts;
  }, [needs]);

  const visibleNeeds = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = needs.filter((n) => {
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
  }, [needs, searchText, activeCategory, statusFilter, sortBy]);

  const hasFilters =
    activeCategory !== "All" || statusFilter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setActiveCategory("All");
    setStatusFilter("All");
    setSortBy("newest");
  };

  const sendHelp = async (need) => {
    const token = localStorage.getItem("token");
    setRespondingId(need._id);

    try {
      const res = await fetch(`${API}/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ needId: need._id, message: DEFAULT_MESSAGE }),
      });

      const data = await res.json();

      if (!res.ok) {
        setToast({ type: "error", text: data.message || "Failed to respond" });
        return;
      }

      setResponses((prev) => [
        {
          _id: data._id || `local-${Date.now()}`,
          status: "Pending",
          need,
          ngo: need.ngo,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setToast({ type: "success", text: "Your response has been sent to the NGO." });
    } catch {
      setToast({ type: "error", text: "Server error. Please try again." });
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">

          {/* Header banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-accent-200">Browse needs</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Donation needs
                </h1>
                <p className="mt-2 max-w-xl text-base text-primary-100">
                  Active requests posted by verified NGOs. Pick one and respond directly.
                </p>
              </div>

              <div
                style={ACCENT_BG}
                className="rounded-2xl px-5 py-3 text-center text-white shadow-lg shadow-accent-900/30"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                  Open needs
                </p>
                <p className="text-3xl font-bold">{loading ? "—" : needs.length}</p>
              </div>
            </div>
          </section>

          {/* Category chips */}
          <section>
            <div className="flex flex-wrap gap-2">
              {["All", ...categories].map((cat) => {
                const active = activeCategory === cat;
                const count = cat === "All" ? needs.length : categoryCounts[cat] || 0;
                const icon = CATEGORY_ICON[cat];

                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      active
                        ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700"
                    }`}
                  >
                    {icon && <Icon name={icon} className="h-4 w-4" />}
                    {cat}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Controls */}
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by need or NGO name"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>

            <div className="flex items-center gap-2">
              {["All", "Urgent", "Active"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    statusFilter === s
                      ? s === "Urgent"
                        ? "text-white shadow-md"
                        : "bg-primary-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  style={statusFilter === s && s === "Urgent" ? ACCENT_BG : undefined}
                >
                  {s}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none transition-colors focus:border-primary-400"
            >
              <option value="newest">Newest first</option>
              <option value="most-help">Needs most help</option>
              <option value="nearly-done">Nearly completed</option>
            </select>
          </section>

          {/* Results header */}
          <div className="-mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {loading ? "Loading needs..." : `Showing ${visibleNeeds.length} of ${needs.length} needs`}
            </p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm font-semibold text-accent-600 transition-colors hover:text-accent-700"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visibleNeeds.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Icon name="inbox" className="h-8 w-8" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">No needs found</h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Try another keyword, category or status.
              </p>
              <button
                onClick={clearFilters}
                style={ACCENT_BG}
                className="portal-btn mt-6 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleNeeds.map((need, index) => (
                <NeedCard
                  key={need._id}
                  need={need}
                  index={index}
                  sending={respondingId === need._id}
                  offered={offeredIds.has(need._id)}
                  onHelp={sendHelp}
                />
              ))}
            </div>
          )}

          {/* Footer band */}
          <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold">Can't find what you're looking for?</p>
                <p className="text-sm text-accent-50">Check the NGOs page to see all verified organisations.</p>
              </div>
            </div>
            <Link
              to="/donor/ngos"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              View NGOs
            </Link>
          </section>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`portal-item fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium text-white shadow-2xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          <Icon name={toast.type === "success" ? "check" : "alert"} className="h-5 w-5 shrink-0" />
          {toast.text}
        </div>
      )}
    </>
  );
}

export default Needs;
