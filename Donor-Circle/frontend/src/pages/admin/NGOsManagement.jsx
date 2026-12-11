import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import {
  API,
  FilterTabs,
  FooterBand,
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
  Avatar,
  ConfirmDialog,
  DataTable,
  StatusBadge,
  TableMessage,
  authHeaders,
  formatDate,
} from "../../components/admin/AdminUI";

const FILTERS = ["All", "Verified", "Suspended"];

const SORT_OPTIONS = [
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest first" },
];

function NGOsManagement() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [filter, setFilter] = useState("All");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const load = async () => {
      const data = await fetchList(`${API}/admin/ngos`, authHeaders());
      setNgos(data);
      setLoading(false);
    };

    load();
  }, []);

  const toggleSuspend = async (ngo) => {
    setBusyId(ngo._id);
    try {
      const res = await fetch(`${API}/admin/ngos/${ngo._id}/toggle-suspend`, {
        method: "PUT",
        headers: authHeaders(),
      });

      if (!res.ok) {
        showToast("error", "Failed to update NGO.");
        return;
      }

      setNgos((prev) => prev.map((n) => (n._id === ngo._id ? { ...n, isBlocked: !n.isBlocked } : n)));
      showToast("success", ngo.isBlocked ? "NGO unsuspended." : "NGO suspended.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setBusyId(null);
      setConfirmTarget(null);
    }
  };

  const counts = useMemo(
    () => ({
      All: ngos.length,
      Verified: ngos.filter((n) => !n.isBlocked).length,
      Suspended: ngos.filter((n) => n.isBlocked).length,
    }),
    [ngos]
  );

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = ngos.filter((n) => {
      const matchesStatus =
        filter === "All" || (filter === "Suspended" ? n.isBlocked : !n.isBlocked);
      const name = n.ngoName || n.name || "";
      const matchesSearch =
        !q || name.toLowerCase().includes(q) || (n.email || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    if (sortBy === "newest") list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else list.sort((a, b) => (a.ngoName || a.name || "").localeCompare(b.ngoName || b.name || ""));

    return list;
  }, [ngos, searchText, filter, sortBy]);

  const hasFilters = filter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setFilter("All");
    setSortBy("name");
  };

  const stats = [
    { icon: "shield", label: "Verified NGOs", value: counts.Verified, note: "Active on the platform", tone: "primary" },
    { icon: "alert", label: "Suspended", value: counts.Suspended, note: "Access paused", tone: "accent" },
    { icon: "clipboard", label: "Total NGOs", value: counts.All, note: "All accounts", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <AdminNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <PageHeader
            backFallback="/admin/dashboard"
            eyebrow="Organisations"
            title="NGOs management"
            subtitle="View and manage all verified NGOs on the platform."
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
                  placeholder="Search by NGO name or email"
                  className="flex-1"
                />
                <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
              </div>

              <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={ngos.length}
              noun="NGOs"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            <DataTable columns={["NGO", "Email", "Status", "Joined", "Action"]}>
              {loading && <TableMessage colSpan={5} icon="clock">Loading NGOs...</TableMessage>}

              {!loading && visible.length === 0 && (
                <TableMessage colSpan={5}>
                  {ngos.length === 0 ? "No verified NGOs found." : "No NGOs match your filters."}
                </TableMessage>
              )}

              {!loading &&
                visible.map((ngo) => {
                  const name = ngo.ngoName || ngo.name || "NGO";
                  return (
                    <tr key={ngo._id} className="group transition-colors duration-200 hover:bg-primary-50/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={name} />
                          <span className="donor-display font-bold text-slate-900">{name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{ngo.email || "—"}</td>
                      <td className="px-6 py-4">
                        <StatusBadge
                          tone={ngo.isBlocked ? "danger" : "success"}
                          icon={ngo.isBlocked ? "alert" : "check"}
                        >
                          {ngo.isBlocked ? "Suspended" : "Verified"}
                        </StatusBadge>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(ngo.createdAt)}</td>
                      <td className="px-6 py-4">
                        <ActionButton
                          tone={ngo.isBlocked ? "primary" : "danger"}
                          disabled={busyId === ngo._id}
                          onClick={() => setConfirmTarget(ngo)}
                        >
                          {ngo.isBlocked ? "Unsuspend" : "Suspend"}
                        </ActionButton>
                      </td>
                    </tr>
                  );
                })}
            </DataTable>
          </div>

          <FooterBand
            icon="heart"
            title="Keep verified NGOs accountable."
            text="Suspend an NGO if it stops meeting the platform's standards."
            to="/admin/ngo-requests"
            label="Review requests"
          />
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        danger={!confirmTarget?.isBlocked}
        title={confirmTarget?.isBlocked ? "Unsuspend this NGO?" : "Suspend this NGO?"}
        text="This changes the NGO's access to Donor Circle. You can reverse it at any time."
        confirmLabel={confirmTarget?.isBlocked ? "Unsuspend" : "Suspend"}
        busy={busyId === confirmTarget?._id}
        onConfirm={() => confirmTarget && toggleSuspend(confirmTarget)}
        onCancel={() => setConfirmTarget(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default NGOsManagement;
