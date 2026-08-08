import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import Button from "@/components/common/Button";
import { initials } from "@/utils/formatters";

const currencies = ["USD", "EUR", "GBP", "PKR", "AED", "SGD", "JPY"];
const languages = ["English", "Spanish", "French", "German", "Arabic", "Urdu", "Japanese"];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    country: user?.country ?? "",
    preferred_currency: user?.preferred_currency ?? "USD",
    language: user?.language ?? "English",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.updateProfile(form);
      await refreshUser();
      setEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-14">
      <div className="flex items-center gap-5 mb-10">
        <div className="w-20 h-20 rounded-full bg-parwaz-terracotta text-white flex items-center justify-center text-2xl font-semibold">
          {initials(user.first_name, user.last_name)}
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-parwaz-text">{user.first_name} {user.last_name}</h1>
          <p className="text-parwaz-muted text-sm">@{user.username}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-parwaz-text/8 p-6 md:p-8">
        {!editing ? (
          <div className="space-y-4">
            <Row label="Email" value={user.email} />
            <Row label="Country" value={user.country ?? "—"} />
            <Row label="Preferred currency" value={user.preferred_currency} />
            <Row label="Preferred language" value={user.language} />
            <Button variant="outline" onClick={() => setEditing(true)} className="mt-2">Edit Profile</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">First name</label>
                <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Last name</label>
                <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Country</label>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Currency</label>
                <select value={form.preferred_currency} onChange={(e) => setForm({ ...form, preferred_currency: e.target.value })} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm">
                  {currencies.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Language</label>
                <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm">
                  {languages.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-3">
              <Button type="submit" loading={saving}>Save changes</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-parwaz-text/5 last:border-0">
      <span className="text-sm text-parwaz-muted">{label}</span>
      <span className="text-sm font-medium text-parwaz-text">{value}</span>
    </div>
  );
}
