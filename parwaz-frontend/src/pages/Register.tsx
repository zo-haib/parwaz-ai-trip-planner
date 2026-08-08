import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import Button from "@/components/common/Button";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      await register({
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      navigate("/planner", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.errors && err.errors.length > 0) {
        setError(err.errors.map((e) => (e.field ? `${e.field}: ${e.message}` : e.message)).join(" "));
      } else {
        setError(err instanceof ApiError ? err.message : "Couldn't create your account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] grid grid-cols-1 md:grid-cols-2">
      <div className="flex flex-col justify-center px-6 md:px-16 py-16 order-2 md:order-1">
        <div className="max-w-sm w-full mx-auto">
          <span className="font-display text-3xl text-parwaz-text block mb-8">parwaz ai</span>
          <h1 className="text-3xl font-semibold text-parwaz-text mb-2">Create your account</h1>
          <p className="text-parwaz-muted mb-8">Start planning journeys made for you.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">First name</label>
                <input required value={form.first_name} onChange={update("first_name")} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Last name</label>
                <input required value={form.last_name} onChange={update("last_name")} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Username</label>
              <input
                required
                pattern="[a-zA-Z0-9_]+"
                title="Letters, numbers, and underscores only — no @ or ."
                value={form.username}
                onChange={update("username")}
                className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40"
              />
              <p className="text-xs text-parwaz-muted mt-1">Letters, numbers, and underscores only.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={update("email")} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Password</label>
                <input type="password" required value={form.password} onChange={update("password")} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Confirm</label>
                <input type="password" required value={form.confirmPassword} onChange={update("confirmPassword")} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40" />
              </div>
            </div>

            <p className="text-xs text-parwaz-muted">At least 8 characters, with an uppercase letter, a lowercase letter, and a number.</p>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Create Account
            </Button>
          </form>

          <p className="text-sm text-parwaz-muted mt-5">
            Already have an account?{" "}
            <Link to="/login" className="text-parwaz-terracotta font-medium hover:opacity-70 transition-opacity">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden md:block relative order-1 md:order-2">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=70"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
    </div>
  );
}
