import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu, Heart, Map } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { initials } from "@/utils/formatters";
import MobileNav from "./MobileNav";

const navLinks = [
  { to: "/explore", label: "Explore" },
  { to: "/planner", label: "Plan a Trip" },
  { to: "/trips", label: "My Trips" },
  { to: "/favorites", label: "Favorites" },
];

export default function Navbar() {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-parwaz-cream/80 backdrop-blur-md border-b border-parwaz-text/5">
      <nav className="max-w-[1360px] mx-auto flex items-center justify-between px-6 md:px-10 py-4">
        <Link to="/" className="font-display text-2xl md:text-3xl text-parwaz-text leading-none select-none">
          parwaz ai
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-[15px] font-medium uppercase tracking-[0.04em] transition-opacity hover:opacity-60 ${
                  isActive ? "text-parwaz-terracotta" : "text-parwaz-text"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-5">
          {isAuthenticated ? (
            <>
              <Link to="/favorites" aria-label="Favorites" className="text-parwaz-text hover:opacity-60 transition-opacity">
                <Heart className="w-5 h-5" />
              </Link>
              <Link to="/trips" aria-label="My Trips" className="text-parwaz-text hover:opacity-60 transition-opacity">
                <Map className="w-5 h-5" />
              </Link>
              <button
                onClick={() => navigate("/profile")}
                aria-label="Profile"
                className="w-9 h-9 rounded-full bg-parwaz-terracotta text-white flex items-center justify-center text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {initials(user?.first_name, user?.last_name)}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-[15px] font-semibold uppercase tracking-[0.04em] text-parwaz-text hover:opacity-60 transition-opacity">
                Login
              </Link>
              <Link
                to="/planner"
                className="bg-parwaz-dark text-parwaz-cream text-[15px] font-medium uppercase tracking-[0.04em] px-5 py-3 rounded-full transition-all hover:bg-[#262626] active:scale-95"
              >
                Plan My Trip
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-parwaz-text"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="w-6 h-6" />
        </button>
      </nav>

      {mobileOpen && <MobileNav onClose={() => setMobileOpen(false)} />}
    </header>
  );
}
