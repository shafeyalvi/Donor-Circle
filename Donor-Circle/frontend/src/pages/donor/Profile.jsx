import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import {
  ACCENT_BG,
  API,
  FooterBand,
  Icon,
  Field,
  PageHeader,
  Toast,
  useToast,
} from "../../components/donor/DonorUI";


const PHONE_PATTERN = /^[+0-9\s-]{7,20}$/;

const QUICK_LINKS = [
  { to: "/donor/notifications", icon: "bell", label: "Notifications" },
  { to: "/donor/activity", icon: "handshake", label: "My responses" },
  { to: "/donor/settings", icon: "settings", label: "Settings" },
];

function Profile() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  // Values as they are saved on the server
  const initialValues = useMemo(
    () => ({
      name: storedUser?.name || "",
      phone: storedUser?.phone || "",
      city: storedUser?.city || "Karachi",
      photo: storedUser?.photo || "",
    }),
    []
  );

  const [baseline, setBaseline] = useState(initialValues); // last saved values
  const [form, setForm] = useState({
    name: initialValues.name,
    phone: initialValues.phone,
    city: initialValues.city,
  });
  const [photoFile, setPhotoFile] = useState(null); // chosen, not saved yet
  const [photoPreview, setPhotoPreview] = useState(null); // local preview of photoFile
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, showToast] = useToast();

  // Free the preview URL when it changes or the page unmounts
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

    const savedPhotoUrl = baseline.photo || null;

  useEffect(() => {
    fetch(`${API}/auth/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((u) => {
        if (!u) return;
        const saved = { name: u.name || "", phone: u.phone || "", city: u.city || "Karachi", photo: u.photo || "" };
        setBaseline(saved);
        setForm({ name: saved.name, phone: saved.phone, city: saved.city });
      })
      .catch(() => {});
  }, []);
  const displayPhoto = photoPreview || savedPhotoUrl;

  const isDirty =
    form.name !== baseline.name ||
    form.phone !== baseline.phone ||
    form.city !== baseline.city ||
    !!photoFile;

  // Completeness is based on SAVED data, so it matches what the server really has
  const completion = useMemo(() => {
    const checks = [
      !!baseline.name.trim(),
      !!baseline.phone.trim(),
      !!baseline.city.trim(),
      !!baseline.photo,
    ];
    const done = checks.filter(Boolean).length;
    return { done, total: checks.length, pct: Math.round((done / checks.length) * 100) };
  }, [baseline]);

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

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 200;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 200, 200);
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200);
      const data = canvas.toDataURL("image/jpeg", 0.8);
      setPhotoFile(data);
      setPhotoPreview(data);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => showToast("error", "Please choose a JPG or PNG image.");
    img.src = url;
  };

  const handleDiscard = () => {
    setForm({ name: baseline.name, phone: baseline.phone, city: baseline.city });
    setPhotoFile(null);
    setPhotoPreview(null);
    setErrors({});
  };

  const handleSave = async () => {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

        const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
    };
    if (photoFile) body.photo = photoFile;

    setSaving(true);
    try {
      const res = await fetch(`${API}/auth/profile`, {
        method: "PUT",
         headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Update failed");
        return;
      }

      const user = data.user || {};
      localStorage.setItem("user", JSON.stringify(user));

      const saved = {
        name: user.name ?? form.name.trim(),
        phone: user.phone ?? form.phone.trim(),
        city: user.city ?? form.city.trim(),
        photo: user.photo ?? baseline.photo,
      };

      setBaseline(saved);
      setForm({ name: saved.name, phone: saved.phone, city: saved.city });
      setPhotoFile(null);
      setPhotoPreview(null);
      showToast("success", "Profile updated successfully.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const avatarInitial = (baseline.name || "D").charAt(0).toUpperCase();

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <DonorNavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-10">
          <PageHeader
            eyebrow="Your account"
            title="My profile"
            subtitle="Keep your details up to date so NGOs can reach you about your offers."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left: identity card */}
            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <div className="group relative mx-auto h-28 w-28">
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt="Profile"
                      className="h-28 w-28 rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="donor-display flex h-28 w-28 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-4xl font-bold text-white shadow-lg transition-transform duration-500 group-hover:scale-105">
                      {avatarInitial}
                    </div>
                  )}

                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-2xl bg-slate-900/50 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Icon name="camera" className="h-6 w-6" />
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>

                <h2 className="donor-display mt-5 text-xl font-bold text-slate-900">
                  {baseline.name || "Donor"}
                </h2>
                <span
                  style={ACCENT_BG}
                  className="donor-font mt-2 inline-block rounded-md px-2.5 py-1 text-xs font-bold text-white"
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

              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                {QUICK_LINKS.map((link) => (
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
                    <Icon
                      name="arrowRight"
                      className="h-4 w-4 text-slate-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary-600"
                    />
                  </Link>
                ))}
              </div>
            </aside>

            {/* Right: edit form */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
              <div className="mb-7">
                <p className="donor-font text-xs font-semibold uppercase tracking-wider text-accent-600">
                  Personal details
                </p>
                <h2 className="donor-display mt-1.5 text-xl font-bold text-slate-900">Edit your information</h2>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  className="sm:col-span-2"
                  label="Full name"
                  icon="user"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  error={errors.name}
                />

                <div>
                  <Field
                    label="Email"
                    hint="Cannot be changed"
                    icon="mail"
                    type="email"
                    value={storedUser?.email || ""}
                    disabled
                    readOnly
                  />
                  <p className="donor-font mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                    <Icon name="lock" className="h-3 w-3" />
                    Contact support to update your email
                  </p>
                </div>

                <Field
                  label="Phone number"
                  icon="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+92 300 0000000"
                  error={errors.phone}
                />

                <Field
                  className="sm:col-span-2"
                  label="City"
                  icon="mapPin"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Your city"
                />
              </div>

              {/* Actions */}
              <div className="donor-font mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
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

          <FooterBand
            icon="heart"
            title="Thank you for giving."
            text="Your details help NGOs coordinate with you quickly."
            to="/donor/needs"
            label="Browse needs"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default Profile;
