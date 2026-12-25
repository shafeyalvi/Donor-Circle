import { Link } from "react-router-dom";
import { Icon } from "./donor/DonorUI";

const SOCIAL = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/donor.circle?psln=MW53ZnlqMzRha2owNw==",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </>
    ),
    filled: false,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1Afn7vH8Qa/",
    path: <path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9c0-.7.3-1 1-1z" />,
    filled: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    path: (
      <path d="M5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 8h4v13H3V8zm6 0h4v2c.7-1.2 2-2.5 4.2-2.5C21.5 7.5 22 10 22 13.5V21h-4v-7c0-1.7 0-3.5-2.1-3.5S13 12.2 13 14v7H9V8z" />
    ),
    filled: true,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/",
    path: (
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.5 15.5v-7l6 3.5-6 3.5z" />
    ),
    filled: true,
  },
];

// Every link points to a section on the landing page (no separate pages exist for these)
const QUICK_LINKS = [
  { label: "Home", to: "/", isHome: true },
  { label: "About us", to: "/#about" },
  { label: "Causes", to: "/#causes" },
  { label: "Live needs", to: "/#needs" },
  { label: "How it works", to: "/#how-it-works" },
  { label: "Verified NGOs", to: "/#trust" },
];

const linkClass =
  "group flex items-center gap-2 text-primary-100 transition-colors duration-200 hover:text-accent-300";

const arrowClass =
  "h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100";

function Footer() {
  // On the landing page, "Home" scrolls to the top instead of doing nothing
  const handleHomeClick = (e) => {
    if (window.location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="donor-font relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3 lg:px-8">
        {/* Brand + social */}
        <div>
          <h2 className="donor-display text-2xl font-bold text-accent-300">Donor Circle</h2>
          <p className="mt-4 max-w-sm leading-7 text-primary-100">
            Connecting generous donors with verified NGOs and real community needs.
          </p>

          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Follow us</p>

            <div className="mt-4 flex gap-3">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-all duration-300 hover:-translate-y-1 hover:border-accent-400 hover:bg-accent-500 hover:shadow-lg"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill={s.filled ? "currentColor" : "none"}
                    stroke={s.filled ? "none" : "currentColor"}
                    strokeWidth="1.8"
                    className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                  >
                    {s.path}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="donor-display text-lg font-bold">Quick links</h3>

          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  onClick={link.isHome ? handleHomeClick : undefined}
                  className={linkClass}
                >
                  <Icon name="arrowRight" className={arrowClass} />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Mission */}
        <div>
          <h3 className="donor-display text-lg font-bold">Our mission</h3>
          <p className="mt-5 leading-7 text-primary-100">
            Make donations more transparent, organised and accessible by connecting people who want to help
            with verified organisations.
          </p>

          <Link
            to="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-600 hover:shadow-lg"
          >
            Join Donor Circle
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-sm text-primary-200 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Donor Circle. All rights reserved.</p>
          <p>Built for transparent giving.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
