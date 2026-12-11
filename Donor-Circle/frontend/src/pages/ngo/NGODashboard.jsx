// import { useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import NGONavbar from "../../components/NGONavbar";

// const API = "http://localhost:5000/api";

// /* ---------- Icons (inline SVG, no extra packages) ---------- */
// const ICON_PATHS = {
//   clipboard:
//     '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
//   handshake:
//     '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
//   checkCircle:
//     '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
//   plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
//   arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
//   check: '<polyline points="20 6 9 17 4 12"/>',
//   clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
//   users:
//     '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
//   utensils:
//     '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M18 15V2c-2.2 0-4 2.2-4 6.5V13h4v9"/>',
//   book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
//   pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
//   shirt:
//     '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>',
//   home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
//   droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
//   heart:
//     '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
//   bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
// };

// function Icon({ name, className = "h-5 w-5" }) {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       className={className}
//       aria-hidden="true"
//       dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || "" }}
//     />
//   );
// }

// const CATEGORY_ICON = {
//   "Food & Ration": "utensils",
//   Education: "book",
//   Medical: "pulse",
//   Clothing: "shirt",
//   Shelter: "home",
//   Water: "droplet",
// };

// /* ---------- Helpers ---------- */
// const timeAgo = (date) => {
//   if (!date) return "";
//   const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
//   if (minutes < 1) return "Just now";
//   if (minutes < 60) return `${minutes}m ago`;
//   const hours = Math.floor(minutes / 60);
//   if (hours < 24) return `${hours}h ago`;
//   const days = Math.floor(hours / 24);
//   return days === 1 ? "Yesterday" : `${days} days ago`;
// };

// // Returns [] on any failure so one broken endpoint never blanks the page
// const fetchList = async (url, headers) => {
//   try {
//     const res = await fetch(url, { headers });
//     if (!res.ok) return [];
//     const data = await res.json();
//     return Array.isArray(data) ? data : [];
//   } catch {
//     return [];
//   }
// };

// /* ---------- Components ---------- */
// const STAT_TONES = {
//   primary: {
//     tile: "bg-primary-600 text-white group-hover:bg-primary-700 group-hover:shadow-lg group-hover:shadow-primary-600/40",
//     bar: "from-primary-400 to-primary-600",
//   },
//   accent: {
//     tile: "bg-accent-500 text-white group-hover:bg-accent-600 group-hover:shadow-lg group-hover:shadow-accent-500/40",
//     bar: "from-accent-400 to-accent-600",
//   },
// };

// function StatCard({ icon, label, value, note, loading, tone = "primary" }) {
//   const t = STAT_TONES[tone];
//   return (
//     <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl">
//       <span
//         className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${t.bar}`}
//       />
//       <div className="flex items-center gap-3">
//         <span
//           className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 ${t.tile}`}
//         >
//           <Icon name={icon} className="h-5 w-5" />
//         </span>
//         <p className="text-sm font-medium text-slate-500">{label}</p>
//       </div>
//       <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-primary-800">
//         {loading ? "—" : value}
//       </p>
//       <p className="mt-1 text-xs text-slate-400">{note}</p>
//     </div>
//   );
// }

// function SectionHeader({ eyebrow, title, action }) {
//   return (
//     <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
//       <div>
//         <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">
//           {eyebrow}
//         </p>
//         <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
//       </div>
//       {action}
//     </div>
//   );
// }

// function NeedRow({ need, index }) {
//   const active = need.status === "Active";
//   const categoryIcon = CATEGORY_ICON[need.category] || "heart";

//   return (
//     <div
//       style={{ animationDelay: `${index * 70}ms` }}
//       className="portal-item group relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-900/5"
//     >
//       <span className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-gradient-to-b from-primary-400 to-accent-500 transition-transform duration-300 group-hover:scale-y-100" />

//       <div className="flex min-w-0 items-center gap-4">
//         <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
//           <Icon name={categoryIcon} className="h-5 w-5" />
//         </span>

//         <div className="min-w-0">
//           <div className="flex items-center gap-2 text-xs font-semibold text-accent-600">
//             <span>{need.category}</span>
//           </div>
//           <p className="mt-0.5 truncate font-semibold text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
//             {need.title}
//           </p>
//           <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
//             <Icon name="users" className="h-3.5 w-3.5" />
//             {need.responseCount} donor {need.responseCount === 1 ? "response" : "responses"}
//           </p>
//         </div>
//       </div>

//       <span
//         className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-transform duration-300 group-hover:scale-105 ${
//           active ? "bg-primary-600 text-white" : "bg-accent-100 text-accent-700"
//         }`}
//       >
//         {need.status || "Active"}
//       </span>
//     </div>
//   );
// }

// /* ---------- Dashboard ---------- */
// function NGODashboard() {
//   const storedUser = JSON.parse(localStorage.getItem("user") || "null");
//   const orgName = storedUser?.ngoName || storedUser?.name || "Partner";

//   const [needs, setNeeds] = useState([]);
//   const [responses, setResponses] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const headers = { Authorization: `Bearer ${token}` };

//     const load = async () => {
//       const [n, r] = await Promise.all([
//         fetchList(`${API}/needs/my-needs`, headers),
//         fetchList(`${API}/responses/ngo`, headers),
//       ]);
//       setNeeds(n);
//       setResponses(r);
//       setLoading(false);
//     };

//     load();
//   }, []);

//   const activeCount = needs.filter((n) => n.status === "Active").length;
//   const completedCount = needs.filter((n) => n.status === "Completed").length;

//   const recentNeeds = useMemo(
//     () =>
//       [...needs]
//         .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//         .slice(0, 4)
//         .map((need) => ({
//           ...need,
//           responseCount: responses.filter((r) => r.need?._id === need._id).length,
//         })),
//     [needs, responses]
//   );

//   const recentActivity = useMemo(
//     () =>
//       [...responses]
//         .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//         .slice(0, 5)
//         .map((r) => ({
//           id: r._id,
//           text:
//             r.status === "Accepted"
//               ? `You accepted ${r.donor?.name}'s response for "${r.need?.title}"`
//               : `${r.donor?.name} responded to "${r.need?.title}"`,
//           createdAt: r.createdAt,
//         })),
//     [responses]
//   );

//   const stats = [
//     { icon: "clipboard", label: "Active needs", value: activeCount, note: "Currently open to donors", tone: "primary" },
//     { icon: "handshake", label: "Donor responses", value: responses.length, note: "Offers received", tone: "accent" },
//     { icon: "checkCircle", label: "Completed needs", value: completedCount, note: "Fully funded", tone: "primary" },
//   ];

//   return (
//     <>
//       <NGONavbar />

//       <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
//         <div className="mx-auto max-w-7xl space-y-12">

//           {/* Header banner */}
//           <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
//             <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
//             <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

//             <div className="relative flex flex-wrap items-end justify-between gap-6">
//               <div>
//                 <p className="text-sm font-semibold text-accent-200">NGO partner</p>
//                 <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
//                   Welcome, {orgName}
//                 </h1>
//                 <p className="mt-2 text-base text-primary-100">
//                   Here's an overview of your needs and the donors who want to help.
//                 </p>
//               </div>

//               <Link
//                 to="/ngo/add-need"
//                 className="portal-btn flex items-center gap-2 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 hover:-translate-y-0.5 hover:bg-accent-600 hover:shadow-xl"
//               >
//                 <Icon name="plus" className="h-4 w-4" />
//                 Post new need
//               </Link>
//             </div>
//           </section>

//           {/* Stats */}
//           <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//             {stats.map((s) => (
//               <StatCard key={s.label} {...s} loading={loading} />
//             ))}
//           </section>

//           {/* Recent needs + activity */}
//           <section className="grid gap-6 lg:grid-cols-3">

//             {/* Recent needs */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
//               <SectionHeader
//                 eyebrow="Your needs"
//                 title="Recent needs"
//                 action={
//                   <Link
//                     to="/ngo/my-needs"
//                     className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
//                   >
//                     View all
//                     <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
//                   </Link>
//                 }
//               />

//               <div className="space-y-3">
//                 {loading && (
//                   <>
//                     {[1, 2, 3].map((i) => (
//                       <div key={i} className="h-20 animate-pulse rounded-xl bg-primary-50" />
//                     ))}
//                   </>
//                 )}

//                 {!loading && recentNeeds.length === 0 && (
//                   <div className="rounded-xl border border-dashed border-primary-200 px-4 py-10 text-center">
//                     <p className="text-sm text-slate-500">You haven't posted any needs yet.</p>
//                     <Link
//                       to="/ngo/add-need"
//                       className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 transition-all hover:gap-2 hover:text-accent-700"
//                     >
//                       Post your first need
//                       <Icon name="arrowRight" className="h-4 w-4" />
//                     </Link>
//                   </div>
//                 )}

//                 {!loading &&
//                   recentNeeds.map((need, index) => (
//                     <NeedRow key={need._id} need={need} index={index} />
//                   ))}
//               </div>
//             </div>

//             {/* Recent activity */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <SectionHeader eyebrow="Updates" title="Recent activity" />

//               <div className="space-y-3">
//                 {!loading && recentActivity.length === 0 && (
//                   <p className="text-sm text-slate-500">No recent activity yet.</p>
//                 )}

//                 {recentActivity.map((a, index) => (
//                   <div
//                     key={a.id}
//                     style={{ animationDelay: `${index * 80}ms` }}
//                     className="portal-item group flex gap-3 rounded-lg p-3 transition-all duration-300 hover:bg-accent-50/50 hover:pl-4"
//                   >
//                     <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-500 transition-transform duration-300 group-hover:scale-150" />
//                     <div className="min-w-0">
//                       <p className="text-sm text-slate-700">{a.text}</p>
//                       <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
//                         <Icon name="clock" className="h-3 w-3" />
//                         {timeAgo(a.createdAt)}
//                       </p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </section>

//           {/* Footer band */}
//           <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
//             <div className="flex items-center gap-4">
//               <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
//                 <Icon name="heart" className="h-5 w-5" />
//               </span>
//               <div>
//                 <p className="font-bold">Need support right now?</p>
//                 <p className="text-sm text-accent-50">Post a specific request and donors will respond directly.</p>
//               </div>
//             </div>
//             <Link
//               to="/ngo/add-need"
//               className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
//             >
//               Post a need
//             </Link>
//           </section>
//         </div>
//       </div>
//     </>
//   );
// }

// export default NGODashboard;

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import {
  ACCENT_BG,
  API,
  CATEGORY_ICON,
  FooterBand,
  Icon,
  PageHeader,
  SectionTitle,
  StatCard,
  fetchList,
  timeAgo,
} from "../../components/donor/DonorUI";

function NeedRow({ need, index }) {
  const active = need.status === "Active";

  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className="donor-font portal-item group relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-900/5"
    >
      <span className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-gradient-to-b from-primary-400 to-accent-500 transition-transform duration-300 group-hover:scale-y-100" />

      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
          <Icon name={CATEGORY_ICON[need.category] || "heart"} className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-accent-600">{need.category}</p>
          <p className="donor-display mt-0.5 truncate font-bold text-slate-900 transition-colors duration-300 group-hover:text-primary-700">
            {need.title}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <Icon name="users" className="h-3.5 w-3.5" />
            {need.responseCount} donor {need.responseCount === 1 ? "response" : "responses"}
          </p>
        </div>
      </div>

      <span
        className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold transition-transform duration-300 group-hover:scale-105 ${
          active ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600"
        }`}
      >
        {need.status || "Active"}
      </span>
    </div>
  );
}

function NGODashboard() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const orgName = storedUser?.ngoName || storedUser?.name || "Partner";

  const [needs, setNeeds] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const [n, r] = await Promise.all([
        fetchList(`${API}/needs/my-needs`, headers),
        fetchList(`${API}/responses/ngo`, headers),
      ]);
      setNeeds(n);
      setResponses(r);
      setLoading(false);
    };

    load();
  }, []);

  const activeCount = needs.filter((n) => n.status === "Active").length;
  const completedCount = needs.filter((n) => n.status === "Completed").length;

  const recentNeeds = useMemo(
    () =>
      [...needs]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4)
        .map((need) => ({
          ...need,
          responseCount: responses.filter((r) => r.need?._id === need._id).length,
        })),
    [needs, responses]
  );

  const recentActivity = useMemo(
    () =>
      [...responses]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map((r) => ({
          id: r._id,
          text:
            r.status === "Accepted"
              ? `You accepted ${r.donor?.name}'s response for "${r.need?.title}"`
              : `${r.donor?.name} responded to "${r.need?.title}"`,
          createdAt: r.createdAt,
        })),
    [responses]
  );

  const stats = [
    { icon: "clipboard", label: "Active needs", value: activeCount, note: "Currently open to donors", tone: "primary" },
    { icon: "handshake", label: "Donor responses", value: responses.length, note: "Offers received", tone: "accent" },
    { icon: "checkCircle", label: "Completed needs", value: completedCount, note: "Fully funded", tone: "primary" },
  ];

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-12">
          <PageHeader
            backFallback="/"
            eyebrow="NGO partner"
            title={`Welcome, ${orgName}`}
            subtitle="Here's an overview of your needs and the donors who want to help."
            actions={
              <Link
                to="/ngo/add-need"
                style={ACCENT_BG}
                className="donor-font flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent-900/30 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-xl"
              >
                <Icon name="plus" className="h-4 w-4" />
                Post new need
              </Link>
            }
          />

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} loading={loading} />
            ))}
          </section>

          {/* Recent needs + activity */}
          <section className="grid gap-6 lg:grid-cols-3">
            {/* Recent needs */}
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <SectionTitle
                eyebrow="Your needs"
                title="Recent needs"
                action={
                  <Link
                    to="/ngo/my-needs"
                    className="group flex items-center gap-1 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                  >
                    View all
                    <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                }
              />

              <div className="space-y-3">
                {loading &&
                  [1, 2, 3].map((i) => (
                    <div key={i} className="h-20 animate-pulse rounded-xl bg-primary-50" />
                  ))}

                {!loading && recentNeeds.length === 0 && (
                  <div className="rounded-xl border border-dashed border-primary-200 px-4 py-10 text-center">
                    <p className="text-sm text-slate-500">You haven't posted any needs yet.</p>
                    <Link
                      to="/ngo/add-need"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 transition-all hover:gap-2 hover:text-accent-700"
                    >
                      Post your first need
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </Link>
                  </div>
                )}

                {!loading && recentNeeds.map((need, index) => <NeedRow key={need._id} need={need} index={index} />)}
              </div>
            </div>

            {/* Recent activity */}
            <div className="donor-font rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <SectionTitle eyebrow="Updates" title="Recent activity" />

              <div className="space-y-3">
                {!loading && recentActivity.length === 0 && (
                  <p className="text-sm text-slate-500">No recent activity yet.</p>
                )}

                {recentActivity.map((a, index) => (
                  <div
                    key={a.id}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="portal-item group flex gap-3 rounded-lg p-3 transition-all duration-300 hover:bg-accent-50/50 hover:pl-4"
                  >
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-500 transition-transform duration-300 group-hover:scale-150" />
                    <div className="min-w-0">
                      <p className="text-sm text-slate-700">{a.text}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Icon name="clock" className="h-3 w-3" />
                        {timeAgo(a.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <FooterBand
            icon="heart"
            title="Need support right now?"
            text="Post a specific request and donors will respond directly."
            to="/ngo/add-need"
            label="Post a need"
          />
        </div>
      </div>
    </div>
  );
}

export default NGODashboard;
