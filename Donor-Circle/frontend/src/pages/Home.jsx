import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import donorImage from "../assets/donor.png";
import { API_URL } from "../config";
import { ACCENT_BG, Icon, NeedCard, fetchList } from "../components/donor/DonorUI";

const CAUSES = [
  {
    title: "Blood Donation",
    icon: "heart",
    desc: "Support urgent blood requirements for patients in need.",
    gradient: "from-accent-400 via-accent-500 to-accent-600",
  },
  {
    title: "Food & Rations",
    icon: "utensils",
    desc: "Help provide meals and monthly rations to families.",
    gradient: "from-primary-400 via-primary-500 to-primary-600",
  },
  {
    title: "Education",
    icon: "book",
    desc: "Support students with school supplies and resources.",
    gradient: "from-primary-500 via-primary-600 to-primary-800",
  },
  {
    title: "Financial Aid",
    icon: "clipboard",
    desc: "Respond to verified financial needs shared by NGOs.",
    gradient: "from-accent-300 via-accent-400 to-accent-500",
  },
  {
    title: "Clothes & Shelter",
    icon: "shirt",
    desc: "Donate clothes and support shelter needs.",
    gradient: "from-primary-300 via-primary-400 to-primary-600",
  },
  {
    title: "Medical Support",
    icon: "pulse",
    desc: "Help provide medicines and essential medical care.",
    gradient: "from-primary-400 via-primary-500 to-accent-500",
  },
];

const ABOUT_POINTS = [
  {
    icon: "shield",
    title: "Verified organisations",
    desc: "NGOs are reviewed by our admin team before they can post needs.",
  },
  {
    icon: "search",
    title: "Clear, organised needs",
    desc: "Every request shows its category, location and how much is already covered.",
  },
  {
    icon: "handshake",
    title: "Direct connection",
    desc: "Donors reach out to NGOs directly, without middlemen.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: "user",
    title: "Create your profile",
    desc: "Register as a donor and tell us how you would like to support verified causes.",
  },
  {
    number: "02",
    icon: "search",
    title: "Discover needs",
    desc: "Explore verified NGO needs by category, location and urgency.",
  },
  {
    number: "03",
    icon: "handshake",
    title: "Connect and support",
    desc: "Choose a cause and connect with the NGO to provide meaningful support.",
  },
];

const TRUST_POINTS = [
  { label: "NGO verification process", value: "Required" },
  { label: "Organised community needs", value: "Structured" },
  { label: "Direct donor and NGO connection", value: "Enabled" },
];


const HERO_CHECKS = ["Verified NGOs", "Organised needs", "Direct connection"];

// Shown only when the public needs list is empty or cannot be loaded
const SAMPLE_NEEDS = [
  {
    _id: "sample-1",
    title: "Monthly ration packs for 120 families",
    category: "Food & Ration",
    description: "Each pack covers flour, rice, oil, lentils and tea for a family of five for one month.",
    ngo: { ngoName: "Ehsaas Welfare Trust" },
    location: "Karachi",
    quantity: 120,
    fulfilled: 78,
    urgent: true,
  },
  {
    _id: "sample-2",
    title: "School kits for 300 primary students",
    category: "Education",
    description: "Bags, notebooks, stationery and uniforms for students in two community schools.",
    ngo: { ngoName: "Roshni Education Foundation" },
    location: "Lahore",
    quantity: 300,
    fulfilled: 145,
    urgent: false,
  },
  {
    _id: "sample-3",
    title: "Insulin supply for 60 diabetic patients",
    category: "Medical",
    description: "Three-month insulin and glucose strip supply for low-income patients.",
    ngo: { ngoName: "Shifa Health Network" },
    location: "Islamabad",
    quantity: 60,
    fulfilled: 52,
    urgent: false,
  },
];

const SECTION_PAD = "scroll-mt-28 px-6 py-24 lg:px-8";

function SectionHeader({ eyebrow, title, description, centered = true, dark = false }) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span
        className={`inline-block rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] ${
          dark ? "bg-white/10 text-accent-300" : "bg-accent-50 text-accent-700"
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`donor-display mt-4 text-4xl font-bold leading-tight sm:text-5xl ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-lg leading-8 ${dark ? "text-primary-100" : "text-slate-600"}`}>
          {description}
        </p>
      )}
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [needs, setNeeds] = useState([]);
  const [loadingNeeds, setLoadingNeeds] = useState(true);
  
    const [counts, setCounts] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/stats`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setCounts)
      .catch(() => {});
  }, []);

  const STATS = [
    { icon: "shield", value: counts?.ngos ?? "—", label: "Verified NGOs" },
    { icon: "users", value: counts?.donors ?? "—", label: "Registered donors" },
    { icon: "handshake", value: "Direct", label: "Help and support" },
    { icon: "clipboard", value: CAUSES.length, label: "Causes to support" },
  ];

  // When arriving from another page with a section hash (e.g. /#causes), scroll to it
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.hash]);

  useEffect(() => {
    const load = async () => {
      const data = await fetchList(`${API_URL}/api/needs`, {});
      setNeeds(data);
      setLoadingNeeds(false);
    };

    load();
  }, []);

  const usingSamples = !loadingNeeds && needs.length === 0;
  const liveNeeds = (usingSamples ? SAMPLE_NEEDS : needs).slice(0, 3);
  const goRegister = () => navigate("/register");

  return (
    <main className="donor-font min-h-screen overflow-hidden bg-white text-slate-800">
      {/* ================= HERO ================= */}
      <section
        id="home"
        className="scroll-mt-28 relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50/60"
      >
        <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-primary-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-accent-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-32 lg:px-8 lg:pt-36">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Left */}
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-accent-500" />
                Donate / Volunteer / Create change
              </span>

              <h1 className="donor-display mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl">
                Together, we can
                <br />
                <span className="bg-gradient-to-r from-accent-500 to-accent-600 bg-clip-text text-transparent">
                  make a difference.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                Donor Circle connects generous donors with verified NGOs, making it easier to discover
                real needs and turn kindness into{" "}
                <span className="font-semibold text-primary-700">meaningful action.</span>
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/register"
                  style={ACCENT_BG}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl px-7 py-4 font-semibold text-white shadow-lg shadow-accent-900/20 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
                >
                  Start helping
                  <Icon
                    name="arrowRight"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border-2 border-primary-700 bg-white px-7 py-4 font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:text-white hover:shadow-lg"
                >
                  Explore Donor Circle
                </Link>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {HERO_CHECKS.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-white">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right */}
            <div className="relative mx-auto w-full max-w-lg">
              <div className="pointer-events-none absolute inset-6 rounded-[2.5rem] bg-primary-200/50 blur-2xl" />

              <div className="relative rounded-[2rem] border border-white bg-white/80 p-6 shadow-2xl shadow-primary-900/10 backdrop-blur">
                <img src={donorImage} alt="Donor Circle" className="h-auto w-full object-contain" />
              </div>

              {/* Floating card: no numbers, only what is true */}
              <div className="absolute -left-4 top-10 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <Icon name="shield" className="h-5 w-5" />
                </span>
                <div>
                  <p className="donor-display text-sm font-bold text-slate-900">Verified NGOs only</p>
                  <p className="text-xs text-slate-500">Every organisation is reviewed first</p>
                </div>
              </div>

              <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
                <span style={ACCENT_BG} className="flex h-10 w-10 items-center justify-center rounded-xl text-white">
                  <Icon name="heart" className="h-5 w-5" />
                </span>
                <div>
                  <p className="donor-display text-sm font-bold text-slate-900">{CAUSES.length} causes</p>
                  <p className="text-xs text-slate-500">Choose where you help</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats (live counts to be wired later) */}
          <div className="mt-20 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="group rounded-2xl border border-white bg-white/80 p-5 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <p className="donor-display text-2xl font-bold text-slate-900">{s.value}</p>
                </div>
                <p className="mt-2 text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className={`${SECTION_PAD} bg-slate-50`}>
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeader
              centered={false}
              eyebrow="About Us"
              title={
                <>
                  One place for people who want to <span className="text-primary-600">help.</span>
                </>
              }
            />
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Donor Circle creates a bridge between donors and verified NGOs. Instead of searching in
              different places, donors can discover needs, understand how they can help, and connect
              with organisations working on real community causes.
            </p>
          </div>

          <div className="grid gap-4">
            {ABOUT_POINTS.map((point) => (
              <div
                key={point.title}
                className="group flex items-start gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
                  <Icon name={point.icon} className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="donor-display text-lg font-bold text-slate-900">{point.title}</h3>
                  <p className="mt-1 leading-7 text-slate-600">{point.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CAUSES ================= */}
      <section id="causes" className={`${SECTION_PAD} bg-white`}>
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Causes"
            title="Support what matters"
            description="Giving is not limited to one type of support. Discover the categories where your contribution can make an impact."
          />

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAUSES.map((cause, index) => (
              <article
                key={cause.title}
                style={{ animationDelay: `${index * 60}ms` }}
                className="portal-item group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-900/10"
              >
                <div
                  className={`relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br ${cause.gradient}`}
                >
                  <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
                  <Icon
                    name={cause.icon}
                    className="h-16 w-16 text-white/90 drop-shadow-md transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="donor-display text-lg font-bold text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
                    {cause.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{cause.desc}</p>

                  <Link
                    to="/register"
                    className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary-700 transition-all duration-300 hover:gap-2.5 hover:text-accent-600"
                  >
                    Get involved
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= LIVE NEEDS ================= */}
      <section id="needs" className={`${SECTION_PAD} bg-slate-50`}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-accent-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent-700">
                Live requests
              </span>
              <h2 className="donor-display mt-4 text-4xl font-bold text-slate-900 sm:text-5xl">
                Needs right now
              </h2>
              {usingSamples && (
                <p className="mt-2 text-sm text-slate-500">
                  Examples of the requests verified NGOs post on Donor Circle.
                </p>
              )}
            </div>

            <Link
              to="/login"
              className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
            >
              See all needs
              <Icon
                name="arrowRight"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {loadingNeeds ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {liveNeeds.map((need, index) => (
                <NeedCard key={need._id} need={need} index={index} onHelp={goRegister} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className={`${SECTION_PAD} bg-white`}>
        <div className="mx-auto max-w-7xl">
          <SectionHeader eyebrow="Simple process" title="How Donor Circle works" />

          <div className="relative mt-16 grid gap-8 lg:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-10 hidden h-0.5 bg-gradient-to-r from-primary-200 via-accent-200 to-primary-200 lg:block" />

            {STEPS.map((step, index) => (
              <div
                key={step.number}
                style={{ animationDelay: `${index * 90}ms` }}
                className="portal-item group relative rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-xl"
              >
                <div className="relative flex items-center gap-4">
                  <span className="donor-display flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-lg font-bold text-white shadow-md shadow-primary-600/30 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-accent-500">
                    {step.number}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors duration-300 group-hover:bg-accent-50 group-hover:text-accent-600">
                    <Icon name={step.icon} className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="donor-display mt-6 text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TRUST (the one dark green band) ================= */}
      <section
        id="trust"
        className="scroll-mt-28 relative overflow-hidden bg-gradient-to-br from-primary-800 to-primary-900 px-6 py-24 lg:px-8"
      >
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent-300">
              Built on trust
            </span>
            <h2 className="donor-display mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
              Verified NGOs.
              <br />
              Meaningful support.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-primary-100">
              Donor Circle is designed around verified organisations, so donors can discover needs shared
              by registered NGOs and connect with them directly.
            </p>

            <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
              {TRUST_POINTS.map((point) => (
                <div key={point.label} className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="flex items-center gap-3 text-primary-100">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-500/20 text-accent-300">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                    {point.label}
                  </span>
                  <span className="text-sm font-bold text-accent-300">{point.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <div className="rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Organisation</p>
                  <h3 className="donor-display mt-1 text-xl font-bold text-slate-900">Verified NGO profile</h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-2.5 py-1 text-xs font-bold text-white">
                  <Icon name="check" className="h-3.5 w-3.5" />
                  Verified
                </span>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-xl bg-slate-50 p-5">
                <span className="donor-display flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-xl font-bold text-white shadow-md">
                  C
                </span>
                <div>
                  <h4 className="donor-display font-bold text-slate-900">Community Care Organisation</h4>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
                    <Icon name="shield" className="h-3.5 w-3.5" />
                    Verified by Donor Circle
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Area</p>
                  <p className="mt-1 font-semibold text-slate-800">Community support</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="mt-1 font-semibold text-primary-700">Verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA (light and warm, balances the green) ================= */}
      <section id="cta" className={`${SECTION_PAD} bg-gradient-to-b from-white to-accent-50/60`}>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-accent-100 bg-white px-7 py-16 text-center shadow-xl shadow-accent-900/5 sm:px-12">
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-accent-100" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-accent-50" />

          <div className="relative">
            <span className="inline-block rounded-full bg-accent-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent-700">
              Your support matters
            </span>
            <h2 className="donor-display mt-4 text-4xl font-bold text-slate-900 sm:text-5xl">
              Ready to make a difference?
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Join Donor Circle and become part of a community where people, organisations and meaningful
              causes come together.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/register"
                style={ACCENT_BG}
                className="rounded-xl px-7 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                Join as a donor
              </Link>

              <Link
                to="/register-ngo"
                className="rounded-xl border-2 border-primary-700 bg-white px-7 py-4 font-semibold text-primary-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:text-white"
              >
                Register your NGO
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
