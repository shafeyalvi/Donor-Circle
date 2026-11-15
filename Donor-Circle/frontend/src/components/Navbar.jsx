import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("home");

  const dashboardPath =
    user?.role === "donor"
      ? "/donor/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "ngo"
      ? user.verificationStatus === "approved"
        ? "/ngo/dashboard"
        : "/pending-approval"
      : "/login";

  const needsPath = user?.role === "donor" ? "/donor/needs" : "/login";
  const ngosPath = user?.role === "donor" ? "/donor/ngos" : "/login";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }

    const handleScroll = () => {
      const sections = ["home", "how", "about"];
      let currentSection = "home";

      sections.forEach((sectionId) => {
        const section = document.getElementById(sectionId);
        if (section) {
          const sectionTop = section.offsetTop - 120;
          if (window.scrollY >= sectionTop) {
            currentSection = sectionId;
          }
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname]);

  const linkClass = (section) =>
    `font-medium transition ${
      activeSection === section
        ? "text-primary-600"
        : "text-slate-700 hover:text-primary-600"
    }`;

  return (
    <nav className="fixed left-0 top-0 z-50 w-full border-b border-primary-700 bg-white shadow-md">
      <div className="mx-auto flex h-[73px] max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src={logo} alt="Donor Circle" className="h-12 w-auto" />
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            onClick={() => setActiveSection("home")}
            className={linkClass("home")}
          >
            Home
          </Link>

          <Link
            to={needsPath}
            className="font-medium text-slate-700 transition hover:text-primary-600"
          >
            Needs
          </Link>

          <Link
            to={ngosPath}
            className="font-medium text-slate-700 transition hover:text-primary-600"
          >
            NGOs
          </Link>

          <a href="/#how" className={linkClass("how")}>
            How It Works
          </a>

          <a href="/#about" className={linkClass("about")}>
            About Us
          </a>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:border-primary-400 hover:text-primary-600"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-accent-400 px-4 py-2 font-semibold text-white transition hover:bg-accent-500"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:border-primary-400 hover:text-primary-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-accent-400 px-4 py-2 font-semibold text-white transition hover:bg-accent-500"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
