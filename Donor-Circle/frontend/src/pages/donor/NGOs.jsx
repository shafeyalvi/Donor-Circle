import DonorNavbar from "../../components/DonorNavbar";

const dummyNGOs = [
  {
    id: 1,
    name: "Hope Foundation",
    category: "Health & Blood Donation",
    description: "Working since 2010 to provide blood and medical support to patients across Sindh.",
  },
  {
    id: 2,
    name: "Care Welfare Trust",
    category: "Relief & Clothing",
    description: "Providing clothes and shelter support to flood and disaster affected families.",
  },
  {
    id: 3,
    name: "Bright Future NGO",
    category: "Education",
    description: "Supporting underprivileged children with school supplies and educational resources.",
  },
];

function NGOs() {
  return (
    <>
      <DonorNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-slate-900">Verified NGOs</h1>
        <p className="mt-2 text-slate-500">
          Browse organizations verified by Donor Circle.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dummyNGOs.map((ngo) => (
            <div
              key={ngo.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏢</span>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                  ✓ Verified
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-slate-900">
                {ngo.name}
              </h3>

              <p className="mt-1 text-sm font-semibold text-primary-600">
                {ngo.category}
              </p>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {ngo.description}
              </p>

              <button className="mt-4 w-full rounded-xl border border-primary-600 px-4 py-2 font-semibold text-primary-600 hover:bg-primary-50">
                View Profile
              </button>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default NGOs;