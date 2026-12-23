import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config";
import OtpScreen from "./OtpScreen";


const ICON_PATHS = {
  user: "M20 21a8 8 0 00-16 0M12 13a4 4 0 100-8 4 4 0 000 8",
  mail: "M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zM3 7l9 6 9-6",
  phone:
    "M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 013.1 4.2 2 2 0 015.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L9 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z",
  lock: "M5 11h14v10H5zM7 11V7a5 5 0 0110 0v4",
  building: "M3 21h18M5 21V7l7-4 7 4v14M9 9h2M13 9h2M9 13h2M13 13h2M10 21v-4h4v4",
  hash: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4",
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
  file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h8",
  alert: "M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
  check: "M5 13l4 4L19 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  heart: "M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.6 1-1.1a5.5 5.5 0 000-7.7z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function Field({ label, icon, className = "", ...props }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon name={icon} className="h-5 w-5" />
          </span>
        )}
        <input
          {...props}
          className={`w-full rounded-xl border border-slate-300 bg-white py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 ${
            icon ? "pl-11 pr-4" : "px-4"
          }`}
        />
      </div>
    </div>
  );
}

const ROLE_OPTIONS = [
  {
    value: "donor",
    title: "Donor",
    description: "I want to help people and support NGO needs.",
    icon: "heart",
  },
  {
    value: "ngo",
    title: "NGO",
    description: "I represent an NGO and want to post donation needs.",
    icon: "building",
  },
];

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
  const [otpEmail, setOtpEmail] = useState("");
if (otpEmail) return <OtpScreen email={otpEmail} />;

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

      setOtpEmail(formData.email);
    } catch (err) {
      setError("Server error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="donor-font min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <div className="portal-page mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-12">
        {/* Heading */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Icon name="user" className="h-7 w-7" />
          </div>

          <h1 className="donor-display mt-5 text-3xl font-extrabold text-slate-900">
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
            {ROLE_OPTIONS.map((option) => {
              const selected = userType === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setUserType(option.value)}
                  aria-pressed={selected}
                  className={`group relative rounded-2xl border-2 p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-md ${
                    selected
                      ? "border-primary-600 bg-primary-50"
                      : "border-slate-200 bg-white hover:border-primary-200"
                  }`}
                >
                  {selected && (
                    <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-white">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                  )}

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 ${
                      selected
                        ? "bg-primary-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon name={option.icon} className="h-6 w-6" />
                  </div>

                  <h2 className="donor-display mt-3 text-xl font-bold text-slate-900">
                    {option.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Registration Form */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Field
            label="Full Name"
            icon="user"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
          />

          <Field
            label="Email Address"
            icon="mail"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />

          <Field
            label="Phone Number"
            icon="phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="03XX XXXXXXX"
          />

          <Field
            label="Password"
            icon="lock"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
          />
        </div>

        {/* NGO Information */}
        {userType === "ngo" && (
          <div className="portal-page mt-8 rounded-2xl border border-primary-100 bg-primary-50/60 p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm">
                <Icon name="shield" className="h-5 w-5" />
              </div>

              <div>
                <h2 className="donor-display text-xl font-bold text-slate-900">
                  NGO Information
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  NGO accounts require verification by the Donor Circle
                  administrator.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <Field
                label="NGO Name"
                icon="building"
                type="text"
                name="ngoName"
                value={formData.ngoName}
                onChange={handleChange}
                placeholder="Enter NGO name"
                className="bg-white"
              />

              <Field
                label="NGO Registration Number"
                icon="hash"
                type="text"
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                placeholder="Enter registration number"
              />

              {/* Address */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NGO Address
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-3.5 text-slate-400">
                    <Icon name="pin" className="h-5 w-5" />
                  </span>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter complete NGO address"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
              </div>

              {/* Documents */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Verification Documents
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary-200 bg-white px-4 py-6 text-center transition hover:border-primary-500 hover:bg-primary-50">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <Icon name="upload" className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    Click to choose files
                  </span>
                  <span className="text-xs text-slate-500">
                    PDF, JPG or PNG
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {documents.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {documents.map((file) => (
                      <li
                        key={file.name}
                        className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-primary-700 shadow-sm"
                      >
                        <Icon name="file" className="h-4 w-4 shrink-0" />
                        <span className="truncate">{file.name}</span>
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

        <p className="mt-4 text-xs text-slate-500">
          Upload up to 5 files (PDF, JPG or PNG, max 5 MB each).
        </p>

        {/* Error message */}
        {error && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            <Icon name="alert" className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {/* Register Button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3.5 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg disabled:translate-y-0 disabled:opacity-60"
        >
          {loading
            ? "Creating Account..."
            : `Create ${userType === "ngo" ? "NGO" : "Donor"} Account`}
          {!loading && (
            <Icon
              name="arrow"
              className="h-5 w-5 transition group-hover:translate-x-1"
            />
          )}
        </button>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-primary-600 transition hover:text-primary-700"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
