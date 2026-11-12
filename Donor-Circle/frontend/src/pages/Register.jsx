import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config";

function Register() {
  const [userType, setUserType] = useState("donor");
  const [formData, setFormData] = useState({
  name: "",
  email: "",
  phone: "",
  password: "",
  ngoName: "",
  registrationNumber: "",
  address: "",
});

const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [documents, setDocuments] = useState([]);

const handleFileChange = (e) => {
  setDocuments(Array.from(e.target.files));
};

const handleChange = (e) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
};
const handleSubmit = async () => {
  setError("");

  if (userType === "ngo" && documents.length === 0) {
    setError("Please upload at least one verification document");
    return;
  }

  setLoading(true);

  try {
    // Files bhejne ke liye JSON nahi, FormData use hota hai
    const body = new FormData();
    Object.entries(formData).forEach(([key, value]) => body.append(key, value));
    body.append("role", userType);

    if (userType === "ngo") {
      documents.forEach((file) => body.append("documents", file));
    }

    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      body,
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.message || "Something went wrong");
      setLoading(false);
      return;
    }

    alert("Registration successful! Please login.");
  } catch (err) {
    setError("Server error. Please try again.");
  }

  setLoading(false);
};

  return (
    <div className="min-h-[calc(100vh-73px)] bg-bgsoft px-6 py-12 ">

      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-xl md:p-12">

        {/* Heading */}
        <div className="text-center">
          <h1 className="text-3xl font-black text-slate-900">
            Create Your Account
          </h1>

          <p className="mt-2 text-slate-500">
            Join Donor Circle and make a difference
          </p>
        </div>

        {/* User Type */}
        <div className="mt-8">
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            I want to register as
          </label>

          <div className="grid gap-4 md:grid-cols-2">

            {/* Donor */}
            <button
              type="button"
              onClick={() => setUserType("donor")}
              className={`rounded-2xl border-2 p-5 text-left transition ${
                userType === "donor"
                  ? "border-primary-600 bg-primary-50"
                  : "border-slate-200 hover:border-red-300"
              }`}
            >
              <div className="text-3xl">❤️</div>

              <h2 className="mt-3 text-xl font-bold text-slate-900">
                Donor
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                I want to help people and support NGO needs.
              </p>
            </button>

            {/* NGO */}
            <button
              type="button"
              onClick={() => setUserType("ngo")}
              className={`rounded-2xl border-2 p-5 text-left transition ${
                userType === "ngo"
                  ? "border-primary-600 bg-primary-50"
                  : "border-slate-200 hover:border-red-300"
              }`}
            >
              <div className="text-3xl">🏢</div>

              <h2 className="mt-3 text-xl font-bold text-slate-900">
                NGO
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                I represent an NGO and want to post donation needs.
              </p>
            </button>

          </div>
        </div>

        {/* Registration Form */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            <input
  type="text"
  name="name"
  value={formData.name}
  onChange={handleChange}
  placeholder="Enter your full name"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Address
            </label>

           <input
  type="email"
  name="email"
  value={formData.email}
  onChange={handleChange}
  placeholder="Enter your email"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Phone Number
            </label>

           <input
  type="tel"
  name="phone"
  value={formData.phone}
  onChange={handleChange}
  placeholder="03XX XXXXXXX"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <input
  type="password"
  name="password"
  value={formData.password}
  onChange={handleChange}
  placeholder="Create a password"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
          </div>

        </div>

        {/* NGO Information */}
        {userType === "ngo" && (
          <div className="mt-8 rounded-2xl border border-primary-100 bg-primary-50 p-6">

            <h2 className="text-xl font-bold text-slate-900">
              NGO Information
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              NGO accounts require verification by the Donor Circle
              administrator.
            </p>

            <div className="mt-5 space-y-5">

              {/* NGO Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NGO Name
                </label>

                <input
  type="text"
  name="ngoName"
  value={formData.ngoName}
  onChange={handleChange}
  placeholder="Enter NGO name"
  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
              </div>

              {/* Registration Number */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NGO Registration Number
                </label>

               <input
  type="text"
  name="registrationNumber"
  value={formData.registrationNumber}
  onChange={handleChange}
  placeholder="Enter registration number"
  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
              </div>

              {/* Address */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NGO Address
                </label>

                <textarea
  name="address"
  value={formData.address}
  onChange={handleChange}
  rows="3"
  placeholder="Enter complete NGO address"
  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
></textarea>
              </div>

              {/* Documents */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Verification Documents
                </label>

                <input
  type="file"
  multiple
  accept=".pdf,.jpg,.jpeg,.png"
  onChange={handleFileChange}
  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
/>

{documents.length > 0 && (
  <ul className="mt-3 space-y-1">
    {documents.map((file) => (
      <li key={file.name} className="text-xs font-semibold text-primary-700">
        {file.name}
      </li>
    ))}
  </ul>
)}

                <p className="mt-2 text-xs text-slate-500">
                  Upload documents required for NGO verification.
                </p>
              </div>

            </div>
          </div>
        )}
<p className="mt-2 text-xs text-slate-500">
  Upload up to 5 files (PDF, JPG or PNG, max 5 MB each).
</p>
        {/* Error message */}
{error && (
  <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
    {error}
  </p>
)}

{/* Register Button */}
<button
  type="button"
  onClick={handleSubmit}
  disabled={loading}
  className="mt-8 w-full rounded-xl bg-primary-600 px-5 py-3 font-bold text-white transition hover:bg-primary-700 disabled:opacity-50"
>
  {loading ? "Creating Account..." : `Create ${userType === "ngo" ? "NGO" : "Donor"} Account`}
</button>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-primary-600 hover:text-primary-700"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
    
  );
}

export default Register;