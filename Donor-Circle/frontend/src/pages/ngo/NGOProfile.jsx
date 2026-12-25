import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import { fileUrl } from "../../config";
import {
  ACCENT_BG,
  API,
  Field,
  FooterBand,
  Icon,
  PageHeader,
  SectionTitle,
  SelectField,
  Toast,
  useToast,
} from "../../components/donor/DonorUI";

const PHONE_PATTERN = /^[+0-9\s-]{7,20}$/;

const TEAM_OPTIONS = [
  { value: "1–10 members", label: "1–10 members" },
  { value: "11–50 members", label: "11–50 members" },
  { value: "51–200 members", label: "51–200 members" },
  { value: "200+ members", label: "200+ members" },
];

const FOCUS_OPTIONS = [
  { value: "Health & Medical", label: "Health & Medical" },
  { value: "Education", label: "Education" },
  { value: "Food & Relief", label: "Food & Relief" },
  { value: "Blood Donation", label: "Blood Donation" },
  { value: "Multiple Causes", label: "Multiple Causes" },
];

const QUICK_LINKS = [
  { to: "/ngo/dashboard", icon: "clipboard", label: "Dashboard" },
  { to: "/ngo/my-needs", icon: "heart", label: "My needs" },
  { to: "/ngo/settings", icon: "settings", label: "Settings" },
];

// Only the text fields that are editable in this form
const textOf = (values) => ({
  ngoName: values.ngoName,
  registrationNumber: values.registrationNumber,
  phone: values.phone,
  address: values.address,
});

function TextArea({ className = "", ...props }) {
  return (
    <div className={className}>
      <textarea
        {...props}
        className="donor-font w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium leading-6 text-slate-900 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-primary-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-100 disabled:bg-slate-50 disabled:text-slate-500"
      />
    </div>
  );
}

function FieldLabel({ children }) {
  return <label className="donor-font mb-2 block text-sm font-semibold text-slate-700">{children}</label>;
}

function NGOProfile() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  // Values as they are saved on the server (photo included)
  const [baseline, setBaseline] = useState({
    ngoName: storedUser?.ngoName || "",
    registrationNumber: storedUser?.registrationNumber || "",
    phone: storedUser?.phone || "",
    address: storedUser?.address || "",
    photo: storedUser?.photo || "",
  });
  const [form, setForm] = useState(() => textOf(baseline));
  const [photoFile, setPhotoFile] = useState(null); // chosen, not saved yet
  const [photoPreview, setPhotoPreview] = useState(null); // local preview of photoFile
  const [documents, setDocuments] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, showToast] = useToast();

  // Organisation details (display only, same as before)
  const [org, setOrg] = useState({
    foundedYear: "",
    website: "",
    teamSize: TEAM_OPTIONS[0].value,
    focus: FOCUS_OPTIONS[0].value,
    about: "",
  });

  // Free the preview URL when it changes or the page unmounts
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (res.ok) {
          const next = {
            ngoName: data.ngoName || "",
            registrationNumber: data.registrationNumber || "",
            phone: data.phone || "",
            address: data.address || "",
            photo: data.photo || data.user?.photo || "",
          };
          setDocuments(data.documents || []);
          setBaseline(next);
          setForm(textOf(next));
        }
      } catch (err) {
        console.log(err);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  const savedPhotoUrl = baseline.photo ? fileUrl(baseline.photo) : null;
  const displayPhoto = photoPreview || savedPhotoUrl;

  const isDirty =
    form.ngoName !== baseline.ngoName ||
    form.registrationNumber !== baseline.registrationNumber ||
    form.phone !== baseline.phone ||
    form.address !== baseline.address ||
    !!photoFile;

  // Completeness is based on SAVED data, so it matches what the server really has
  const completion = useMemo(() => {
    const checks = [
      !!baseline.ngoName.trim(),
      !!baseline.registrationNumber.trim(),
      !!baseline.phone.trim(),
      !!baseline.address.trim(),
      documents.length > 0,
      !!baseline.photo,
    ];
    const done = checks.filter(Boolean).length;
    return { done, total: checks.length, pct: Math.round((done / checks.length) * 100) };
  }, [baseline, documents]);

  const verified = storedUser?.verificationStatus === "approved";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!form.ngoName.trim()) next.ngoName = "Please enter your organisation name.";
    if (form.phone.trim() && !PHONE_PATTERN.test(form.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }
    return next;
  };

  const handleDiscard = () => {
    setForm(textOf(baseline));
    setPhotoFile(null);
    setPhotoPreview(null);
    setErrors({});
  };

  const handleSave = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const token = localStorage.getItem("token");
    const textData = {
      ngoName: form.ngoName.trim(),
      registrationNumber: form.registrationNumber.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };

    let requestBody;
    let headers = { Authorization: `Bearer ${token}` };

    if (photoFile) {
      // Photo chosen: send everything as multipart form data
      requestBody = new FormData();
      Object.entries(textData).forEach(([key, value]) => requestBody.append(key, value));
      requestBody.append("photo", photoFile);
    } else {
      // No photo: plain JSON, works with the current backend
      requestBody = JSON.stringify(textData);
      headers = { ...headers, "Content-Type": "application/json" };
    }

    setSaving(true);

    try {
      const res = await fetch(`${API}/auth/profile`, {
        method: "PUT",
        headers,
        body: requestBody,
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Update failed");
        return;
      }

      const user = data.user || {};
      localStorage.setItem("user", JSON.stringify(user));

      const saved = {
        ngoName: user.ngoName ?? textData.ngoName,
        registrationNumber: user.registrationNumber ?? textData.registrationNumber,
        phone: user.phone ?? textData.phone,
        address: user.address ?? textData.address,
        photo: user.photo ?? baseline.photo,
      };

      setBaseline(saved);
      setForm(textOf(saved));
      setPhotoFile(null);
      setPhotoPreview(null);
      showToast("success", "Profile updated successfully.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const initial = (form.ngoName || storedUser?.name || "N").charAt(0).toUpperCase();

  return (
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-10">
          <PageHeader
            backFallback="/ngo/dashboard"
            eyebrow="Organisation"
            title="NGO profile"
            subtitle="Keep your organisation's details accurate so donors can trust your requests."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left column */}
            <aside className="space-y-6">
              {/* Identity card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <div className="group relative mx-auto h-24 w-24">
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt="Organisation logo"
                      className="h-24 w-24 rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="donor-display flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-4xl font-bold text-white shadow-lg transition-transform duration-500 group-hover:scale-105">
                      {initial}
                    </div>
                  )}

                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-2xl bg-slate-900/50 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Icon name="camera" className="h-6 w-6" />
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>

                <h2 className="donor-display mt-5 text-xl font-bold text-slate-900">
                  {baseline.ngoName || storedUser?.name || "Your organisation"}
                </h2>

                <span
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                    verified ? "bg-primary-600 text-white" : "text-white"
                  }`}
                  style={verified ? undefined : ACCENT_BG}
                >
                  <Icon name={verified ? "check" : "clock"} className="h-3.5 w-3.5" />
                  {verified ? "Verified" : "Pending verification"}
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

              {/* Documents */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="donor-display text-base font-bold text-slate-900">Verification documents</p>
                <p className="mt-1 text-xs text-slate-500">Submitted during registration for admin review.</p>

                <div className="mt-4 space-y-2">
                  {!loadingProfile && documents.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                      No documents found.
                    </p>
                  )}

                  {documents.map((doc) => (
                    <div
                      key={doc._id || doc.fileName}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
                    >
                      <a
                        href={fileUrl(doc.fileName)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-w-0 items-center gap-2 text-sm font-semibold text-primary-700 transition-colors hover:text-accent-600"
                      >
                        <Icon name="clipboard" className="h-4 w-4 shrink-0" />
                        <span className="truncate">{doc.originalName}</span>
                      </a>
                      <span className="shrink-0 rounded-md bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-700">
                        {doc.status || "Submitted"}
                      </span>
                    </div>
                  ))}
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

            {/* Right column: forms */}
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <SectionTitle eyebrow="Basic information" title="Organisation details" />

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    className="sm:col-span-2"
                    label="Organisation name"
                    icon="building"
                    name="ngoName"
                    type="text"
                    value={form.ngoName}
                    onChange={handleChange}
                    placeholder="Your organisation name"
                    error={errors.ngoName}
                  />

                  <Field
                    label="Registration number"
                    icon="clipboard"
                    name="registrationNumber"
                    type="text"
                    value={form.registrationNumber}
                    onChange={handleChange}
                    placeholder="e.g. SECP-12345"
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
                    label="Phone"
                    icon="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+92 300 0000000"
                    error={errors.phone}
                  />

                  <div className="sm:col-span-2">
                    <FieldLabel>Address</FieldLabel>
                    <TextArea
                      name="address"
                      rows={3}
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Office address"
                    />
                  </div>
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

              {/* Organisation extras (display only, not saved yet) */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <SectionTitle eyebrow="About" title="Organisation profile" />

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    label="Founded year"
                    icon="clock"
                    type="text"
                    value={org.foundedYear}
                    onChange={(e) => setOrg((p) => ({ ...p, foundedYear: e.target.value }))}
                    placeholder="e.g. 2019"
                  />

                  <Field
                    label="Website"
                    type="text"
                    value={org.website}
                    onChange={(e) => setOrg((p) => ({ ...p, website: e.target.value }))}
                    placeholder="www.yourorganisation.org"
                  />

                  <div>
                    <FieldLabel>Team size</FieldLabel>
                    <SelectField
                      value={org.teamSize}
                      onChange={(v) => setOrg((p) => ({ ...p, teamSize: v }))}
                      options={TEAM_OPTIONS}
                      icon="users"
                    />
                  </div>

                  <div>
                    <FieldLabel>Primary focus area</FieldLabel>
                    <SelectField
                      value={org.focus}
                      onChange={(v) => setOrg((p) => ({ ...p, focus: v }))}
                      options={FOCUS_OPTIONS}
                      icon="heart"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <FieldLabel>About the organisation</FieldLabel>
                    <TextArea
                      rows={4}
                      value={org.about}
                      onChange={(e) => setOrg((p) => ({ ...p, about: e.target.value }))}
                      placeholder="Tell donors what your organisation does and who it helps."
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>

          <FooterBand
            icon="heart"
            title="Trust builds giving."
            text="A complete profile helps donors feel confident about every request."
            to="/ngo/dashboard"
            label="Back to dashboard"
          />
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default NGOProfile;
