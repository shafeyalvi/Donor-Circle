import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { ACCENT_BG, Icon } from "./donor/DonorUI";

const LINKS = [
  { to: "/ngo/dashboard", label: "Dashboard" },
  { to: "/ngo/my-needs", label: "My needs" },
  { to: "/ngo/add-need", label: "Post need" },
  { to: "/ngo/responses", label: "Responses" },
  { to: "/ngo/notifications", label: "Notifications" },
];

const ACCOUNT_LINKS = [
  { to: "/ngo/profile", label: "Profile", icon: "user" },
  { to: "/ngo/settings", label: "Settings", icon: "settings" },
];

function NGONavbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const orgName = user?.ngoName || user?.name || "NGO";
  const initial = orgName.charAt(0).toUpperCase();

  // Close the account menu when clicking outside it
  useEffect(() => {
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="donor-font fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        {/* Logo (unchanged) */}
        <Link to="/ngo/dashboard" className="portal-logo flex shrink-0 items-center">
          <img src={logo} alt="Donor Circle" className="h-12 w-auto" />
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="group relative px-3.5 py-2 text-sm font-semibold transition-colors duration-200"
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? "text-primary-700" : "text-slate-600 group-hover:text-primary-700"}>
                    {link.label}
                  </span>
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-500 transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Account menu */}
          <div ref={accountRef} className="relative">
            <button
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              aria-expanded={accountOpen}
              style={ACCENT_BG}
              title={orgName}
              className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-md transition-all duration-300 hover:scale-110 hover:shadow-lg"
            >
              {initial}
            </button>

            {accountOpen && (
              <div className="portal-menu absolute right-0 top-14 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="mb-1 border-b border-slate-100 px-3 pb-3 pt-2">
                  <p className="text-sm font-bold text-slate-900">{orgName}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email || ""}</p>
                </div>

                {ACCOUNT_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setAccountOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-primary-50 hover:pl-4 hover:text-primary-700"
                  >
                    <Icon name={link.icon} className="h-4 w-4 text-slate-400 group-hover:text-primary-600" />
                    {link.label}
                  </Link>
                ))}

                <button
                  onClick={handleLogout}
                  className="group mt-1 flex w-full items-center gap-3 rounded-xl border-t border-slate-100 px-3 py-2.5 pt-3 text-left text-sm font-semibold text-accent-700 transition-all duration-200 hover:bg-accent-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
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
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="my-2 border-t border-slate-100" />

            {ACCOUNT_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive ? "bg-primary-50 text-primary-700" : "text-slate-600 hover:bg-slate-50 hover:text-primary-700"
                  }`
                }
              >
                <Icon name={link.icon} className="h-4 w-4" />
                {link.label}
              </NavLink>
            ))}

            <button
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold text-accent-700 transition-colors hover:bg-accent-50"
            >
              <Icon name="logout" className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default NGONavbar;
