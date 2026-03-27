import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { OnboardingCarousel } from "./components/OnboardingCarousel";
import { SplashScreen } from "./components/SplashScreen";
import { ToastContainer } from "./components/Toast";
import { AppProvider, useApp } from "./context/AppContext";
import { HistoryScreen } from "./screens/HistoryScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { SettingsScreen } from "./screens/SettingsScreen";

type Screen = "splash" | "onboarding" | "main";
type Tab = "home" | "history" | "settings";

function AppInner() {
  const { prefs, updatePreferences, isLoading } = useApp();
  const [screen, setScreen] = useState<Screen>("splash");
  const [tab, setTab] = useState<Tab>("home");

  const handleSplashDone = () => {
    if (!isLoading) {
      setScreen(prefs.onboardingCompleted ? "main" : "onboarding");
    }
  };

  // Once loading finishes while still on splash, allow transition
  useEffect(() => {
    if (!isLoading && screen === "splash") {
      // Will be handled by SplashScreen's own timer
    }
  }, [isLoading, screen]);

  const handleOnboardingComplete = () => {
    updatePreferences({ ...prefs, onboardingCompleted: true });
    setScreen("main");
  };

  if (screen === "splash") {
    return <SplashScreen onDone={handleSplashDone} />;
  }

  if (screen === "onboarding") {
    return <OnboardingCarousel onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="flex flex-col min-h-dvh">
      <main className="flex-1">
        {tab === "home" && (
          <HomeScreen onNavigateHistory={() => setTab("history")} />
        )}
        {tab === "history" && (
          <HistoryScreen onNavigateHome={() => setTab("home")} />
        )}
        {tab === "settings" && <SettingsScreen />}
      </main>
      <BottomNav activeTab={tab} onTabChange={setTab} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
      <Toaster />
    </AppProvider>
  );
}
