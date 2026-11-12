import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // Save token and user info via AuthContext
login(data.user, data.token);

// Redirect based on role
if (data.user.role === "donor")  {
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
    <div className="min-h-[calc(100vh-73px)] bg-bgsoft px-6 py-12">

      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Left Side */}
        <div className="hidden bg-primary-600 p-10 text-white md:flex md:flex-col md:justify-center">

          <h1 className="text-4xl font-black leading-tight">
            Welcome Back to
            <br />
            Donor Circle
          </h1>

          <p className="mt-5 leading-7 text-primary-100">
            Login to connect with verified NGOs, discover real needs,
            and make a meaningful difference in someone's life.
          </p>

          <div className="mt-8 space-y-4">

            <div className="flex items-center gap-3">
              <span className="text-xl">✓</span>
              <span>Connect with verified NGOs</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl">✓</span>
              <span>Support genuine community needs</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl">✓</span>
              <span>Make your contribution count</span>
            </div>

          </div>
        </div>

        {/* Right Side */}
        <div className="p-8 md:p-12">

          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900">
              Login
            </h2>

            <p className="mt-2 text-slate-500">
              Login to your Donor Circle account
            </p>
          </div>

          {/* Email */}
          <div className="mb-5">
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

          {/* Password */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

           <input
  type="password"
  name="password"
  value={formData.password}
  onChange={handleChange}
  placeholder="Enter your password"
  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
/>
          </div>

          {/* Forgot Password */}
          <div className="mb-6 text-right">
            <button
              type="button"
              className="text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          {error && (
  <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
    {error}
  </p>
)}

<button
  type="button"
  onClick={handleLogin}
  disabled={loading}
  className="w-full rounded-xl bg-primary-600 px-5 py-3 font-bold text-white transition hover:bg-primary-700 disabled:opacity-50"
>
  {loading ? "Logging in..." : "Login"}
</button>

          {/* Register */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-primary-600 hover:text-primary-700"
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