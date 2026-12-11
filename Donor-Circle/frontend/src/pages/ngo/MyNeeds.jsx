import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import {
  ACCENT_BG,
  API,
  CATEGORY_ICON,
  EmptyState,
  FilterTabs,
  FooterBand,
  Icon,
  PageHeader,
  ResultsBar,
  SearchInput,
  SelectField,
  StatCard,
  Toast,
  useToast,
} from "../../components/donor/DonorUI";

const TABS = ["All", "Active", "Completed"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A–Z" },
];

function NeedItem({ need, index, updating, onComplete }) {
  const active = need.status === "Active";

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="donor-font portal-item group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
          <Icon name={CATEGORY_ICON[need.category] || "heart"} className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-accent-600">{need.category}</p>
          <h3 className="donor-display truncate text-base font-bold text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
            {need.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Icon name="clock" className="h-3 w-3" />
            Posted{" "}
            {new Date(need.createdAt).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:shrink-0">
        <span
          className={`rounded-md px-2.5 py-1 text-xs font-bold ${
            active ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          {need.status || "Active"}
        </span>

        {active && (
          <button
            onClick={() => onComplete(need._id)}
            disabled={updating}
            className="rounded-lg border border-primary-200 px-3.5 py-2 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updating ? "Updating..." : "Mark completed"}
          </button>
        )}
      </div>
    </article>
  );
}

function MyNeeds() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filter, setFilter] = useState("All");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const token = localStorage.getItem("token");

    const load = async () => {
      try {
        const res = await fetch(`${API}/needs/my-needs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to load needs");
          return;
        }

        setNeeds(Array.isArray(data) ? data : []);
      } catch {
        setError("Server error. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const markCompleted = async (id) => {
    const token = localStorage.getItem("token");
    setUpdatingId(id);

    try {
      const res = await fetch(`${API}/needs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "Completed" }),
      });

      if (!res.ok) {
        showToast("error", "Failed to update need.");
        return;
      }

      setNeeds((prev) => prev.map((n) => (n._id === id ? { ...n, status: "Completed" } : n)));
      showToast("success", "Need marked as completed.");
    } catch {
      showToast("error", "Failed to update need.");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(
    () => ({
      All: needs.length,
      Active: needs.filter((n) => n.status === "Active").length,
      Completed: needs.filter((n) => n.status === "Completed").length,
    }),
    [needs]
  );

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = needs.filter((n) => {
      const matchesStatus = filter === "All" || n.status === filter;
      const matchesSearch =
        !q || (n.title || "").toLowerCase().includes(q) || (n.category || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    if (sortBy === "title") list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    else if (sortBy === "oldest") list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [needs, searchText, filter, sortBy]);

  const hasFilters = filter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setFilter("All");
    setSortBy("newest");
  };

  const stats = [
    { icon: "clipboard", label: "Total needs", value: counts.All, note: "All you have posted", tone: "primary" },
    { icon: "clock", label: "Active", value: counts.Active, note: "Open to donors now", tone: "accent" },
    { icon: "checkCircle", label: "Completed", value: counts.Completed, note: "Fully covered", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-10">
          <PageHeader
            backFallback="/ngo/dashboard"
            eyebrow="Your posts"
            title="My needs"
            subtitle="All the needs you have posted so far."
            actions={
              <Link
                to="/ngo/add-need"
                style={ACCENT_BG}
                className="donor-font flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                <Icon name="plus" className="h-4 w-4" />
                Post new need
              </Link>
            }
          />

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          <div className="space-y-6">
            {/* Controls */}
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <SearchInput
                  value={searchText}
                  onChange={setSearchText}
                  placeholder="Search by need title or category"
                  className="flex-1"
                />
                <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
              </div>

              <FilterTabs options={TABS} value={filter} onChange={setFilter} counts={counts} />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={needs.length}
              noun="needs"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            {error && (
              <div className="donor-font rounded-2xl border border-accent-200 bg-accent-50 px-5 py-4 text-sm font-semibold text-accent-700">
                {error}
              </div>
            )}

            {/* List */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-primary-100" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                title={needs.length === 0 ? "No needs posted yet" : "No needs found"}
                text={
                  needs.length === 0
                    ? "Post your first need and donors will be able to respond."
                    : "Try another keyword or status."
                }
                action={
                  needs.length === 0 ? (
                    <Link
                      to="/ngo/add-need"
                      style={ACCENT_BG}
                      className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
                    >
                      Post your first need
                    </Link>
                  ) : (
                    <button
                      onClick={clearFilters}
                      className="donor-font rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      Clear filters
                    </button>
                  )
                }
              />
            ) : (
              <div className="space-y-4">
                {visible.map((need, index) => (
                  <NeedItem
                    key={need._id}
                    need={need}
                    index={index}
                    updating={updatingId === need._id}
                    onComplete={markCompleted}
                  />
                ))}
              </div>
            )}
          </div>

          <FooterBand
            icon="heart"
            title="Keep your needs up to date."
            text="Mark a need as completed once it's fully covered."
            to="/ngo/add-need"
            label="Post a new need"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default MyNeeds;
