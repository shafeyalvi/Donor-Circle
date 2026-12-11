import { useEffect, useMemo, useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  API,
  CATEGORY_ICON,
  EmptyState,
  FilterTabs,
  FooterBand,
  Icon,
  PageHeader,
  StatCard,
  fetchList,
} from "../../components/donor/DonorUI";

const STEPS = ["Pending", "Accepted", "Completed"];
const TABS = ["All", "Pending", "Accepted", "Completed"];

const statusIndex = (s) => {
  const i = STEPS.indexOf(s);
  return i === -1 ? 0 : i;
};

const statusBadge = (s) => {
  if (s === "Accepted") return "text-white";
  if (s === "Completed") return "bg-primary-600 text-white";
  return "bg-slate-100 text-slate-600";
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";

/* ---------- Progress stepper ---------- */
function Stepper({ status }) {
  const current = statusIndex(status);

  return (
    <div className="donor-font flex items-center">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-500 ${
                  done
                    ? "border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/30"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {done && i < current ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span
                className={`mt-1.5 whitespace-nowrap text-[11px] font-semibold ${
                  done ? "text-primary-700" : "text-slate-400"
                }`}
              >
                {step}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <span className="mx-2 mb-5 h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className={`block h-full origin-left bg-gradient-to-r from-primary-400 to-primary-600 transition-transform duration-700 ${
                    i < current ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Response card ---------- */
function ResponseCard({ res, index }) {
  const status = res.status || "Pending";
  const accepted = status === "Accepted";
  const categoryIcon = CATEGORY_ICON[res.need?.category] || "clipboard";
  const phone = res.ngo?.phone;
  const email = res.ngo?.email;

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className="donor-font portal-item group relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl sm:flex-row sm:items-start"
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100 ${
          accepted ? "bg-accent-500" : "bg-primary-500"
        }`}
      />

      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
        <Icon name={categoryIcon} className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-accent-600">{res.need?.category || "Need"}</span>
          <span
            style={accepted ? ACCENT_BG : undefined}
            className={`rounded-md px-2.5 py-1 text-xs font-bold ${statusBadge(status)}`}
          >
            {status}
          </span>
        </div>

        <h3 className="donor-display mt-1.5 text-base font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
          {res.need?.title || "Untitled need"}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <Icon name="building" className="h-3.5 w-3.5" />
          <span className="font-semibold text-primary-800">
            {res.ngo?.ngoName || res.ngo?.name || "NGO"}
          </span>
        </p>

        <div className="mt-5">
          <Stepper status={status} />
        </div>

        {accepted && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-2 rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
              >
                <Icon name="phone" className="h-3.5 w-3.5" />
                Call NGO
              </a>
            ) : (
              <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400">
                <Icon name="phone" className="h-3.5 w-3.5" />
                No phone listed
              </span>
            )}

            {email ? (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 rounded-lg border border-primary-200 px-3.5 py-2 text-xs font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-600 hover:text-white hover:shadow-md"
              >
                <Icon name="mail" className="h-3.5 w-3.5" />
                Email NGO
              </a>
            ) : (
              <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400">
                <Icon name="mail" className="h-3.5 w-3.5" />
                No email listed
              </span>
            )}
          </div>
        )}

        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Icon name="clock" className="h-3 w-3" />
          {formatDate(res.createdAt)}
        </p>
      </div>
    </article>
  );
}

/* ---------- Page ---------- */
function Activity() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const data = await fetchList(`${API}/responses/my-responses`, headers);
      setResponses(data);
      setLoading(false);
    };

    load();
  }, []);

  const counts = useMemo(() => {
    const c = { All: responses.length, Pending: 0, Accepted: 0, Completed: 0 };
    responses.forEach((r) => {
      const s = r.status || "Pending";
      if (c[s] !== undefined) c[s]++;
    });
    return c;
  }, [responses]);

  const visible = useMemo(() => {
    const list = filter === "All" ? responses : responses.filter((r) => (r.status || "Pending") === filter);
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [responses, filter]);

  const stats = [
    { icon: "handshake", label: "Total offers", value: counts.All, note: "All your responses", tone: "primary" },
    { icon: "check", label: "Accepted", value: counts.Accepted, note: "NGO confirmed your offer", tone: "accent" },
    { icon: "checkCircle", label: "Completed", value: counts.Completed, note: "Delivered and closed", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-10">
          <PageHeader
            eyebrow="Your giving"
            title="My responses"
            subtitle="Track the needs you responded to and see where each one stands."
          />

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Filters */}
          <section>
            <FilterTabs options={TABS} value={filter} onChange={setFilter} counts={counts} />
          </section>

          {/* List */}
          {loading ? (
            <div className="space-y-5">
              {[1, 2].map((i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-primary-100" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              title={filter === "All" ? "No responses yet" : `No ${filter.toLowerCase()} responses`}
              text={
                filter === "All"
                  ? "Once you offer help on a need, it will show up here."
                  : "Try another status to see your other responses."
              }
              action={
                <>
                  {filter !== "All" && (
                    <button
                      onClick={() => setFilter("All")}
                      className="donor-font rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      Show all
                    </button>
                  )}
                  <a
                    href="/donor/needs"
                    style={ACCENT_BG}
                    className="donor-font rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg"
                  >
                    Browse needs
                  </a>
                </>
              }
            />
          ) : (
            <div className="space-y-5">
              {visible.map((res, index) => (
                <ResponseCard key={res._id} res={res} index={index} />
              ))}
            </div>
          )}

          <FooterBand
            title="Keep the momentum going."
            text="Find another need you can help with today."
            to="/donor/needs"
            label="Browse needs"
          />
        </div>
      </div>
    </div>
  );
}

export default Activity;
