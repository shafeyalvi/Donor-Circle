import { Link } from "react-router-dom";

function PendingApproval() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bgsoft px-6">
      <div className="max-w-md rounded-3xl bg-white p-10 text-center shadow-xl">

       

        <h1 className="mt-6 text-2xl font-black text-accent-500">
          Verification Pending
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          Your NGO registration is under review by the Donor Circle admin
          team. You'll be able to access your dashboard once your
          organization is verified.
        </p>

        <Link
          to="/"
          className="mt-8 inline-block rounded-xl bg-primary-600 px-6 py-3 font-bold text-white hover:bg-primary-700"
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default PendingApproval;