import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { ACCENT_BG, Icon } from "./donor/DonorUI";

const SECTION_IDS = ["home", "how-it-works", "about"];

const linkClass = (active) =>
  `group relative px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
    active ? "text-primary-700" : "text-slate-600 hover:text-primary-700"
  }`;

const UnderLine = ({ active }) => (
  <span
    className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-500 transition-transform duration-300 ${
      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
    }`}
  />
);

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const isHome = location.pathname === "/";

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

  // Highlight the section the visitor is reading (home page only)
  useEffect(() => {
    if (!isHome) return;

    const onScroll = () => {
      let current = "home";
      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 140) current = id;
      });
      setActiveSection(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const sectionHref = (id) => (isHome ? `#${id}` : `/#${id}`);

  const sectionLinks = [
    { key: "how-it-works", label: "How it works", href: sectionHref("how-it-works") },
    { key: "about", label: "About us", href: sectionHref("about") },
  ];

  return (
    <header className="donor-font fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        {/* Logo (unchanged) */}
        <Link to="/" className="portal-logo flex shrink-0 items-center">
          <img src={logo} alt="Donor Circle" className="h-12 w-auto" />
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className="group relative">
            {({ isActive }) => (
              <>
                <span className={linkClass(isActive && activeSection === "home")}>Home</span>
                <UnderLine active={isActive && activeSection === "home"} />
              </>
            )}
          </NavLink>

          <NavLink to={needsPath} className="group relative">
            {({ isActive }) => (
              <>
                <span className={linkClass(isActive)}>Needs</span>
                <UnderLine active={isActive} />
              </>
            )}
          </NavLink>

          <NavLink to={ngosPath} className="group relative">
            {({ isActive }) => (
              <>
                <span className={linkClass(isActive)}>NGOs</span>
                <UnderLine active={isActive} />
              </>
            )}
          </NavLink>

          {sectionLinks.map((link) => {
            const active = isHome && activeSection === link.key;
            return (
              <a key={link.key} href={link.href} className="group relative">
                <span className={linkClass(active)}>{link.label}</span>
                <UnderLine active={active} />
              </a>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="hidden rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-400 hover:text-primary-700 hover:shadow-md md:inline-flex"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                style={ACCENT_BG}
                className="hidden items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg md:inline-flex"
              >
                <Icon name="logout" className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-400 hover:text-primary-700 hover:shadow-md md:inline-flex"
              >
                Login
              </Link>

              <Link
                to="/register"
                style={ACCENT_BG}
                className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:brightness-95 hover:shadow-lg md:inline-flex"
              >
                Register
              </Link>
            </>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-primary-50 lg:hidden"
          >
            <Icon name={menuOpen ? "x" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="space-y-1 px-4 py-4">
            <NavLink
              to="/"
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to={needsPath}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
                }`
              }
            >
              Needs
            </NavLink>

            <NavLink
              to={ngosPath}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
                }`
              }
            >
              NGOs
            </NavLink>

            {sectionLinks.map((link) => (
              <a
                key={link.key}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-primary-700"
              >
                {link.label}
              </a>
            ))}

            <div className="my-2 border-t border-slate-100" />

            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold text-accent-700 transition-colors hover:bg-accent-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  style={ACCENT_BG}
                  className="rounded-lg px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
