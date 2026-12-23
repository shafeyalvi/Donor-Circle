import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import OtpScreen from "./OtpScreen";

const ICON_PATHS = {
  mail: "M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zM3 7l9 6 9-6",
  lock: "M5 11h14v10H5zM7 11V7a5 5 0 0110 0v4",
  check: "M5 13l4 4L19 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  heart: "M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.6 1-1.1a5.5 5.5 0 000-7.7z",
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

const PERKS = [
  "Connect with verified NGOs",
  "Support genuine community needs",
  "Make your contribution count",
];

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
if (otpEmail) return <OtpScreen email={otpEmail} />;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsOtp) {
  fetch(`${API_URL}/api/auth/resend-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: data.email }),
  });
  setLoading(false);
  setOtpEmail(data.email);
  return;
        }
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // Save token and user info via AuthContext
      login(data.user, data.token);

      // Redirect based on role
      if (data.user.role === "donor") {
        navigate("/donor/dashboard");
      } else if (data.user.role === "ngo") {
        if (data.user.verificationStatus === "approved") {
          navigate("/ngo/dashboard");
        } else {
          navigate("/pending-approval");
        }
      } else if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="donor-font min-h-screen bg-slate-50 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <div className="portal-page mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary-600 to-primary-700 p-10 text-white md:flex md:flex-col md:justify-center">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/10" />

          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <Icon name="heart" className="h-7 w-7" />
            </div>

            <h1 className="donor-display mt-6 text-4xl font-extrabold leading-tight">
              Welcome Back to
              <br />
              Donor Circle
            </h1>

            <p className="mt-5 leading-7 text-primary-100">
              Login to connect with verified NGOs, discover real needs, and make a
              meaningful difference in someone's life.
            </p>

            <ul className="mt-8 space-y-4">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  <span className="font-medium">{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side */}
        <div className="p-8 md:p-12">
          <div className="mb-8">
            <h2 className="donor-display text-3xl font-extrabold text-slate-900">
              Login
            </h2>

            <p className="mt-2 text-slate-500">
              Login to your Donor Circle account
            </p>
          </div>

          {/* Email */}
          <Field
            label="Email Address"
            icon="mail"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="mb-5"
          />

          {/* Password */}
          <Field
            label="Password"
            icon="lock"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="mb-4"
          />

          {/* Forgot Password */}
          <div className="mb-6 text-right">
            <button
              type="button"
              className="text-sm font-semibold text-primary-600 transition hover:text-primary-700"
            >
              Forgot Password?
            </button>
          </div>

          {/* Error */}
          {error && (
            <p className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3.5 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg disabled:translate-y-0 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
            {!loading && (
              <Icon
                name="arrow"
                className="h-5 w-5 transition group-hover:translate-x-1"
              />
            )}
          </button>

          {/* Register */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-primary-600 transition hover:text-primary-700"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
