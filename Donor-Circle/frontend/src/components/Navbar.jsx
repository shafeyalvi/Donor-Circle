import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

function Navbar() {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("home");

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
            to="/login"
            className="font-medium text-slate-700 transition hover:text-primary-600"
          >
            Needs
          </Link>

          <Link
            to="/login"
            className="font-medium text-slate-700 transition hover:text-primary-600"
          >
            NGOs
          </Link>

          <a
            href="/#how"
            className={linkClass("how")}
          >
            How It Works
          </a>

          <a
            href="/#about"
            className={linkClass("about")}
          >
            About Us
          </a>

        </div>

        {/* Buttons */}
        <div className="flex gap-3">

          {/* Login */}
          <Link
  to="/login"
  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:border-primary-400 hover:text-primary-600"
>
  Login
</Link>

          {/* Register */}
          <Link
            to="/register"
            className="rounded-lg bg-accent-400 px-4 py-2 font-semibold text-white transition hover:bg-accent-500"
          >
            Register
          </Link>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;