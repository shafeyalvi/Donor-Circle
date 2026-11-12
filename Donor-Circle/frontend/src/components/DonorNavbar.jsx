import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
function DonorNavbar()
 {
  const { logout } = useAuth();
const navigate = useNavigate();

const handleLogout = () => {
  logout();
  navigate("/login");
};
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed left-0 top-0 z-50 w-full border-b border-primary-700 bg-white shadow-md ">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
           {/* Logo */}
                <Link to="/" className="flex items-center">
          <img src={logo} alt="Donor Circle" className="h-12 w-auto" />
        </Link>

        <div className="relative flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center rounded-full border border-primary/30 p-2 text-accent-500 hover:bg-primary/10"
          >
            ☰
          </button>

          <Link
            to="/donor/profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-500 font-bold text-white"
          >
            A
          </Link>

          {menuOpen && (
            <div className="absolute right-0 top-12 w-56 rounded-2xl border border-primary-100 bg-white p-2 shadow-lg">
              <Link
                to="/donor/dashboard"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-2 text-slate-700 hover:bg-primary-50"
              >
                Dashboard
              </Link>

              <Link
                to="/donor/notifications"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-2 text-slate-700 hover:bg-primary-50"
              >
                Notifications
              </Link>

              <Link
                to="/donor/activity"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-2 text-slate-700 hover:bg-primary-50"
              >
                Responses
              </Link>

              <Link
                to="/donor/profile"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-2 text-slate-700 hover:bg-primary-50"
              >
                Profile
              </Link>
              <Link
  to="/donor/settings"
  onClick={() => setMenuOpen(false)}
  className="block rounded-xl px-4 py-2 text-slate-700 hover:bg-primary-50"
>
  Settings
</Link>

              <hr className="my-2 border-primary-50" />

              <button
  onClick={handleLogout}
  className="block w-full rounded-xl px-4 py-2 text-left text-accent-700 hover:bg-accent-50"
>
  Logout
</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default DonorNavbar;