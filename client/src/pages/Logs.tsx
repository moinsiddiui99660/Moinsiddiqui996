import { useLogs } from "@/hooks/use-logs";
import { format } from "date-fns";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Logs() {
  const { data: logs, isLoading } = useLogs();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-20 bg-card/30 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 opacity-50" />
        </div>
        <p>No activity logs yet.</p>
      </div>
    );
  }

  // Sort logs by timestamp desc (if backend doesn't already)
  const sortedLogs = [...logs].sort((a, b) => {
    return new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime();
  });

  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-lg font-semibold text-white mb-4">Access History</h2>
      {sortedLogs.map((log) => (
        <div 
          key={log.id} 
          className="glass-panel p-4 rounded-xl flex items-center gap-4 transition-transform hover:scale-[1.01]"
        >
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
            log.attemptType === "failed" ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500"
          )}>
            {log.attemptType === "failed" ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className={cn(
                "font-medium text-sm",
                log.attemptType === "failed" ? "text-red-200" : "text-green-200"
              )}>
                {log.attemptType === "failed" ? "Unauthorized Access Attempt" : "Successful Unlock"}
              </h4>
              <span className="text-xs text-muted-foreground">
                {log.timestamp && format(new Date(log.timestamp), "MMM d, h:mm a")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">
              {log.attemptType === "failed" 
                ? "Incorrect PIN entered on lock screen." 
                : "Device unlocked successfully."}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
