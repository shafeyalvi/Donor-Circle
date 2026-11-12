import { useState } from "react";
import DonorNavbar from "../../components/DonorNavbar";
import { API_URL } from "../../config";

function Profile() {
  const [profileImage, setProfileImage] = useState(null);

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    name: storedUser?.name || "",
    phone: storedUser?.phone || "",
  });

  const [saving, setSaving] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
    }
  };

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
      <DonorNavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-slate-900">My Profile</h1>
        <p className="mt-2 text-slate-600">
          Manage your account information.
        </p>

        <div className="mx-auto mt-8 max-w-2xl rounded-2xl bg-white p-8 shadow-sm">

          {/* Profile Picture Section */}
          <div className="flex items-center gap-5">

            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-3xl font-bold text-primary-600">
                {storedUser?.name?.charAt(0) || "D"}
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-900">{storedUser?.name}</h2>
              <p className="text-sm text-slate-500">Donor</p>

              <label className="mt-2 inline-block cursor-pointer rounded-xl border border-primary-200 px-4 py-2 text-sm font-semibold text-primary-600 hover:bg-primary-50">
                Change Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

          </div>

          {/* Form Fields */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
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
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                City
              </label>
              <input
                type="text"
                defaultValue="Karachi"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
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

export default Profile;