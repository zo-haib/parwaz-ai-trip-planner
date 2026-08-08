import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import Button from "@/components/common/Button";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
      navigate(location.state?.from ?? "/planner", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't log you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] grid grid-cols-1 md:grid-cols-2">
      <div className="hidden md:block relative">
        <img
          src="https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=70"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="flex flex-col justify-center px-6 md:px-16 py-16">
        <div className="max-w-sm w-full mx-auto">
          <span className="font-display text-3xl text-parwaz-text block mb-8">parwaz ai</span>
          <h1 className="text-3xl font-semibold text-parwaz-text mb-2">Welcome back</h1>
          <p className="text-parwaz-muted mb-8">Log in to continue planning your journey.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Log In
            </Button>
          </form>

          <div className="flex items-center justify-between mt-5 text-sm">
            <button className="text-parwaz-muted hover:text-parwaz-text transition-colors">Forgot password?</button>
            <Link to="/register" className="text-parwaz-terracotta font-medium hover:opacity-70 transition-opacity">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
