import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };
const PHONE_PATTERN = /^[+0-9\s-]{7,20}$/;

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mapPin:
    '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  camera:
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  undo: '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  handshake:
    '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 7.65l.77.78L12 21l7.65-7.99.77-.78a5.4 5.4 0 0 0 0-7.65z"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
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

/* ---------- Input with icon ---------- */
function Input({ icon, error, className = "", ...props }) {
  return (
    <div>
      <div className="relative">
        <Icon
          name={icon}
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          {...props}
          className={`w-full rounded-lg border bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 focus:ring-4 focus:ring-primary-100 ${
            error
              ? "border-accent-400 focus:border-accent-500"
              : "border-slate-200 focus:border-primary-400"
          } ${className}`}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-accent-600">{error}</p>}
    </div>
  );
}

function FieldLabel({ children, hint }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <label className="text-sm font-semibold text-slate-700">{children}</label>
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </div>
  );
}

/* ---------- Profile page ---------- */
function Profile() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const initialValues = useMemo(
    () => ({
      name: storedUser?.name || "",
      phone: storedUser?.phone || "",
      city: storedUser?.city || "Karachi",
    }),
    []
  );

  const [baseline, setBaseline] = useState(initialValues); // last saved values
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [toast, setToast] = useState(null);

  // Free the preview URL when it changes or the page unmounts
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type, text) => setToast({ type, text });

  const isDirty =
    form.name !== baseline.name ||
    form.phone !== baseline.phone ||
    form.city !== baseline.city;

  // Completeness: name, phone, city and a photo
  const completion = useMemo(() => {
    const checks = [
      !!form.name.trim(),
      !!form.phone.trim(),
      !!form.city.trim(),
      !!photoUrl,
    ];
    const done = checks.filter(Boolean).length;
    return { done, total: checks.length, pct: Math.round((done / checks.length) * 100) };
  }, [form, photoUrl]);

  const validate = (values) => {
    const next = {};
    if (!values.name.trim()) next.name = "Please enter your name.";
    if (values.phone.trim() && !PHONE_PATTERN.test(values.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
  };

  const handleDiscard = () => {
    setForm(baseline);
    setErrors({});
  };

  const handleSave = async () => {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Update failed");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setBaseline(form);
      showToast("success", "Profile updated successfully.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const avatarInitial = (baseline.name || "D").charAt(0).toUpperCase();

  const quickLinks = [
    { to: "/donor/notifications", icon: "bell", label: "Notifications" },
    { to: "/donor/activity", icon: "handshake", label: "Giving activity" },
    { to: "/donor/settings", icon: "settings", label: "Settings" },
  ];

  return (
    <>
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-10">

          {/* Header banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

            <div className="relative">
              <p className="text-sm font-semibold text-accent-200">Your account</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My profile</h1>
              <p className="mt-2 max-w-xl text-base text-primary-100">
                Keep your details up to date so NGOs can reach you about your offers.
              </p>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-3">

            {/* Left: identity card */}
            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <div className="group relative mx-auto h-28 w-28">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Profile"
                      className="h-28 w-28 rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-4xl font-bold text-white shadow-lg transition-transform duration-500 group-hover:scale-105">
                      {avatarInitial}
                    </div>
                  )}

                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-2xl bg-slate-900/50 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Icon name="camera" className="h-6 w-6" />
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>

                <h2 className="mt-5 text-xl font-bold text-slate-900">{baseline.name || "Donor"}</h2>
                <span
                  style={ACCENT_BG}
                  className="mt-2 inline-block rounded-md px-2.5 py-1 text-xs font-bold text-white"
                >
                  Donor
                </span>

                <div className="mt-6 text-left">
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-semibold text-slate-600">Profile completeness</span>
                    <span className="font-bold text-primary-700">{completion.pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-primary-50">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all duration-700"
                      style={{ width: `${completion.pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {completion.done} of {completion.total} steps done
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                {quickLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-primary-50 hover:pl-4 hover:text-primary-700"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                        <Icon name={link.icon} className="h-4 w-4" />
                      </span>
                      {link.label}
                    </span>
                    <Icon name="arrowRight" className="h-4 w-4 text-slate-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary-600" />
                  </Link>
                ))}
              </div>
            </aside>

            {/* Right: edit form */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">
                  Personal details
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Edit your information</h2>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FieldLabel>Full name</FieldLabel>
                  <Input
                    icon="user"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    error={errors.name}
                  />
                </div>

                <div>
                  <FieldLabel hint="Cannot be changed">Email</FieldLabel>
                  <Input icon="mail" type="email" value={storedUser?.email || ""} disabled readOnly />
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                    <Icon name="lock" className="h-3 w-3" />
                    Contact support to update your email
                  </p>
                </div>

                <div>
                  <FieldLabel>Phone number</FieldLabel>
                  <Input
                    icon="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+92 300 0000000"
                    error={errors.phone}
                  />
                </div>

                <div className="sm:col-span-2">
                  <FieldLabel>City</FieldLabel>
                  <Input
                    icon="mapPin"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Your city"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className={`text-xs ${isDirty ? "font-semibold text-accent-600" : "text-slate-400"}`}>
                  {isDirty ? "You have unsaved changes" : "All changes saved"}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={handleDiscard}
                    disabled={!isDirty || saving}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                  >
                    <Icon name="undo" className="h-4 w-4" />
                    Discard
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={!isDirty || saving}
                    className="flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-md"
                  >
                    <Icon name={saving ? "undo" : "save"} className={`h-4 w-4 ${saving ? "animate-spin" : ""}`} />
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Footer band */}
          <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold">Thank you for giving.</p>
                <p className="text-sm text-accent-50">Your details help NGOs coordinate with you quickly.</p>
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

      {/* Toast */}
      {toast && (
        <div
          className={`portal-item fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium text-white shadow-2xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          <Icon name={toast.type === "success" ? "check" : "alert"} className="h-5 w-5 shrink-0" />
          {toast.text}
        </div>
      )}
    </>
  );
}

export default Profile;
