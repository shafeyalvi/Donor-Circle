import { useEffect, useMemo, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  API,
  CATEGORY_NAMES,
  DEFAULT_MESSAGE,
  EmptyState,
  FilterTabs,
  FooterBand,
  NeedCard,
  PageHeader,
  ResultsBar,
  SearchInput,
  SelectField,
  Toast,
  fetchList,
  getProgress,
  isUrgent,
  ngoName,
  useToast,
} from "../../components/donor/DonorUI";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "most-help", label: "Needs most help" },
  { value: "nearly-done", label: "Nearly completed" },
];

const STATUS_OPTIONS = ["All", "Urgent", "Active"];

function Needs() {
  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [toast, showToast] = useToast();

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

  const offeredIds = useMemo(
    () => new Set(responses.map((r) => r.need?._id).filter(Boolean)),
    [responses]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: needs.length };
    needs.forEach((n) => {
      if (n.category) counts[n.category] = (counts[n.category] || 0) + 1;
    });
    return counts;
  }, [needs]);

  // Show default categories first, then any extra categories from the data
  const categoryOptions = useMemo(() => {
    const fromData = needs.map((n) => n.category).filter(Boolean);
    return ["All", ...new Set([...CATEGORY_NAMES, ...fromData])];
  }, [needs]);

  const visibleNeeds = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = needs.filter((n) => {
      const matchesCategory = activeCategory === "All" || n.category === activeCategory;
      const matchesStatus =
        statusFilter === "All" || (statusFilter === "Urgent" ? isUrgent(n) : !isUrgent(n));
      const matchesSearch =
        !q || (n.title || "").toLowerCase().includes(q) || ngoName(n).toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesSearch;
    });

    const pct = (n) => getProgress(n)?.pct ?? 0;

    if (sortBy === "most-help") list.sort((a, b) => pct(a) - pct(b));
    else if (sortBy === "nearly-done") list.sort((a, b) => pct(b) - pct(a));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [needs, searchText, activeCategory, statusFilter, sortBy]);

  const hasFilters = activeCategory !== "All" || statusFilter !== "All" || searchText.trim() !== "";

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
        showToast("error", data.message || "Failed to respond");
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
      showToast("success", "Your response has been sent to the NGO.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setRespondingId(null);
    }
  };

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <PageHeader
            eyebrow="Browse needs"
            title="Donation needs"
            subtitle="Active requests posted by verified NGOs. Pick one and respond directly."
            actions={
              <div
                style={ACCENT_BG}
                className="rounded-2xl px-5 py-3 text-center text-white shadow-lg shadow-accent-900/30"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Open needs</p>
                <p className="donor-display text-3xl font-bold">{loading ? "—" : needs.length}</p>
              </div>
            }
          />

          <div className="space-y-6">
            {/* Controls */}
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <SearchInput
                  value={searchText}
                  onChange={setSearchText}
                  placeholder="Search by need title or NGO name"
                  className="flex-1"
                />
                <SelectField
                  value={sortBy}
                  onChange={setSortBy}
                  options={SORT_OPTIONS}
                  className="md:w-64"
                />
              </div>

              <div className="space-y-3">
                <p className="donor-font text-xs font-semibold uppercase tracking-wider text-slate-400">Status</p>
                <FilterTabs options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
              </div>

              <div className="space-y-3">
                <p className="donor-font text-xs font-semibold uppercase tracking-wider text-slate-400">Category</p>
                <FilterTabs
                  options={categoryOptions}
                  value={activeCategory}
                  onChange={setActiveCategory}
                  counts={categoryCounts}
                />
              </div>
            </div>

            <ResultsBar
              loading={loading}
              shown={visibleNeeds.length}
              total={needs.length}
              noun="needs"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            {/* Grid */}
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-2xl bg-primary-100" />
                ))}
              </div>
            ) : visibleNeeds.length === 0 ? (
              <EmptyState
                title="No needs found"
                text="Try another keyword, category or status."
                action={
                  <button
                    onClick={clearFilters}
                    style={ACCENT_BG}
                    className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
                  >
                    Clear filters
                  </button>
                }
              />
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
          </div>

          <FooterBand
            title="Can't find what you're looking for?"
            text="Check the NGOs page to see all verified organisations."
            to="/donor/ngos"
            label="View NGOs"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default Needs;
