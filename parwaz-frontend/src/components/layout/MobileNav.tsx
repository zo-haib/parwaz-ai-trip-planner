import { Link, NavLink, useNavigate } from "react-router-dom";
import { X, User, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const navLinks = [
  { to: "/explore", label: "Explore" },
  { to: "/planner", label: "Plan a Trip" },
  { to: "/trips", label: "My Trips" },
  { to: "/favorites", label: "Favorites" },
];

export default function MobileNav({ onClose }: { onClose: () => void }) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-parwaz-cream animate-fadeIn md:hidden">
      <div className="flex items-center justify-between px-6 pt-5 pb-4">
        <span className="font-display text-2xl text-parwaz-text">parwaz ai</span>
        <button onClick={onClose} aria-label="Close menu" className="text-parwaz-text">
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex flex-col px-6 gap-1 mt-4">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            className="text-2xl font-medium text-parwaz-text py-3 border-b border-parwaz-text/5"
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 mt-8 flex flex-col gap-3">
        {isAuthenticated ? (
          <>
            <button
              onClick={() => {
                onClose();
                navigate("/profile");
              }}
              className="flex items-center gap-2 text-parwaz-text text-lg font-medium py-2"
            >
              <User className="w-5 h-5" /> Profile
            </button>
            <button
              onClick={async () => {
                await logout();
                onClose();
                navigate("/");
              }}
              className="flex items-center gap-2 text-red-600 text-lg font-medium py-2"
            >
              <LogOut className="w-5 h-5" /> Log out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              onClick={onClose}
              className="text-center border border-parwaz-text/20 rounded-full py-3.5 text-[15px] font-semibold uppercase tracking-[0.04em]"
            >
              Login
            </Link>
            <Link
              to="/planner"
              onClick={onClose}
              className="text-center bg-parwaz-dark text-parwaz-cream rounded-full py-3.5 text-[15px] font-medium uppercase tracking-[0.04em]"
            >
              Plan My Trip
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
