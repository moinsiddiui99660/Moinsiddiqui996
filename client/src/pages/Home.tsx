import { useState, useEffect } from "react";
import { useUser } from "@/hooks/use-auth";
import AuthScreen from "./AuthScreen";
import Dashboard from "./Dashboard";
import Logs from "./Logs";
import { Shield, Activity, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "apps" | "logs";

export default function Home() {
  const { data: user, isLoading: isUserLoading } = useUser();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("apps");

  // Effect to handle initial auth state check if needed, 
  // but we rely on local "isUnlocked" state for the session lock.
  // "user.isSetup" tells us if they HAVE a pin.
  
  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // SCENARIO 1: First time user -> Setup PIN
  if (user && !user.isSetup) {
    return <AuthScreen mode="setup" onSuccess={() => setIsUnlocked(true)} />;
  }

  // SCENARIO 2: Returning user, locked -> Verify PIN
  if (!isUnlocked) {
    return <AuthScreen mode="verify" onSuccess={() => setIsUnlocked(true)} />;
  }

  // SCENARIO 3: Unlocked -> Dashboard
  return (
    <div className="min-h-screen bg-background text-foreground relative flex flex-col">
       {/* Background */}
       <div className="fixed inset-0 pointer-events-none z-0">
         <div className="absolute top-0 w-full h-64 bg-gradient-to-b from-primary/5 to-transparent" />
       </div>

       {/* Top Bar */}
       <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-white/5 px-6 py-4 flex items-center justify-between">
         <div className="flex items-center gap-3">
           <div className="bg-primary/20 p-2 rounded-lg">
             <Shield className="w-5 h-5 text-primary" />
           </div>
           <h1 className="font-display font-bold text-xl tracking-tight">AppLock</h1>
         </div>
         <button 
           onClick={() => setIsUnlocked(false)}
           className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-white"
           title="Lock"
         >
           <LogOut className="w-5 h-5" />
         </button>
       </header>

       {/* Main Content */}
       <main className="flex-1 container max-w-4xl mx-auto p-4 md:p-6 z-10">
         {activeTab === "apps" ? <Dashboard /> : <Logs />}
       </main>

       {/* Bottom Nav */}
       <nav className="fixed bottom-0 left-0 w-full bg-card/80 backdrop-blur-xl border-t border-white/5 p-2 z-50 md:sticky md:bottom-auto md:bg-transparent md:border-none md:p-0 md:hidden">
         <div className="grid grid-cols-2 max-w-sm mx-auto">
           <NavButton 
             active={activeTab === "apps"} 
             onClick={() => setActiveTab("apps")} 
             icon={Shield} 
             label="Apps" 
           />
           <NavButton 
             active={activeTab === "logs"} 
             onClick={() => setActiveTab("logs")} 
             icon={Activity} 
             label="Logs" 
           />
         </div>
       </nav>

       {/* Desktop Tab Switcher (Hidden on mobile, visible on desktop in header ideally, but putting here for simplicity of layout) */}
       <div className="hidden md:flex fixed left-8 top-24 flex-col gap-2 z-20">
          <DesktopNavButton 
             active={activeTab === "apps"} 
             onClick={() => setActiveTab("apps")} 
             icon={Shield} 
             label="Protected Apps" 
           />
           <DesktopNavButton 
             active={activeTab === "logs"} 
             onClick={() => setActiveTab("logs")} 
             icon={Activity} 
             label="Activity Logs" 
           />
       </div>
    </div>
  );
}

function NavButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-2 rounded-xl transition-all",
        active ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-white"
      )}
    >
      <Icon className={cn("w-6 h-6 mb-1", active && "fill-current")} />
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}

function DesktopNavButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-48 text-left",
        active 
          ? "bg-primary text-white shadow-lg shadow-primary/25" 
          : "text-muted-foreground hover:bg-white/5 hover:text-white"
      )}
    >
      <Icon className={cn("w-5 h-5", active && "fill-current")} />
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}
