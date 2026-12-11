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

const FILTERS = ["All", "Active", "Blocked"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name A–Z" },
];

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filter, setFilter] = useState("All");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const load = async () => {
      const data = await fetchList(`${API}/admin/users`, authHeaders());
      setUsers(data);
      setLoading(false);
    };

    load();
  }, []);

  const toggleBlock = async (user) => {
    setBusyId(user._id);
    try {
      const res = await fetch(`${API}/admin/users/${user._id}/toggle-block`, {
        method: "PUT",
        headers: authHeaders(),
      });

      if (!res.ok) {
        showToast("error", "Failed to update user.");
        return;
      }

      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isBlocked: !u.isBlocked } : u)));
      showToast("success", user.isBlocked ? "Donor unblocked." : "Donor blocked.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setBusyId(null);
      setConfirmTarget(null);
    }
  };

  const counts = useMemo(
    () => ({
      All: users.length,
      Active: users.filter((u) => !u.isBlocked).length,
      Blocked: users.filter((u) => u.isBlocked).length,
    }),
    [users]
  );

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = users.filter((u) => {
      const matchesStatus = filter === "All" || (filter === "Blocked" ? u.isBlocked : !u.isBlocked);
      const matchesSearch =
        !q || (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    if (sortBy === "name") list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [users, searchText, filter, sortBy]);

  const hasFilters = filter !== "All" || searchText.trim() !== "";

  const clearFilters = () => {
    setSearchText("");
    setFilter("All");
    setSortBy("newest");
  };

  const stats = [
    { icon: "users", label: "Total donors", value: counts.All, note: "Registered accounts", tone: "primary" },
    { icon: "check", label: "Active", value: counts.Active, note: "Can use the platform", tone: "primary" },
    { icon: "alert", label: "Blocked", value: counts.Blocked, note: "Access paused", tone: "accent" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <AdminNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <PageHeader
            backFallback="/admin/dashboard"
            eyebrow="Donor accounts"
            title="Users management"
            subtitle="View and manage all registered donors."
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
                  placeholder="Search by name or email"
                  className="flex-1"
                />
                <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
              </div>

              <FilterTabs options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={users.length}
              noun="donors"
              hasFilters={hasFilters}
              onClear={clearFilters}
            />

            <DataTable columns={["Donor", "Email", "Role", "Status", "Joined", "Action"]}>
              {loading && <TableMessage colSpan={6} icon="clock">Loading donors...</TableMessage>}

              {!loading && visible.length === 0 && (
                <TableMessage colSpan={6}>
                  {users.length === 0 ? "No donors found." : "No donors match your filters."}
                </TableMessage>
              )}

              {!loading &&
                visible.map((user) => (
                  <tr key={user._id} className="group transition-colors duration-200 hover:bg-primary-50/40">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name || "D"} />
                        <span className="donor-display font-bold text-slate-900">{user.name || "Donor"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{user.email || "—"}</td>
                    <td className="px-6 py-4">
                      <StatusBadge tone="neutral" icon="user">
                        Donor
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge
                        tone={user.isBlocked ? "danger" : "success"}
                        icon={user.isBlocked ? "alert" : "check"}
                      >
                        {user.isBlocked ? "Blocked" : "Active"}
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <ActionButton
                        tone={user.isBlocked ? "primary" : "danger"}
                        disabled={busyId === user._id}
                        onClick={() => setConfirmTarget(user)}
                      >
                        {user.isBlocked ? "Unblock" : "Block"}
                      </ActionButton>
                    </td>
                  </tr>
                ))}
            </DataTable>
          </div>

          <FooterBand
            icon="heart"
            title="Protect the donor community."
            text="Block accounts only when they break the platform's rules."
            to="/admin/needs"
            label="Review needs"
          />
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        danger={!confirmTarget?.isBlocked}
        title={confirmTarget?.isBlocked ? "Unblock this donor?" : "Block this donor?"}
        text="Blocked donors lose access to Donor Circle until you unblock them."
        confirmLabel={confirmTarget?.isBlocked ? "Unblock" : "Block"}
        busy={busyId === confirmTarget?._id}
        onConfirm={() => confirmTarget && toggleBlock(confirmTarget)}
        onCancel={() => setConfirmTarget(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default Users;
