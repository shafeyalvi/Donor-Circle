import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import {
  API,
  CATEGORY_ICON,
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
  useToast,
} from "../../components/donor/DonorUI";
import {
  ActionButton,
  ConfirmDialog,
  DataTable,
  StatusBadge,
  TableMessage,
  authHeaders,
  formatDate,
} from "../../components/admin/AdminUI";

const STATUS_TABS = ["All", "Active", "Completed"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A–Z" },
];

function NeedsManagement() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const load = async () => {
      const data = await fetchList(`${API}/needs/all-admin`, authHeaders());
      setNeeds(data);
      setLoading(false);
    };

    load();
  }, []);

  const removeNeed = async (need) => {
    setBusyId(need._id);
    try {
      const res = await fetch(`${API}/needs/${need._id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });

      if (!res.ok) {
        showToast("error", "Failed to remove need.");
        return;
      }

      setNeeds((prev) => prev.filter((n) => n._id !== need._id));
      showToast("success", "Need removed.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setBusyId(null);
      setConfirmTarget(null);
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

  const categoryOptions = useMemo(() => {
    const categories = [...new Set(needs.map((n) => n.category).filter(Boolean))];
    return [
      { value: "All", label: "All categories" },
      ...categories.map((c) => ({ value: c, label: c })),
    ];
  }, [needs]);

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = needs.filter((n) => {
      const matchesStatus = statusFilter === "All" || n.status === statusFilter;
      const matchesCategory = categoryFilter === "All" || n.category === categoryFilter;
      const matchesSearch =
        !q ||
        (n.title || "").toLowerCase().includes(q) ||
        (n.ngo?.ngoName || n.ngo?.name || "").toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesSearch;
    });

    if (sortBy === "title") list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    else if (sortBy === "oldest") list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [needs, searchText, statusFilter, categoryFilter, sortBy]);

  const hasFilters = statusFilter !== "All" || categoryFilter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setSortBy("newest");
  };

  const stats = [
    { icon: "clipboard", label: "Total needs", value: counts.All, note: "All posted needs", tone: "primary" },
    { icon: "clock", label: "Active", value: counts.Active, note: "Open to donors", tone: "accent" },
    { icon: "checkCircle", label: "Completed", value: counts.Completed, note: "Fully covered", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <AdminNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <PageHeader
            backFallback="/admin/dashboard"
            eyebrow="Moderation"
            title="Needs management"
            subtitle="View and moderate all needs posted by NGOs."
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
                  placeholder="Search by need title or NGO name"
                  className="flex-1"
                />
                <SelectField
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  options={categoryOptions}
                  className="md:w-56"
                />
                <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-56" />
              </div>

              <FilterTabs options={STATUS_TABS} value={statusFilter} onChange={setStatusFilter} counts={counts} />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={needs.length}
              noun="needs"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            <DataTable columns={["Need", "Posted by", "Category", "Status", "Posted", "Action"]}>
              {loading && <TableMessage colSpan={6} icon="clock">Loading needs...</TableMessage>}

              {!loading && visible.length === 0 && (
                <TableMessage colSpan={6}>
                  {needs.length === 0 ? "No needs found." : "No needs match your filters."}
                </TableMessage>
              )}

              {!loading &&
                visible.map((need) => (
                  <tr key={need._id} className="group transition-colors duration-200 hover:bg-primary-50/40">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:bg-primary-600 group-hover:text-white">
                          <Icon name={CATEGORY_ICON[need.category] || "heart"} className="h-4 w-4" />
                        </span>
                        <span className="donor-display font-bold text-slate-900">{need.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{need.ngo?.ngoName || need.ngo?.name || "—"}</td>
                    <td className="px-6 py-4 text-slate-600">{need.category || "—"}</td>
                    <td className="px-6 py-4">
                      <StatusBadge tone={need.status === "Active" ? "solid" : "neutral"}>
                        {need.status || "—"}
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(need.createdAt)}</td>
                    <td className="px-6 py-4">
                      <ActionButton
                        tone="danger"
                        disabled={busyId === need._id}
                        onClick={() => setConfirmTarget(need)}
                      >
                        <Icon name="trash" className="h-3.5 w-3.5" />
                        Remove
                      </ActionButton>
                    </td>
                  </tr>
                ))}
            </DataTable>
          </div>

          <FooterBand
            icon="heart"
            title="Keep the feed honest."
            text="Remove needs that are duplicated, misleading or inappropriate."
            to="/admin/ngos"
            label="View NGOs"
          />
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        danger
        title="Remove this need?"
        text="The need will be removed from Donor Circle for everyone. This cannot be undone."
        confirmLabel="Remove need"
        busy={busyId === confirmTarget?._id}
        onConfirm={() => confirmTarget && removeNeed(confirmTarget)}
        onCancel={() => setConfirmTarget(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default NeedsManagement;
