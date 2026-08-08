import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-parwaz-text/10 bg-parwaz-cream mt-24">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <span className="font-display text-2xl text-parwaz-text">parwaz ai</span>
          <p className="text-sm text-parwaz-muted mt-3 max-w-[220px]">Your journey. Reimagined by AI.</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-parwaz-text uppercase tracking-wide mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-parwaz-muted">
            <li><Link to="/explore" className="hover:text-parwaz-text transition-colors">Explore</Link></li>
            <li><Link to="/planner" className="hover:text-parwaz-text transition-colors">AI Planner</Link></li>
            <li><Link to="/trips" className="hover:text-parwaz-text transition-colors">My Trips</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-parwaz-text uppercase tracking-wide mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-parwaz-muted">
            <li><Link to="/login" className="hover:text-parwaz-text transition-colors">Login</Link></li>
            <li><Link to="/register" className="hover:text-parwaz-text transition-colors">Create account</Link></li>
            <li><Link to="/settings" className="hover:text-parwaz-text transition-colors">Settings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-parwaz-text uppercase tracking-wide mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-parwaz-muted">
            <li>About</li>
            <li>Privacy</li>
            <li>Terms</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-parwaz-text/10 py-6 text-center text-xs text-parwaz-muted">
        © {new Date().getFullYear()} Parwaz AI. All rights reserved.
      </div>
    </footer>
  );
}
