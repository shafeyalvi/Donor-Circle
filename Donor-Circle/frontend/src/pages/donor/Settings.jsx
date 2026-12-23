import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";
import { useAuth } from "../../context/AuthContext";

const ACCENT_BG = { backgroundColor: "var(--color-accent-400)" };
const PREF_KEY = "donorNotificationPrefs";
const MIN_LENGTH = 8;
const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["bg-slate-300", "bg-accent-400", "bg-accent-500", "bg-primary-400", "bg-primary-600"];

/* ---------- Icons (inline SVG, no extra packages) ---------- */
const ICON_PATHS = {
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  chevronDown: '<polyline points="6 9 12 15 18 9"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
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

/* ---------- Helpers ---------- */
const strengthOf = (pw) => {
  let score = 0;
  if (pw.length >= MIN_LENGTH) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const loadPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY)) || { email: true, sms: false, urgent: true };
  } catch {
    return { email: true, sms: false, urgent: true };
  }
};

/* ---------- Components ---------- */
function Section({ icon, title, subtitle, open, onToggle, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="flex items-center gap-4">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 ${
              open ? "bg-primary-600 text-white shadow-md" : "bg-primary-50 text-primary-700"
            }`}
          >
            <Icon name={icon} className="h-5 w-5" />
          </span>
          <span>
            <span className="donor-display block text-base font-bold text-slate-900">{title}</span>
            <span className="donor-font block text-sm text-slate-500">{subtitle}</span>
          </span>
        </span>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all duration-300 group-hover:text-primary-600 ${
            open ? "rotate-180" : ""
          }`}
        >
          <Icon name="chevronDown" className="h-4 w-4" />
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 px-6 py-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PasswordField({ label, name, value, onChange, show, onToggleShow, placeholder, error, autoComplete }) {
  return (
    <div>
      <label className="donor-font mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <Icon name="lock" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`donor-font w-full rounded-lg border bg-white py-2.5 pl-11 pr-11 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:ring-4 focus:ring-primary-100 ${
            error ? "border-accent-400 focus:border-accent-500" : "border-slate-200 focus:border-primary-400"
          }`}
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
        >
          <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="donor-font mt-1.5 text-xs font-medium text-accent-600">{error}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, label, description, icon }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-primary-50/50">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-300 ${
            checked ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-400"
          }`}
        >
          <Icon name={icon} className="h-4 w-4" />
        </span>
        <div>
          <p className="donor-display text-sm font-semibold text-slate-900">{label}</p>
          <p className="donor-font text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
          checked ? "bg-primary-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/* ---------- Page ---------- */
function Settings() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [openSection, setOpenSection] = useState("password");
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState({ currentPassword: false, newPassword: false, confirmPassword: false });
  const [pwErrors, setPwErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);

  const [prefs, setPrefs] = useState(loadPrefs);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close the delete dialog with Escape
  useEffect(() => {
    if (!deleteOpen) return;
    const onKey = (e) => e.key === "Escape" && setDeleteOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteOpen]);

  const showToast = (type, text) => setToast({ type, text });
  const toggleSection = (key) => setOpenSection((cur) => (cur === key ? null : key));

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    if (pwErrors[name]) setPwErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const toggleShow = (field) => setShowPw((prev) => ({ ...prev, [field]: !prev[field] }));

  const validatePassword = () => {
    const next = {};
    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword) next.currentPassword = "Enter your current password.";
    if (newPassword.length < MIN_LENGTH) next.newPassword = `Use at least ${MIN_LENGTH} characters.`;
    else if (newPassword === currentPassword) next.newPassword = "New password must be different.";
    if (confirmPassword !== newPassword) next.confirmPassword = "Passwords do not match.";

    return next;
  };

  const handleUpdatePassword = async () => {
    const nextErrors = validatePassword();
    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setChangingPassword(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast("error", data.message || "Failed to update password.");
        return;
      }

      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwErrors({});
      showToast("success", "Password updated successfully.");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDelete = async () => {
    if (deleteText !== "DELETE") return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/account`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast("error", data.message || "Could not delete account.");
        return;
      }
      logout();
      navigate("/login");
    } catch {
      showToast("error", "Server error. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const strength = strengthOf(passwordData.newPassword);

  return (
    <div className="donor-font">
      <DonorNavbar />

      <div className="portal-page min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-3xl space-y-10">

          {/* Header banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 p-7 text-white shadow-xl shadow-primary-900/20 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-primary-300/20 blur-3xl" />

            <div className="relative">
              <p className="donor-font text-sm font-semibold text-accent-200">Account</p>
              <h1 className="donor-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Settings</h1>
              <p className="donor-font mt-2 max-w-xl text-base text-primary-100">
                Manage your password, notifications and account security.
              </p>
            </div>
          </section>

          <div className="space-y-4">
            {/* Password */}
            <Section
              icon="lock"
              title="Change password"
              subtitle="Use a strong password you don't use elsewhere."
              open={openSection === "password"}
              onToggle={() => toggleSection("password")}
            >
              <div className="space-y-5">
                <PasswordField
                  label="Current password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  show={showPw.currentPassword}
                  onToggleShow={() => toggleShow("currentPassword")}
                  placeholder="Enter current password"
                  error={pwErrors.currentPassword}
                  autoComplete="current-password"
                />

                <div>
                  <PasswordField
                    label="New password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    show={showPw.newPassword}
                    onToggleShow={() => toggleShow("newPassword")}
                    placeholder="At least 8 characters"
                    error={pwErrors.newPassword}
                    autoComplete="new-password"
                  />

                  {passwordData.newPassword && (
                    <div className="mt-3">
                      <div className="flex gap-1.5">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                              i < strength ? STRENGTH_COLORS[strength] : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="donor-font mt-1.5 text-xs text-slate-500">
                        Strength: <span className="font-semibold text-slate-700">{STRENGTH_LABELS[strength]}</span>
                      </p>
                    </div>
                  )}
                </div>

                <PasswordField
                  label="Confirm new password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  show={showPw.confirmPassword}
                  onToggleShow={() => toggleShow("confirmPassword")}
                  placeholder="Re-enter new password"
                  error={pwErrors.confirmPassword}
                  autoComplete="new-password"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleUpdatePassword}
                    disabled={changingPassword}
                    className="donor-font flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Icon name="shield" className="h-4 w-4" />
                    {changingPassword ? "Updating..." : "Update password"}
                  </button>
                </div>
              </div>
            </Section>

            {/* Notifications */}
            <Section
              icon="bell"
              title="Notification preferences"
              subtitle="Choose how we reach you about your offers."
              open={openSection === "notifications"}
              onToggle={() => toggleSection("notifications")}
            >
              <div className="space-y-2">
                <Toggle
                  icon="mail"
                  label="Email notifications"
                  description="Get updates about your offers by email."
                  checked={prefs.email}
                  onChange={(v) => setPrefs((p) => ({ ...p, email: v }))}
                />
                <Toggle
                  icon="message"
                  label="SMS notifications"
                  description="Get text alerts for important updates."
                  checked={prefs.sms}
                  onChange={(v) => setPrefs((p) => ({ ...p, sms: v }))}
                />
                <Toggle
                  icon="alert"
                  label="Urgent needs"
                  description="Alert me when an urgent need is posted."
                  checked={prefs.urgent}
                  onChange={(v) => setPrefs((p) => ({ ...p, urgent: v }))}
                />
              </div>
            </Section>

            {/* Danger zone */}
            <div className="overflow-hidden rounded-2xl border border-accent-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                    <Icon name="alert" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="donor-display text-base font-bold text-slate-900">Delete account</p>
                    <p className="donor-font text-sm text-slate-500">This is permanent and cannot be undone.</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setDeleteText("");
                    setDeleteOpen(true);
                  }}
                  className="donor-font flex items-center gap-2 rounded-lg border border-accent-300 px-4 py-2.5 text-sm font-semibold text-accent-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-500 hover:bg-accent-500 hover:text-white hover:shadow-lg"
                >
                  <Icon name="trash" className="h-4 w-4" />
                  Delete account
                </button>
              </div>
            </div>
          </div>

          {/* Footer band */}
          <section className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-600 via-accent-500 to-accent-400 px-7 py-6 text-white shadow-lg shadow-accent-900/20 transition-shadow duration-300 hover:shadow-xl">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon name="heart" className="h-5 w-5" />
              </span>
              <div>
                <p className="donor-display font-bold">Need help with your account?</p>
                <p className="donor-font text-sm text-accent-50">Our team is here if you get stuck.</p>
              </div>
            </div>
            <Link
              to="/donor/profile"
              className="donor-font rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent-700 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-50 hover:shadow-lg"
            >
              Go to profile
            </Link>
          </section>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteOpen && (
        <div
          onClick={() => setDeleteOpen(false)}
          className="donor-font fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="portal-item w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                <Icon name="alert" className="h-6 w-6" />
              </span>
              <button
                onClick={() => setDeleteOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>

            <h3 className="donor-display mt-5 text-lg font-bold text-slate-900">Delete your account?</h3>
            <p className="donor-font mt-2 text-sm leading-6 text-slate-500">
              All your offers and updates will be removed. Type <span className="font-bold text-slate-800">DELETE</span> to confirm.
            </p>

            <input
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              placeholder="Type DELETE"
              className="donor-font mt-4 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition-all focus:border-accent-400 focus:ring-4 focus:ring-accent-100"
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteOpen(false)}
                className="donor-font flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteText !== "DELETE" || deleting}
                style={ACCENT_BG}
                className="donor-font flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete account"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`donor-font portal-item fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium text-white shadow-2xl ${
            toast.type === "success" ? "bg-primary-600" : "bg-accent-600"
          }`}
        >
          <Icon name={toast.type === "success" ? "check" : "alert"} className="h-5 w-5 shrink-0" />
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default Settings;
