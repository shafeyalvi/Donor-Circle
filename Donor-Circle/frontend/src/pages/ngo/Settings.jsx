import { useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

function Settings() {
  const token = localStorage.getItem("token");

  const [openSection, setOpenSection] = useState(null);
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdatePassword = async () => {
    setPasswordMessage("");

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage("New passwords do not match");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/change-password`, {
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

      const data = await response.json();

      if (response.ok) {
        setPasswordMessage("Password updated successfully!");
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPasswordMessage(data.message || "Failed to update password");
      }
    } catch (err) {
      setPasswordMessage("Server error");
    }

    setChangingPassword(false);
  };

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-primary-900">Settings</h1>
        <p className="mt-2 text-slate-600">
          Manage your account security and preferences.
        </p>

        <div className="mt-8 max-w-2xl space-y-3">

          {/* Change Password */}
          <div className="rounded-2xl bg-white shadow-sm">
            <button
              onClick={() => toggleSection("password")}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
            >
              <span className="text-lg font-bold text-slate-900">Change Password</span>
              <span className="text-slate-400">
                {openSection === "password" ? "▲" : "▼"}
              </span>
            </button>

            {openSection === "password" && (
              <div className="space-y-4 border-t border-primary-50 px-6 py-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                </div>

                {passwordMessage && (
                  <p className={`text-sm font-semibold ${passwordMessage.includes("success") ? "text-green-600" : "text-red-600"}`}>
                    {passwordMessage}
                  </p>
                )}

                <button
                  onClick={handleUpdatePassword}
                  disabled={changingPassword}
                  className="rounded-xl bg-primary-600 px-5 py-3 font-bold text-white hover:bg-primary-700 disabled:opacity-50"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            )}
          </div>

          {/* Notification Preferences */}
          <div className="rounded-2xl bg-white shadow-sm">
            <button
              onClick={() => toggleSection("notifications")}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
            >
              <span className="text-lg font-bold text-slate-900">Notification Preferences</span>
              <span className="text-slate-400">
                {openSection === "notifications" ? "▲" : "▼"}
              </span>
            </button>

            {openSection === "notifications" && (
              <div className="space-y-4 border-t border-primary-50 px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">Email Notifications</p>
                    <p className="text-sm text-slate-500">Get updates via email.</p>
                  </div>
                  <button
                    onClick={() => setEmailNotif(!emailNotif)}
                    className={`h-7 w-12 rounded-full transition ${
                      emailNotif ? "bg-primary-600" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white transition-transform ${
                        emailNotif ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">SMS Notifications</p>
                    <p className="text-sm text-slate-500">Get text alerts for urgent updates.</p>
                  </div>
                  <button
                    onClick={() => setSmsNotif(!smsNotif)}
                    className={`h-7 w-12 rounded-full transition ${
                      smsNotif ? "bg-primary-600" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white transition-transform ${
                        smsNotif ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <span className="text-lg font-bold text-accent-700">Danger Zone</span>
            <p className="mt-2 text-sm text-slate-500">
              Deleting your account is permanent and cannot be undone.
            </p>
            <button className="mt-4 rounded-xl border border-accent-500 px-5 py-3 font-bold text-accent-700 hover:bg-accent-50">
              Delete Account
            </button>
          </div>

        </div>

      </div>
    </>
  );
}

export default Settings;