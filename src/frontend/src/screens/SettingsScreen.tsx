import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Download, Upload } from "lucide-react";
import { useState } from "react";
import type { UserPreferences } from "../backend";
import { useApp } from "../context/AppContext";

type ThemeOption = "light" | "dark" | "system";

export function SettingsScreen() {
  const {
    prefs,
    updatePreferences,
    deleteAllData,
    cards,
    sessions,
    showToast,
  } = useApp();
  const [panicOpen, setPanicOpen] = useState(false);

  const update = (patch: Partial<UserPreferences>) =>
    updatePreferences({ ...prefs, ...patch });

  const handleTheme = (theme: ThemeOption) => update({ theme });

  const handleNotifToggle = async (key: keyof UserPreferences) => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    update({ [key]: !prefs[key] } as Partial<UserPreferences>);
  };

  const handleExport = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { cards, sessions, prefs, exportedAt: new Date().toISOString() },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monoflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Data exported!", "success");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.prefs) updatePreferences(data.prefs);
        showToast("Data imported successfully!", "success");
      } catch {
        showToast("Failed to parse backup file", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePanicDelete = async () => {
    await deleteAllData();
    setPanicOpen(false);
    showToast("All data erased.", "info");
  };

  const THEME_OPTIONS: { value: ThemeOption; label: string; icon: string }[] = [
    { value: "light", label: "Light", icon: "☀️" },
    { value: "dark", label: "Dark", icon: "🌙" },
    { value: "system", label: "System", icon: "📱" },
  ];

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
      {children}
    </p>
  );

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b border-border px-4 py-3">
        <h1 className="text-lg font-bold text-foreground">Settings</h1>
      </header>

      <div className="flex-1 overflow-y-auto pb-28 px-4 pt-4 flex flex-col gap-6">
        <section>
          <SectionTitle>Appearance</SectionTitle>
          <div className="bg-card rounded-xl shadow-card overflow-hidden">
            <div className="p-4">
              <p className="text-sm font-semibold text-foreground mb-3">
                Theme
              </p>
              <div className="flex gap-2">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleTheme(opt.value)}
                    data-ocid={`settings.theme_${opt.value}.button`}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-lg border-2 text-xs font-semibold transition-all ${
                      prefs.theme === opt.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <span className="text-lg">{opt.icon}</span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {"Notification" in window && (
          <section>
            <SectionTitle>Notifications</SectionTitle>
            <div className="bg-card rounded-xl shadow-card divide-y divide-border">
              <div className="flex items-center justify-between p-4">
                <div className="flex-1 mr-4">
                  <Label
                    htmlFor="daily-nudge"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    Daily nudge
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Plan your day reminder
                  </p>
                  <input
                    type="time"
                    value={prefs.dailyNudgeTime}
                    onChange={(e) => update({ dailyNudgeTime: e.target.value })}
                    className="mt-2 rounded-lg border border-border bg-background px-2 py-1 text-xs"
                    data-ocid="settings.nudge_time.input"
                  />
                </div>
                <Switch
                  id="daily-nudge"
                  checked={false}
                  onCheckedChange={() =>
                    handleNotifToggle("sessionRemindersEnabled")
                  }
                  data-ocid="settings.daily_nudge.switch"
                />
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex-1 mr-4">
                  <Label
                    htmlFor="session-reminders"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    Session reminders
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enable browser notifications when prompted
                  </p>
                </div>
                <Switch
                  id="session-reminders"
                  checked={prefs.sessionRemindersEnabled}
                  onCheckedChange={() =>
                    handleNotifToggle("sessionRemindersEnabled")
                  }
                  data-ocid="settings.session_reminders.switch"
                />
              </div>
            </div>
          </section>
        )}

        <Separator />

        <section>
          <SectionTitle>AI Features</SectionTitle>
          <div className="bg-card rounded-xl shadow-card">
            <div className="flex items-center justify-between p-4">
              <div className="flex-1 mr-4">
                <Label
                  htmlFor="ai-features"
                  className="text-sm font-semibold cursor-pointer"
                >
                  Smart auto-tag &amp; suggestions
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Uses keyword rules locally, no data sent anywhere
                </p>
              </div>
              <Switch
                id="ai-features"
                checked={prefs.aiFeaturesEnabled}
                onCheckedChange={(val) => update({ aiFeaturesEnabled: val })}
                data-ocid="settings.ai_features.switch"
              />
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <SectionTitle>Data</SectionTitle>
          <div className="bg-card rounded-xl shadow-card divide-y divide-border">
            <div className="p-4">
              <button
                type="button"
                onClick={handleExport}
                data-ocid="settings.export.button"
                className="flex items-center gap-3 w-full text-sm font-semibold text-foreground hover:text-primary transition-colors min-h-[48px]"
              >
                <Download size={18} className="text-muted-foreground" /> Export
                my data
              </button>
            </div>
            <div className="p-4">
              <label
                className="flex items-center gap-3 text-sm font-semibold text-foreground cursor-pointer hover:text-primary transition-colors min-h-[48px]"
                data-ocid="settings.import.upload_button"
              >
                <Upload size={18} className="text-muted-foreground" /> Import
                data
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="p-4">
              <AlertDialog open={panicOpen} onOpenChange={setPanicOpen}>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full h-12 text-destructive hover:bg-destructive/10 font-semibold justify-start px-0"
                    data-ocid="settings.panic_delete.delete_button"
                  >
                    🚨 Panic Delete — Erase all data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent data-ocid="settings.panic_delete.dialog">
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently erase all your MonoFlow data —
                      cards, sessions, and preferences. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-ocid="settings.panic_delete.cancel_button">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handlePanicDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      data-ocid="settings.panic_delete.confirm_button"
                    >
                      Erase everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </section>

        <Separator />

        <section>
          <SectionTitle>About</SectionTitle>
          <div className="bg-card rounded-xl shadow-card p-4 flex flex-col gap-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              All data is stored locally and on your personal ICP canister.
              Nothing is shared with third parties.
            </p>
            <p className="text-xs text-muted-foreground">MonoFlow v1.0.0</p>
          </div>
        </section>

        <footer className="text-center py-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
