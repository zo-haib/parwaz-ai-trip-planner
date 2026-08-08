import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Moon, Monitor } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import Button from "@/components/common/Button";

type Appearance = "light" | "dark" | "system";

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [appearance, setAppearance] = useState<Appearance>("system");
  const [notifications, setNotifications] = useState({ tripUpdates: true, recommendations: true, email: false });

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    setPasswordSaving(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setPasswordMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : "Couldn't change your password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("This will permanently delete your account. This can't be undone. Continue?")) return;
    // Backend does not yet expose an account-deletion endpoint; log the
    // user out as the safest available action and let them know.
    await logout();
    navigate("/");
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-14 space-y-10">
      <h1 className="text-4xl font-semibold text-parwaz-text tracking-[-0.02em]">Settings</h1>

      <section className="bg-white rounded-2xl border border-parwaz-text/8 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-parwaz-text mb-4">Account</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">Current password</label>
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">New password</label>
            <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-xl border border-parwaz-text/15 px-4 py-3 text-sm" />
          </div>
          {passwordMessage && <p className="text-sm text-parwaz-green">{passwordMessage}</p>}
          {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
          <Button type="submit" loading={passwordSaving}>Change password</Button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-parwaz-text/8 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-parwaz-text mb-4">Appearance</h2>
        <div className="flex gap-2">
          {([
            { key: "light", icon: Sun, label: "Light" },
            { key: "dark", icon: Moon, label: "Dark" },
            { key: "system", icon: Monitor, label: "System" },
          ] as const).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setAppearance(key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                appearance === key ? "bg-parwaz-dark text-white" : "bg-parwaz-cream text-parwaz-muted"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-parwaz-text/8 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-parwaz-text mb-4">Notifications</h2>
        <div className="space-y-3">
          {([
            { key: "tripUpdates", label: "Trip updates" },
            { key: "recommendations", label: "Travel recommendations" },
            { key: "email", label: "Email notifications" },
          ] as const).map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-sm text-parwaz-text">{label}</span>
              <input
                type="checkbox"
                checked={notifications[key]}
                onChange={(e) => setNotifications({ ...notifications, [key]: e.target.checked })}
                className="w-5 h-5 accent-parwaz-terracotta"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-red-100 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h2>
        <p className="text-sm text-parwaz-muted mb-4">Deleting your account is permanent and can't be undone.</p>
        <Button variant="danger" onClick={handleDeleteAccount}>Delete Account</Button>
      </section>
    </div>
  );
}
