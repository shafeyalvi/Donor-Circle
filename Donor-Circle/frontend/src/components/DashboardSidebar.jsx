import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const menuItems = [
  { icon: "📊", label: "Dashboard", path: "/donor/dashboard" },
  { icon: "🔔", label: "Notifications", path: "/donor/notifications" },
  { icon: "📋", label: "Responses", path: "/donor/activity" },
  { icon: "👤", label: "Profile", path: "/donor/profile" },
];

function DashboardSidebar() {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  return (
    <div
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={`sticky top-[73px] h-[calc(100vh-73px)] border-l border-slate-200 bg-white transition-all duration-200 ${
        expanded ? "w-56" : "w-16"
      }`}
    >
      <div className="flex flex-col gap-1 p-3">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-primary-50 text-primary-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {expanded && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default DashboardSidebar;