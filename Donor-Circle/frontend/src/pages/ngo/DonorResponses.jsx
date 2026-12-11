import { useEffect, useMemo, useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import {
  ACCENT_BG,
  API,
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
  fetchList,
  timeAgo,
  useToast,
} from "../../components/donor/DonorUI";

const TABS = ["All", "Pending", "Accepted", "Completed"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "donor", label: "Donor name A–Z" },
];

function ResponseCard({ res, index, updating, onAccept }) {
  const status = res.status || "Pending";
  const pending = status === "Pending";
  const donorName = res.donor?.name || "Donor";
  const initial = donorName.charAt(0).toUpperCase();
  const phone = res.donor?.phone;
  const email = res.donor?.email;

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="donor-font portal-item group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg"
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100 ${
          pending ? "bg-accent-500" : "bg-primary-500"
        }`}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="donor-display flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
            {initial}
          </span>
          <div className="min-w-0">
            <h3 className="donor-display truncate text-base font-bold text-slate-900">{donorName}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Icon name="clock" className="h-3 w-3" />
              {timeAgo(res.createdAt)}
            </p>
          </div>
        </div>

        <span
          style={status === "Accepted" ? ACCENT_BG : undefined}
          className={`w-fit shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
            status === "Accepted"
              ? "text-white"
              : status === "Completed"
              ? "bg-primary-600 text-white"
              : "bg-accent-100 text-accent-700"
          }`}
        >
          {status}
        </span>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-primary-700">
        <Icon name="clipboard" className="h-4 w-4" />
        Re: {res.need?.title || "Need"}
      </p>

      {res.message && (
        <blockquote className="mt-3 rounded-xl border-l-4 border-primary-300 bg-primary-50/50 px-4 py-3 text-sm leading-6 text-slate-600">
          {res.message}
        </blockquote>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-100 hover:shadow-sm"
          >
            <Icon name="phone" className="h-3.5 w-3.5" />
            {phone}
          </a>
        )}

        {email && (
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-100 hover:shadow-sm"
          >
            <Icon name="mail" className="h-3.5 w-3.5" />
            {email}
          </a>
        )}

        {!phone && !email && <span className="text-xs text-slate-400">No contact details shared.</span>}
      </div>

      <div className="mt-5 flex items-center justify-end border-t border-slate-100 pt-4">
        {pending ? (
          <button
            onClick={() => onAccept(res._id)}
            disabled={updating}
            style={ACCENT_BG}
            className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updating ? "Accepting..." : "Accept offer"}
          </button>
        ) : (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-primary-600">
            <Icon name="check" className="h-3.5 w-3.5" />
            {status === "Accepted" ? "Offer accepted" : "Completed"}
          </span>
        )}
      </div>
    </article>
  );
}

function DonorResponses() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filter, setFilter] = useState("All");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const data = await fetchList(`${API}/responses/ngo`, headers);
      setResponses(data);
      setLoading(false);
    };

    load();
  }, []);

  const acceptResponse = async (id) => {
    const token = localStorage.getItem("token");
    setUpdatingId(id);

    try {
      const res = await fetch(`${API}/responses/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "Accepted" }),
      });

      if (!res.ok) {
        showToast("error", "Failed to update response.");
        return;
      }

      setResponses((prev) => prev.map((r) => (r._id === id ? { ...r, status: "Accepted" } : r)));
      showToast("success", "Offer accepted.");
    } catch {
      showToast("error", "Failed to update response.");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const c = { All: responses.length, Pending: 0, Accepted: 0, Completed: 0 };
    responses.forEach((r) => {
      const s = r.status || "Pending";
      if (c[s] !== undefined) c[s]++;
    });
    return c;
  }, [responses]);

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = responses.filter((r) => {
      const matchesStatus = filter === "All" || (r.status || "Pending") === filter;
      const matchesSearch =
        !q ||
        (r.donor?.name || "").toLowerCase().includes(q) ||
        (r.need?.title || "").toLowerCase().includes(q) ||
        (r.message || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    if (sortBy === "donor") list.sort((a, b) => (a.donor?.name || "").localeCompare(b.donor?.name || ""));
    else if (sortBy === "oldest") list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [responses, searchText, filter, sortBy]);

  const hasFilters = filter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setFilter("All");
    setSortBy("newest");
  };

  const stats = [
    { icon: "handshake", label: "Total responses", value: counts.All, note: "From donors", tone: "primary" },
    { icon: "clock", label: "Pending", value: counts.Pending, note: "Waiting for your reply", tone: "accent" },
    { icon: "check", label: "Accepted", value: counts.Accepted, note: "Offers you accepted", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-10">
          <PageHeader
            backFallback="/ngo/dashboard"
            eyebrow="Donor offers"
            title="Donor responses"
            subtitle="Donors who responded to your posted needs."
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
                  placeholder="Search by donor, need or message"
                  className="flex-1"
                />
                <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
              </div>

              <FilterTabs options={TABS} value={filter} onChange={setFilter} counts={counts} />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={responses.length}
              noun="responses"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            {/* List */}
            {loading ? (
              <div className="space-y-5">
                {[1, 2].map((i) => (
                  <div key={i} className="h-52 animate-pulse rounded-2xl bg-primary-100" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                title={responses.length === 0 ? "No responses yet" : "No responses found"}
                text={
                  responses.length === 0
                    ? "When donors offer help on your needs, they will show up here."
                    : "Try another keyword or status."
                }
                action={
                  responses.length > 0 && (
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
              <div className="space-y-5">
                {visible.map((res, index) => (
                  <ResponseCard
                    key={res._id}
                    res={res}
                    index={index}
                    updating={updatingId === res._id}
                    onAccept={acceptResponse}
                  />
                ))}
              </div>
            )}
          </div>

          <FooterBand
            icon="heart"
            title="Need more donors?"
            text="Post a new need to reach donors who want to help."
            to="/ngo/add-need"
            label="Post a need"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default DonorResponses;
