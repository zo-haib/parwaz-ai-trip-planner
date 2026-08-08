import { NavLink } from "react-router-dom";
import { Compass, Sparkles, Map, Heart, User, Settings } from "lucide-react";

const items = [
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/planner", label: "Plan a Trip", icon: Sparkles },
  { to: "/trips", label: "My Trips", icon: Map },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

/** Optional secondary navigation for dashboard-style pages (unused by default routes,
 * available for pages that want an in-page sidebar alongside the top Navbar). */
export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 gap-1 py-8 pr-6">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive ? "bg-parwaz-terracotta/10 text-parwaz-terracotta" : "text-parwaz-muted hover:bg-parwaz-text/5 hover:text-parwaz-text"
            }`
          }
        >
          <Icon className="w-4 h-4" />
          {label}
        </NavLink>
      ))}
    </aside>
  );
}
