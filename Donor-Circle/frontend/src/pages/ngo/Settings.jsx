import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NGONavbar from "../../components/NGONavbar";
import { useAuth } from "../../context/AuthContext";
import {
  ACCENT_BG,
  API,
  Field,
  FooterBand,
  Icon,
  PageHeader,
  Toast,
  Toggle,
  useToast,
} from "../../components/donor/DonorUI";

const PREF_KEY = "ngoNotificationPrefs";
const MIN_LENGTH = 8;
const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["bg-slate-300", "bg-accent-400", "bg-accent-500", "bg-primary-400", "bg-primary-600"];
const DEFAULT_PREFS = { email: true, sms: false, responses: true };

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
    return JSON.parse(localStorage.getItem(PREF_KEY)) || DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
};

/* ---------- Collapsible section ---------- */
function Section({ icon, title, subtitle, open, onToggle, children }) {
  return (
    <div className="donor-font overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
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
            <span className="block text-sm text-slate-500">{subtitle}</span>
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

      <div className={`grid transition-all duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 px-6 py-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Show/hide button for password fields ---------- */
function EyeButton({ show, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={show ? "Hide password" : "Show password"}
      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
    >
      <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
    </button>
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

  const [toast, showToast] = useToast();

  useEffect(() => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  }, [prefs]);

  // Close the delete dialog with Escape
  useEffect(() => {
    if (!deleteOpen) return;
    const onKey = (e) => e.key === "Escape" && setDeleteOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteOpen]);

  const toggleSection = (key) => setOpenSection((cur) => (cur === key ? null : key));
  const toggleShow = (field) => setShowPw((prev) => ({ ...prev, [field]: !prev[field] }));

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    if (pwErrors[name]) setPwErrors((prev) => ({ ...prev, [name]: undefined }));
  };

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
      const res = await fetch(`${API}/auth/change-password`, {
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
      const res = await fetch(`${API}/auth/account`, {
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
    <div className="donor-font min-h-screen bg-slate-50">
      <NGONavbar />

      <div className="portal-page px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-3xl space-y-10">
          <PageHeader
            backFallback="/ngo/dashboard"
            eyebrow="Account"
            title="Settings"
            subtitle="Manage your password, notifications and account security."
          />

          <div className="space-y-4">
            {/* Password */}
            <Section
              icon="lock"
              title="Change password"
              subtitle="Use a strong password you don't use elsewhere."
              open={openSection === "password"}
              onToggle={() => toggleSection("password")}
            >
              <div className="space-y-6">
                <Field
                  label="Current password"
                  icon="lock"
                  name="currentPassword"
                  type={showPw.currentPassword ? "text" : "password"}
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  error={pwErrors.currentPassword}
                  autoComplete="current-password"
                  rightSlot={<EyeButton show={showPw.currentPassword} onClick={() => toggleShow("currentPassword")} />}
                />

                <div>
                  <Field
                    label="New password"
                    icon="lock"
                    name="newPassword"
                    type={showPw.newPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="At least 8 characters"
                    error={pwErrors.newPassword}
                    autoComplete="new-password"
                    rightSlot={<EyeButton show={showPw.newPassword} onClick={() => toggleShow("newPassword")} />}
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
                      <p className="mt-1.5 text-xs text-slate-500">
                        Strength: <span className="font-semibold text-slate-700">{STRENGTH_LABELS[strength]}</span>
                      </p>
                    </div>
                  )}
                </div>

                <Field
                  label="Confirm new password"
                  icon="lock"
                  name="confirmPassword"
                  type={showPw.confirmPassword ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Re-enter new password"
                  error={pwErrors.confirmPassword}
                  autoComplete="new-password"
                  rightSlot={<EyeButton show={showPw.confirmPassword} onClick={() => toggleShow("confirmPassword")} />}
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
              subtitle="Choose how we reach you about donor activity."
              open={openSection === "notifications"}
              onToggle={() => toggleSection("notifications")}
            >
              <div className="space-y-2">
                <Toggle
                  icon="mail"
                  label="Email notifications"
                  description="Get updates about your needs by email."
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
                  icon="handshake"
                  label="Donor responses"
                  description="Alert me when a donor responds to a need."
                  checked={prefs.responses}
                  onChange={(v) => setPrefs((p) => ({ ...p, responses: v }))}
                />
              </div>
            </Section>

            {/* Danger zone */}
            <div className="donor-font overflow-hidden rounded-2xl border border-accent-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                    <Icon name="alert" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="donor-display text-base font-bold text-slate-900">Delete account</p>
                    <p className="text-sm text-slate-500">This is permanent and cannot be undone.</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setDeleteText("");
                    setDeleteOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-accent-300 px-4 py-2.5 text-sm font-semibold text-accent-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-500 hover:bg-accent-500 hover:text-white hover:shadow-lg"
                >
                  <Icon name="trash" className="h-4 w-4" />
                  Delete account
                </button>
              </div>
            </div>
          </div>

          <FooterBand
            icon="heart"
            title="Need help with your account?"
            text="Our team is here if you get stuck."
            to="/ngo/profile"
            label="Go to profile"
          />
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
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your organisation's needs and responses will be removed. Type{" "}
              <span className="font-bold text-slate-800">DELETE</span> to confirm.
            </p>

            <input
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              placeholder="Type DELETE"
              className="donor-font mt-4 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-accent-400 focus:ring-4 focus:ring-accent-100"
            />

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteOpen(false)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteText !== "DELETE" || deleting}
                style={ACCENT_BG}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete account"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </div>
  );
}

export default Settings;
