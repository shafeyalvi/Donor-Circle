import DonorNavbar from "../../components/DonorNavbar";

const dummyNeeds = [
  {
    id: 1,
    ngoName: "Hope Foundation",
    title: "Blood Needed for Patient",
    category: "Blood",
    description: "Urgent need of O+ blood for a patient in Karachi.",
  },
  {
    id: 2,
    ngoName: "Care Welfare Trust",
    title: "Winter Clothes for Families",
    category: "Clothes",
    description: "Collecting warm clothes for flood-affected families.",
  },
  {
    id: 3,
    ngoName: "Bright Future NGO",
    title: "School Supplies for Kids",
    category: "Education",
    description: "Need notebooks, bags and stationery for 50 children.",
  },
];

function Needs() {
  return (
    <>
      <DonorNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-slate-900">Donation Needs</h1>
        <p className="mt-2 text-slate-500">
          Browse active needs posted by verified NGOs.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dummyNeeds.map((need) => (
            <div
              key={need.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
                {need.category}
              </span>

              <h3 className="mt-3 text-lg font-bold text-slate-900">
                {need.title}
              </h3>

              <p className="mt-1 text-sm font-semibold text-slate-500">
                by {need.ngoName}
              </p>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {need.description}
              </p>

              <button className="mt-4 w-full rounded-xl bg-primary-600 px-4 py-2 font-semibold text-white hover:bg-primary-700">
                I Want to Help
              </button>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default Needs;