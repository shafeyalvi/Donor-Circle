import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const API = `${API_URL}/api`;
const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  mapPin:
    '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  clipboard:
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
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

const CARD_GRADIENTS = [
  "from-primary-600 via-primary-500 to-primary-400",
  "from-accent-500 via-accent-400 to-accent-300",
  "from-primary-700 via-primary-600 to-accent-500",
  "from-accent-600 via-accent-500 to-primary-500",
];

/* ---------- Helpers ---------- */
const isUrgent = (n) => n.urgent === true || n.priority === "urgent";
const ngoName = (n) => n.ngo?.ngoName || n.ngo?.name || "NGO";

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
      className="portal-item group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10"
    >
      <div className={`relative h-24 bg-gradient-to-br ${gradient}`}>
        <div className="absolute -bottom-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-white text-xl font-bold text-primary-700 shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
          {ngo.name.charAt(0).toUpperCase()}
        </div>

        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary-800 shadow-sm">
          <Icon name="check" className="h-3.5 w-3.5" />
          Verified
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 pt-10">
        <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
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
            <p className="mt-1 text-xl font-bold text-slate-900">{ngo.needs.length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Urgent</p>
            <p className="mt-1 text-xl font-bold text-accent-600">{urgentCount}</p>
          </div>
        </div>

        <button
          onClick={() => onView(ngo.key)}
          className="group/btn mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-primary-600 px-4 py-2.5 text-sm font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white hover:shadow-lg hover:shadow-primary-600/30"
        >
          View profile
          <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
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
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-bold text-primary-700 shadow-lg">
                {ngo.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <h3 className="text-xl font-bold">{ngo.name}</h3>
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
              <Icon name="close" className="h-4 w-4" />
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

          <h4 className="mt-7 text-sm font-bold uppercase tracking-wider text-slate-500">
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
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
                    isUrgent(need) ? "text-white" : "bg-primary-50 text-primary-700"
                  }`}
                  style={isUrgent(need) ? ACCENT_BG : undefined}
                >
                  {isUrgent(need) ? "Urgent" : "Active"}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/donor/needs"
              className="portal-btn flex-1 rounded-lg bg-primary-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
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
                <p className="text-sm font-semibold text-accent-200">Trusted partners</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Verified NGOs
                </h1>
                <p className="mt-2 max-w-xl text-base text-primary-100">
                  Organisations checked by Donor Circle. Learn about each one before you give.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/20"
                  >
                    <p className="text-2xl font-bold">{loading ? "—" : s.value}</p>
                    <p className="mt-0.5 text-xs text-primary-100">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Controls */}
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by NGO name or cause"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none transition-colors focus:border-primary-400"
            >
              <option value="name">Name A–Z</option>
              <option value="most-needs">Most open needs</option>
            </select>
          </section>

          {/* Results count */}
          <p className="-mb-4 text-sm text-slate-500">
            {loading ? "Loading NGOs..." : `Showing ${visibleNgos.length} of ${ngos.length} NGOs`}
          </p>

          {/* Grid */}
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visibleNgos.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-200 bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Icon name="inbox" className="h-8 w-8" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">No NGOs found</h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Try a different name or cause.
              </p>
              <button
                onClick={() => setSearchText("")}
                style={ACCENT_BG}
                className="portal-btn mt-6 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleNgos.map((ngo, index) => (
                <NgoCard key={ngo.key} ngo={ngo} index={index} onView={setSelectedKey} />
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
                <p className="font-bold">Found an NGO you trust?</p>
                <p className="text-sm text-accent-50">See what they need right now and respond.</p>
              </div>
            </div>
            <Link
              to="/donor/needs"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              Browse needs
            </Link>
          </section>
        </div>
      </div>

      {selectedNgo && <NgoModal ngo={selectedNgo} onClose={() => setSelectedKey(null)} />}
    </>
  );
}

export default NGOs;
