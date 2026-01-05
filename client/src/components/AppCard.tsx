import { motion } from "framer-motion";
import { Lock, Unlock, Box, Image, MessageSquare, Music, Shield, Mail, Globe, Settings, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LockedApp } from "@shared/schema";

interface AppCardProps {
  app: LockedApp;
  onToggle: (id: number) => void;
  isPending?: boolean;
}

// Icon mapping helper
const getIcon = (iconName: string, className?: string) => {
  const icons: Record<string, any> = {
    package: Box,
    message: MessageSquare,
    image: Image,
    music: Music,
    shield: Shield,
    mail: Mail,
    globe: Globe,
    settings: Settings,
    file: FileText,
  };
  const Icon = icons[iconName] || Box;
  return <Icon className={className} />;
};

export function AppCard({ app, onToggle, isPending }: AppCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
      className={cn(
        "group relative overflow-hidden rounded-2xl p-5 border transition-all duration-300",
        app.isLocked 
          ? "bg-card/40 border-primary/20 hover:border-primary/50" 
          : "bg-card/20 border-white/5 hover:border-white/10"
      )}
    >
      {/* Background Gradient Effect */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500",
        app.isLocked 
          ? "bg-gradient-to-br from-primary via-transparent to-transparent" 
          : "bg-gradient-to-br from-emerald-500 via-transparent to-transparent"
      )} />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner",
            app.isLocked ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
          )}>
            {getIcon(app.appIcon, "w-6 h-6")}
          </div>
          <div>
            <h3 className={cn(
              "font-semibold text-lg leading-none mb-1",
              app.isLocked ? "text-white" : "text-white/70"
            )}>
              {app.appName}
            </h3>
            <p className="text-xs text-muted-foreground">{app.description || "System App"}</p>
          </div>
        </div>

        <button
          onClick={() => onToggle(app.id)}
          disabled={isPending}
          className={cn(
            "relative w-14 h-8 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary",
            app.isLocked ? "bg-primary" : "bg-secondary"
          )}
        >
          <motion.div
            animate={{ x: app.isLocked ? 26 : 2 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm"
          >
             {app.isLocked ? (
               <Lock className="w-3 h-3 text-primary" />
             ) : (
               <Unlock className="w-3 h-3 text-muted-foreground" />
             )}
          </motion.div>
        </button>
      </div>
    </motion.div>
  );
}
