import { Link } from "react-router-dom";

const ICON_PATHS = {
  clock: "M12 3a9 9 0 110 18 9 9 0 010-18zM12 7v5l3 2",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function PendingApproval() {
  return (
    <div className="donor-font flex min-h-screen items-center justify-center bg-slate-50 px-4 pb-16 pt-28 sm:px-6">
      <div className="portal-page w-full max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-md"
          style={{ backgroundColor: "var(--color-accent-400)" }}
        >
          <Icon name="clock" className="h-8 w-8" />
        </div>

        <h1 className="donor-display mt-6 text-2xl font-extrabold text-slate-900">
          Verification Pending
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          Your NGO registration is under review by the Donor Circle admin team.
          You'll be able to access your dashboard once your organization is
          verified.
        </p>

        <Link
          to="/"
          className="group mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
        >
          Back to Home
          <Icon name="arrow" className="h-5 w-5 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

export default PendingApproval;
