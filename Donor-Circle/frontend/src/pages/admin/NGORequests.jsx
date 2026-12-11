import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import { fileUrl } from "../../config";
import {
  API,
  EmptyState,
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
import {
  ActionButton,
  Avatar,
  ConfirmDialog,
  StatusBadge,
  authHeaders,
} from "../../components/admin/AdminUI";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
];

function InfoItem({ icon, label, value, className = "" }) {
  return (
    <div className={`rounded-xl bg-slate-50 px-4 py-3 ${className}`}>
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <Icon name={icon} className="h-3 w-3" />
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "N/A"}</p>
    </div>
  );
}

function RequestCard({ req, index, busy, onApprove, onReject }) {
  const name = req.ngoName || req.name || "NGO";
  const docs = req.documents || [];

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="donor-font portal-item group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={name} />
          <div className="min-w-0">
            <h3 className="donor-display truncate text-base font-bold text-slate-900">{name}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <Icon name="mail" className="h-3.5 w-3.5" />
              {req.email || "No email"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <StatusBadge tone="neutral" icon="clock">
            Pending review
          </StatusBadge>
          <span className="text-xs text-slate-400">Submitted {timeAgo(req.createdAt)}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <InfoItem icon="clipboard" label="Registration no." value={req.registrationNumber} />
        <InfoItem icon="phone" label="Phone" value={req.phone} />
        <InfoItem icon="mapPin" label="Address" value={req.address} className="sm:col-span-2" />
      </div>

      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Verification documents</p>

        {docs.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No documents uploaded.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {docs.map((doc) => (
              <a
                key={doc._id || doc.fileName}
                href={fileUrl(doc.fileName)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg border border-primary-100 bg-primary-50/60 px-3 py-2 text-xs font-semibold text-primary-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
              >
                <Icon name="clipboard" className="h-3.5 w-3.5" />
                {doc.originalName || "Document"}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <ActionButton tone="danger" disabled={busy} onClick={onReject}>
          Reject
        </ActionButton>
        <ActionButton tone="solid" disabled={busy} onClick={onApprove}>
          <Icon name="check" className="h-3.5 w-3.5" />
          {busy ? "Working..." : "Approve"}
        </ActionButton>
      </div>
    </article>
  );
}

function NGORequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [toast, showToast] = useToast();

  useEffect(() => {
    const load = async () => {
      const data = await fetchList(`${API}/admin/ngo-requests`, authHeaders());
      setRequests(data);
      setLoading(false);
    };

    load();
  }, []);

  // action is "approve" or "reject"
  const decide = async (id, action) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API}/admin/ngo-requests/${id}/${action}`, {
        method: "PUT",
        headers: authHeaders(),
      });

      if (!res.ok) {
        showToast("error", `Failed to ${action} NGO.`);
        return false;
      }

      setRequests((prev) => prev.filter((r) => r._id !== id));
      showToast("success", action === "approve" ? "NGO approved." : "NGO request rejected.");
      return true;
    } catch {
      showToast("error", "Server error. Please try again.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    const ok = await decide(rejectTarget._id, "reject");
    if (ok) setRejectTarget(null);
  };

  const visible = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = requests.filter((r) => {
      if (!q) return true;
      return [r.ngoName, r.name, r.email, r.registrationNumber].some((v) =>
        (v || "").toLowerCase().includes(q)
      );
    });

    const nameOf = (r) => r.ngoName || r.name || "";

    if (sortBy === "name") list.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    else if (sortBy === "oldest") list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return list;
  }, [requests, searchText, sortBy]);

  const docsTotal = requests.reduce((sum, r) => sum + (r.documents?.length || 0), 0);
  const missingDocs = requests.filter((r) => !r.documents?.length).length;

  const stats = [
    { icon: "clock", label: "Pending requests", value: requests.length, note: "Waiting for review", tone: "accent" },
    { icon: "clipboard", label: "Documents to check", value: docsTotal, note: "Across all requests", tone: "primary" },
    { icon: "alert", label: "Missing documents", value: missingDocs, note: "May need follow-up", tone: "accent" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <AdminNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-10">
          <PageHeader
            backFallback="/admin/dashboard"
            eyebrow="Verification"
            title="NGO requests"
            subtitle="Review each registration and approve or reject it."
          />

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          <div className="space-y-6">
            {/* Controls */}
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:flex-row md:items-center">
              <SearchInput
                value={searchText}
                onChange={setSearchText}
                placeholder="Search by NGO name, email or registration number"
                className="flex-1"
              />
              <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
            </div>

            <ResultsBar
              loading={loading}
              shown={visible.length}
              total={requests.length}
              noun="requests"
              hasFilters={searchText.trim() !== ""}
              onClear={() => setSearchText("")}
            />

            {/* Cards */}
            {loading ? (
              <div className="grid gap-6 lg:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-primary-100" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                icon="check"
                title={requests.length === 0 ? "No pending requests" : "No requests found"}
                text={
                  requests.length === 0
                    ? "All NGO registrations have been reviewed."
                    : "Try a different name, email or registration number."
                }
              />
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                {visible.map((req, index) => (
                  <RequestCard
                    key={req._id}
                    req={req}
                    index={index}
                    busy={busyId === req._id}
                    onApprove={() => decide(req._id, "approve")}
                    onReject={() => setRejectTarget(req)}
                  />
                ))}
              </div>
            )}
          </div>

          <FooterBand
            icon="heart"
            title="Fast reviews build trust."
            text="Approved NGOs can start posting needs straight away."
            to="/admin/ngos"
            label="View verified NGOs"
          />
        </div>
      </div>

      <ConfirmDialog
        open={!!rejectTarget}
        danger
        title="Reject this NGO request?"
        text="The request will be removed from the review queue."
        confirmLabel="Reject request"
        busy={busyId === rejectTarget?._id}
        onConfirm={confirmReject}
        onCancel={() => setRejectTarget(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default NGORequests;
