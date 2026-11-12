import { useEffect, useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import { API_URL, fileUrl } from "../../config";

function NGOProfile() {
  const storedUser = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

const [formData, setFormData] = useState({
  ngoName: storedUser?.ngoName || "",
  registrationNumber: storedUser?.registrationNumber || "",
  phone: storedUser?.phone || "",
  address: storedUser?.address || "",
});

const [saving, setSaving] = useState(false);
const [documents, setDocuments] = useState([]);

useEffect(() => {
  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok) {
        setDocuments(data.documents || []);
        setFormData({
          ngoName: data.ngoName || "",
          registrationNumber: data.registrationNumber || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  fetchProfile();
}, []);

const handleChange = (e) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
};

const handleSave = async () => {
  setSaving(true);
  try {
    const response = await fetch(`${API_URL}/api/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("Profile updated successfully!");
    } else {
      alert(data.message || "Update failed");
    }
  } catch (err) {
    alert("Server error");
  }
  setSaving(false);
};
  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-primary-900">NGO Profile</h1>
        <p className="mt-2 text-slate-500">
          Manage your organization's information.
        </p>

        <div className="mt-8 max-w-3xl space-y-6">

          {/* Header card */}
<div className="rounded-2xl bg-white p-8 shadow-sm">
  <div className="flex items-center gap-4">
    
    <div>
      <h2 className="text-xl font-bold text-primary-900">{formData.ngoName || storedUser?.name}</h2>
      <span
        className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
          storedUser?.verificationStatus === "approved"
            ? "bg-green-50 text-green-600"
            : "bg-accent-50 text-accent-700"
        }`}
      >
        {storedUser?.verificationStatus === "approved" ? "✓ Verified" : "Pending"}
      </span>
    </div>
  </div>
</div>

          {/* Basic Information */}
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h3 className="text-lg font-bold text-primary-900">Basic Information</h3>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
             <div>
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    NGO Name
  </label>
  <input
    type="text"
    name="ngoName"
    value={formData.ngoName}
    onChange={handleChange}
    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
  />
</div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Registration Number
                </label>
                <input
  type="text"
  name="registrationNumber"
  value={formData.registrationNumber}
  onChange={handleChange}
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email
                </label>
                <input
  type="email"
  defaultValue={storedUser?.email}
  disabled
  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none text-slate-500"
/>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone
                </label>
                <input
  type="tel"
  name="phone"
  value={formData.phone}
  onChange={handleChange}
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Address
                </label>
                <textarea
  name="address"
  value={formData.address}
  onChange={handleChange}
  rows="3"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
></textarea>
              </div>
            </div>
          </div>

          {/* Organization Details */}
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h3 className="text-lg font-bold text-primary-900">Organization Details</h3>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Founded Year
                </label>
                <input
                  type="text"
                  defaultValue="2019"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Website
                </label>
                <input
                  type="text"
                  placeholder="www.hopefoundation.org"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Team Size
                </label>
                <select className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100">
                  <option>1–10 members</option>
                  <option>11–50 members</option>
                  <option>51–200 members</option>
                  <option>200+ members</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Primary Focus Area
                </label>
                <select className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100">
                  <option>Health & Medical</option>
                  <option>Education</option>
                  <option>Food & Relief</option>
                  <option>Blood Donation</option>
                  <option>Multiple Causes</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  About the Organization
                </label>
                <textarea
                  rows="4"
                  defaultValue="Hope Foundation is a registered NGO working across Sindh to provide blood, medical and emergency support to underprivileged patients."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                ></textarea>
              </div>
            </div>
          </div>

          {/* Verification Documents */}
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <h3 className="text-lg font-bold text-primary-900">Verification Documents</h3>
            <p className="mt-1 text-sm text-slate-500">
              Documents submitted during registration for admin review.
            </p>

            <div className="mt-5 space-y-3">
  {documents.length === 0 && (
    <p className="text-sm text-slate-400">No documents found.</p>
  )}

  {documents.map((doc) => (
    <div
      key={doc._id || doc.fileName}
      className="flex items-center justify-between rounded-xl border border-primary-50 px-4 py-3"
    >
      <a
        href={fileUrl(doc.fileName)}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-semibold text-primary-700 hover:underline"
      >
        {doc.originalName}
      </a>
      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
        Approved
      </span>
    </div>
  ))}
</div>
              
          </div>

          <button
  onClick={handleSave}
  disabled={saving}
  className="mt-8 rounded-xl bg-primary-600 px-6 py-3 font-bold text-white hover:bg-primary-700 disabled:opacity-50"
>
  {saving ? "Saving..." : "Save Changes"}
</button>

        </div>

      </div>
    </>
  );
}

export default NGOProfile;