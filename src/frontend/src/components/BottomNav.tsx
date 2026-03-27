import { Clock, Home, Settings } from "lucide-react";

type Tab = "home" | "history" | "settings";

interface Props {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onTabChange }: Props) {
  const tabs: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: "home", icon: <Home size={22} />, label: "Home" },
    { id: "history", icon: <Clock size={22} />, label: "History" },
    { id: "settings", icon: <Settings size={22} />, label: "Settings" },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex items-center justify-around px-2"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}
      aria-label="Main navigation"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          data-ocid={`nav.${tab.id}.link`}
          onClick={() => onTabChange(tab.id)}
          aria-label={tab.label}
          aria-current={activeTab === tab.id ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-3 px-5 min-h-[56px] rounded-lg transition-colors duration-150 ${
            activeTab === tab.id
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {tab.icon}
          <span
            className={`text-[10px] font-semibold tracking-wide ${
              activeTab === tab.id ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {tab.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
