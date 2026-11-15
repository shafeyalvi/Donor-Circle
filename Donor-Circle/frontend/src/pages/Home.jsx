import React from "react";
import { Link } from "react-router-dom";
import donorImage from "../assets/donor.png";

const Home = () => {
  const categories = [
    {
      code: "01",
      title: "Blood",
      description: "Help connect people with urgent blood requirements.",
    },
    {
      code: "02",
      title: "Food",
      description: "Support families and communities facing food shortages.",
    },
    {
      code: "03",
      title: "Education",
      description: "Help students get access to education and learning resources.",
    },
    {
      code: "04",
      title: "Financial",
      description: "Support verified financial needs shared by NGOs.",
    },
    {
      code: "05",
      title: "Clothes",
      description: "Donate useful clothes to people who need them.",
    },
    {
      code: "06",
      title: "Essential Items",
      description: "Provide everyday essentials and useful things.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create Your Profile",
      description:
        "Register as a donor and tell us how you would like to support verified causes.",
    },
    {
      number: "02",
      title: "Discover Needs",
      description:
        "Explore verified NGO needs based on category, location and urgency.",
    },
    {
      number: "03",
      title: "Connect & Support",
      description:
        "Choose a cause and connect with the NGO to provide meaningful support.",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-800">

      {/* ================= HERO ================= */}
<section
  id="home"
  className="relative overflow-hidden bg-white-100"
>
  <div className="relative mx-auto max-w-7xl px-6 pt-28 lg:px-8 lg:pt-32">

    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-500">
      Donate / Volunteer / Create Change
    </p>

    <div className="mt-6 grid items-center gap-14 pb-16 lg:grid-cols-[1.1fr_0.9fr]">

      {/* LEFT */}
      <div className="max-w-2xl">
        <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-6xl">
          Together, we can
          <br />
          <span className="text-accent-500">
            make a difference.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          Donor Circle connects generous donors with verified NGOs, making it
          easier to discover real needs and turn kindness into{" "}
          <span className="text-accent-500">
            meaningful action.
          </span>
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-500 px-7 py-4 font-semibold text-white transition hover:bg-accent-300"
          >
            Start Helping →
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-lg border-2 border-primary-700 px-7 py-4 font-semibold text-primary-700 transition hover:bg-primary-700 hover:text-white"
          >
            Explore Donor Circle
          </Link>
        </div>
      </div>

      {/* RIGHT — DONOR IMAGE */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl">
          <img
            src={donorImage}
            alt="Donor Circle"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

    </div>

    {/* BOTTOM STATS BAR */}
    <div className="grid grid-cols-2 gap-4 border-t border-slate-200 py-8 sm:grid-cols-3 lg:grid-cols-6">

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4 ">
        <p className="text-xl font-bold text-primary-700">120+</p>
        <p className="mt-1 text-sm text-slate-500">Verified NGOs</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4 ">
        <p className="text-xl font-bold text-primary-700">8K+</p>
        <p className="mt-1 text-sm text-slate-500">Active Donors</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4">
        <p className="text-xl font-bold text-primary-700">Direct</p>
        <p className="mt-1 text-sm text-slate-500">Help &amp; Support</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4">
        <p className="text-xl font-bold text-primary-700">01</p>
        <p className="mt-1 text-sm text-slate-500">Donate</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4">
        <p className="text-xl font-bold text-primary-700">02</p>
        <p className="mt-1 text-sm text-slate-500">Support</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-primary-100 p-4">
        <p className="text-xl font-bold text-primary-700">03</p>
        <p className="mt-1 text-sm text-slate-500">Create Change</p>
      </div>

    </div>
  </div>
</section>

      {/* ================= WHY DONOR CIRCLE ================= */}
      <section className="bg-slate-50 px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="grid items-center gap-12 lg:grid-cols-2">

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">
                Why Donor Circle?
              </p>

              <h2 className="mt-3 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
                One place for people who want to{" "}
                <span className="text-primary-600">help.</span>
              </h2>
            </div>

            <div>
              <p className="text-lg leading-8 text-slate-600">
                Donor Circle creates a bridge between donors and verified
                NGOs. Instead of searching in different places, donors can
                discover needs, understand how they can help, and connect
                with organizations working on real community causes.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= CAUSES ================= */}
      <section className="bg-white px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">
              Causes
            </p>

            <h2 className="mt-3 text-4xl font-bold text-slate-900">
              Support What Matters
            </h2>

            <p className="mt-4 text-lg leading-7 text-slate-600">
              Giving is not limited to one type of support. Discover different
              categories where your contribution can make an impact.
            </p>

          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {[
              {
                title: "Blood Donation",
                desc: "Support urgent blood requirements for patients in need.",
                image:
                  "https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=400&h=300&fit=crop",
              },
              {
                title: "Food & Rations",
                desc: "Help provide meals and monthly rations to families.",
                image:
                  "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400&h=300&fit=crop",
              },
              {
                title: "Education",
                desc: "Support students with school supplies and resources.",
                image:
                  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop",
              },
              {
                title: "Financial Aid",
                desc: "Respond to verified financial needs shared by NGOs.",
                image:
                  "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400&h=300&fit=crop",
              },
              {
                title: "Clothes & Shelter",
                desc: "Donate clothes and support shelter needs.",
                image:
                  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop",
              },
              {
                title: "Medical Support",
                desc: "Help provide medicines and essential medical care.",
                image:
                  "https://images.unsplash.com/photo-1584515933487-779824d29309?w=400&h=300&fit=crop",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className={`flex overflow-hidden rounded-2xl shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  index % 2 === 0
                    ? "bg-primary-50"
                    : "bg-accent-50"
                }`}
              >

                <div className="flex w-1/2 flex-col justify-between p-6">

                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        index % 2 === 0
                          ? "text-primary-700"
                          : "text-accent-700"
                      }`}
                    >
                      {item.title}
                    </p>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    className={`mt-5 self-start rounded-lg px-4 py-2 text-xs font-semibold text-white transition ${
                      index % 2 === 0
                        ? "bg-primary-600 hover:bg-primary-700"
                        : "bg-accent-500 hover:bg-accent-600"
                    }`}
                  >
                    Read more
                  </button>

                </div>

                <div className="w-1/2">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="bg-slate-100 px-6 py-24 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">
              Simple Process
            </p>

            <h2 className="mt-3 text-4xl font-bold text-slate-900">
              How Donor Circle Works
            </h2>

          </div>

          <div className="relative mt-16 grid gap-8 lg:grid-cols-3">

            <div className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-slate-300 lg:block" />

            {steps.map((step) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >

                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-slate-100 bg-primary-600 text-lg font-bold text-white">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {step.description}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ================= TRUST ================= */}
      <section className="bg-primary-900 px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="grid items-center gap-14 lg:grid-cols-2">

            <div>

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-300">
                Built on Trust
              </p>

              <h2 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
                Verified NGOs.
                <br />
                Meaningful support.
              </h2>

              <p className="mt-6 max-w-xl text-lg leading-8 text-primary-100">
                Donor Circle is designed around verified organizations so that
                donors can discover needs shared by registered NGOs and
                connect with them directly.
              </p>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-6">

                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-primary-100">
                    NGO verification process
                  </span>
                  <span className="text-sm font-semibold text-accent-300">
                    Required
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-primary-100">
                    Organized community needs
                  </span>
                  <span className="text-sm font-semibold text-accent-300">
                    Structured
                  </span>
                </div>

                <div className="flex items-center justify-between pb-4">
                  <span className="text-primary-100">
                    Direct donor–NGO connection
                  </span>
                  <span className="text-sm font-semibold text-accent-300">
                    Enabled
                  </span>
                </div>

              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">

              <div className="rounded-xl bg-white p-6 shadow-xl">

                <div className="flex items-center justify-between border-b border-slate-100 pb-5">

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Organization
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      Verified NGO Profile
                    </h3>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                    Verified
                  </span>

                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-5">
                  <h4 className="font-bold text-slate-900">
                    Community Care Organization
                  </h4>
                  <p className="mt-1 text-sm text-slate-500">
                    Verified Organization
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-400">Area</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      Community Support
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-400">Status</p>
                    <p className="mt-1 font-semibold text-green-600">
                      Verified
                    </p>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="bg-white px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-5xl">

          <div className="rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 px-7 py-16 text-center shadow-xl sm:px-12">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-200">
              Your Support Matters
            </p>

            <h2 className="mt-4 text-4xl font-bold text-white sm:text-5xl">
              Ready to make a difference?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-primary-100">
              Join Donor Circle and become part of a community where people,
              organizations and meaningful causes come together.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">

              <Link
                to="/register"
                className="rounded-lg bg-white px-7 py-4 font-semibold text-primary-700 transition hover:bg-slate-50"
              >
                Join as a Donor
              </Link>

              <Link
                to="/register-ngo"
                className="rounded-lg border border-white/30 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Register Your NGO
              </Link>

            </div>

          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

          <div>
            <h3 className="text-xl font-bold text-primary-700">
              Donor Circle
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Connecting people with causes that matter.
            </p>
          </div>

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Donor Circle. All rights reserved.
          </p>

        </div>
      </footer>

    </main>
  );
};

export default Home;
