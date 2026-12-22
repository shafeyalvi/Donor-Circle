import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { ACCENT_BG, Icon } from "./donor/DonorUI";

// Landing page sections, in the order they appear on the page
const PAGE_SECTIONS = ["home", "about", "causes", "needs", "how-it-works"];

// Navbar links, each one scrolls to a section on the landing page
const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Us" },
  { id: "causes", label: "Causes" },
  { id: "needs", label: "Live Needs" },
  { id: "how-it-works", label: "How It Works" },
];

// How far from the top of the viewport a section counts as "being read"
const ACTIVE_OFFSET = 140;

const scrollToSection = (id) => {
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const desktopLinkClass = (active) =>
  `group relative px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
    active ? "text-primary-700" : "text-slate-600 hover:text-primary-700"
  }`;

const mobileLinkClass = (active) =>
  `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
    active ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
  }`;

const UnderLine = ({ active }) => (
  <span
    className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-500 transition-transform duration-300 ${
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

  // Highlight the section the visitor is reading (landing page only)
  useEffect(() => {
    if (!isHome) return;

    const onScroll = () => {
      let current = "home";
      PAGE_SECTIONS.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= ACTIVE_OFFSET) current = id;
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

  const handleSectionClick = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);

    if (isHome) {
      scrollToSection(id);
      // Keep the URL hash in sync without losing router state
      window.history.replaceState(window.history.state, "", id === "home" ? "/" : `#${id}`);
      setActiveSection(id);
    } else {
      // Home page mounts and Home.jsx scrolls to the hash
      navigate({ pathname: "/", hash: id === "home" ? "" : `#${id}` });
    }
  };

  return (
    <header className="donor-font fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        {/* Logo */}
        <Link to="/" onClick={handleSectionClick("home")} className="portal-logo flex shrink-0 items-center">
          <img src={logo} alt="Donor Circle" className="h-12 w-auto" />
        </Link>

        {/* Desktop links (scroll to landing page sections) */}
        <nav className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => {
            const active = isHome && activeSection === link.id;
            return (
              <a
                key={link.id}
                href={sectionHref(link.id)}
                onClick={handleSectionClick(link.id)}
                aria-current={active ? "location" : undefined}
                className="group relative"
              >
                <span className={desktopLinkClass(active)}>{link.label}</span>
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
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-primary-50 xl:hidden"
          >
            <Icon name={menuOpen ? "x" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white xl:hidden">
          <div className="space-y-1 px-4 py-4">
            {NAV_LINKS.map((link) => {
              const active = isHome && activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={sectionHref(link.id)}
                  onClick={handleSectionClick(link.id)}
                  className={mobileLinkClass(active)}
                >
                  {link.label}
                </a>
              );
            })}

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
