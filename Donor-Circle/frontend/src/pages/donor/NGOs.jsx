import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  API,
  EmptyState,
  FooterBand,
  Icon,
  PageHeader,
  ResultsBar,
  SearchInput,
  SelectField,
  fetchList,
  isUrgent,
  ngoName,
} from "../../components/donor/DonorUI";

const CARD_GRADIENTS = [
  "from-primary-600 via-primary-500 to-primary-400",
  "from-accent-500 via-accent-400 to-accent-300",
  "from-primary-700 via-primary-600 to-accent-500",
  "from-accent-600 via-accent-500 to-primary-500",
];

const SORT_OPTIONS = [
  { value: "name", label: "Name A–Z" },
  { value: "most-needs", label: "Most open needs" },
];

const mostCommon = (items) => {
  const counts = {};
  items.filter(Boolean).forEach((i) => {
    counts[i] = (counts[i] || 0) + 1;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : "Verified partner";
};

// Merge NGOs from the API with NGOs found in the needs list
const buildNgos = (needs, apiNgos) => {
  const map = new Map();

  apiNgos.forEach((o) => {
    const key = o._id || o.ngoName || o.name;
    map.set(key, {
      key,
      name: o.ngoName || o.name || "NGO",
      description: o.description || "",
      location: o.city || o.location || "",
      category: o.category || "",
      needs: [],
    });
  });

  needs.forEach((n) => {
    const key = n.ngo?._id || n.ngo?.ngoName || n.ngo?.name;
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: ngoName(n),
        description: n.ngo?.description || "",
        location: n.ngo?.city || n.ngo?.location || "",
        category: "",
        needs: [],
      });
    }
    map.get(key).needs.push(n);
  });

  return [...map.values()].map((o) => ({
    ...o,
    category: o.category || mostCommon(o.needs.map((n) => n.category)),
  }));
};

/* ---------- NGO card ---------- */
function NgoCard({ ngo, index, onView }) {
  const urgentCount = ngo.needs.filter(isUrgent).length;
  const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="donor-font portal-item group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10"
    >
      <div className={`relative h-24 bg-gradient-to-br ${gradient}`}>
        <div className="donor-display absolute -bottom-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-white text-xl font-bold text-primary-700 shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
          {ngo.name.charAt(0).toUpperCase()}
        </div>

        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary-800 shadow-sm">
          <Icon name="check" className="h-3.5 w-3.5" />
          Verified
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 pt-10">
        <h3 className="donor-display text-lg font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {ngo.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-accent-600">{ngo.category}</p>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
          {ngo.description || "A verified partner posting real needs on Donor Circle."}
        </p>

        {ngo.location && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <Icon name="mapPin" className="h-3.5 w-3.5" />
            {ngo.location}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
          <div>
            <p className="text-xs text-slate-400">Open needs</p>
            <p className="donor-display mt-1 text-xl font-bold text-slate-900">{ngo.needs.length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Urgent</p>
            <p className="donor-display mt-1 text-xl font-bold text-accent-600">{urgentCount}</p>
          </div>
        </div>

        <button
          onClick={() => onView(ngo.key)}
          className="group/btn mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-primary-600 px-4 py-2.5 text-sm font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white hover:shadow-lg hover:shadow-primary-600/30"
        >
          View profile
          <Icon
            name="arrowRight"
            className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
          />
        </button>
      </div>
    </article>
  );
}

/* ---------- Profile modal ---------- */
function NgoModal({ ngo, onClose }) {
  return (
    <div
      onClick={onClose}
      className="donor-font fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="portal-item max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        {/* Modal header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent-500/30 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="donor-display flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-bold text-primary-700 shadow-lg">
                {ngo.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <h3 className="donor-display text-xl font-bold">{ngo.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-100">
                  <Icon name="shield" className="h-4 w-4" />
                  Verified by Donor Circle
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 transition-all duration-200 hover:rotate-90 hover:bg-white/25"
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal body */}
        <div className="p-7">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700">
              {ngo.category}
            </span>
            {ngo.location && (
              <span className="flex items-center gap-1 rounded-md bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                <Icon name="mapPin" className="h-3.5 w-3.5" />
                {ngo.location}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-slate-600">
            {ngo.description || "A verified partner posting real needs on Donor Circle."}
          </p>

          <h4 className="donor-display mt-7 text-sm font-bold uppercase tracking-wider text-slate-500">
            Open needs ({ngo.needs.length})
          </h4>

          <div className="mt-3 space-y-2">
            {ngo.needs.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                No open needs right now.
              </p>
            )}

            {ngo.needs.map((need) => (
              <div
                key={need._id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{need.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{need.category}</p>
                </div>
                <span
                  style={isUrgent(need) ? ACCENT_BG : undefined}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
                    isUrgent(need) ? "text-white" : "bg-primary-50 text-primary-700"
                  }`}
                >
                  {isUrgent(need) ? "Urgent" : "Active"}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/donor/needs"
              className="flex-1 rounded-lg bg-primary-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
            >
              Browse needs
            </Link>
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
function NGOs() {
  const [needs, setNeeds] = useState([]);
  const [apiNgos, setApiNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const [n, o] = await Promise.all([
        fetchList(`${API}/needs`, headers),
        fetchList(`${API}/ngos`, headers),
      ]);
      setNeeds(n);
      setApiNgos(o);
      setLoading(false);
    };

    load();
  }, []);

  // Close the modal with Escape
  useEffect(() => {
    if (!selectedKey) return;
    const onKey = (e) => e.key === "Escape" && setSelectedKey(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedKey]);

  const ngos = useMemo(() => buildNgos(needs, apiNgos), [needs, apiNgos]);

  const visibleNgos = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const list = ngos.filter(
      (o) =>
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
    );

    if (sortBy === "most-needs") list.sort((a, b) => b.needs.length - a.needs.length);
    else list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [ngos, searchText, sortBy]);

  const selectedNgo = ngos.find((o) => o.key === selectedKey) || null;
  const totalNeeds = needs.length;
  const urgentTotal = needs.filter(isUrgent).length;

  const stats = [
    { icon: "shield", label: "Verified NGOs", value: ngos.length },
    { icon: "clipboard", label: "Open needs", value: totalNeeds },
    { icon: "alert", label: "Urgent now", value: urgentTotal },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <PageHeader
            eyebrow="Trusted partners"
            title="Verified NGOs"
            subtitle="Organisations checked by Donor Circle. Learn about each one before you give."
            actions={
              <div className="grid grid-cols-3 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/20"
                  >
                    <p className="donor-display text-2xl font-bold">{loading ? "—" : s.value}</p>
                    <p className="mt-0.5 text-xs text-primary-100">{s.label}</p>
                  </div>
                ))}
              </div>
            }
          />

          <div className="space-y-6">
            {/* Controls */}
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:flex-row md:items-center">
              <SearchInput
                value={searchText}
                onChange={setSearchText}
                placeholder="Search by NGO name or cause"
                className="flex-1"
              />
              <SelectField value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} className="md:w-64" />
            </div>

            <ResultsBar
              loading={loading}
              shown={visibleNgos.length}
              total={ngos.length}
              noun="NGOs"
              hasFilters={searchText.trim() !== ""}
              onClear={() => setSearchText("")}
            />

            {/* Grid */}
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-primary-100" />
                ))}
              </div>
            ) : visibleNgos.length === 0 ? (
              <EmptyState
                title="No NGOs found"
                text="Try a different name or cause."
                action={
                  <button
                    onClick={() => setSearchText("")}
                    style={ACCENT_BG}
                    className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
                  >
                    Clear search
                  </button>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visibleNgos.map((ngo, index) => (
                  <NgoCard key={ngo.key} ngo={ngo} index={index} onView={setSelectedKey} />
                ))}
              </div>
            )}
          </div>

          <FooterBand
            title="Found an NGO you trust?"
            text="See what they need right now and respond."
            to="/donor/needs"
            label="Browse needs"
          />
        </div>
      </div>

      {selectedNgo && <NgoModal ngo={selectedNgo} onClose={() => setSelectedKey(null)} />}
    </div>
  );
}

export default NGOs;
