import { useState } from "react";
import { useApps, useToggleAppLock, useCreateApp } from "@/hooks/use-apps";
import { AppCard } from "@/components/AppCard";
import { Plus, Shield, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLockedAppSchema, type InsertLockedApp } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { data: apps, isLoading } = useApps();
  const { mutate: toggleLock, isPending: isToggling } = useToggleAppLock();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const filteredApps = apps?.filter(app => 
    app.appName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search apps..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-secondary/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder:text-muted-foreground transition-all"
          />
        </div>

        <AddAppDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-4 flex flex-col justify-center items-center text-center">
          <span className="text-4xl font-bold text-primary">{apps?.filter(a => a.isLocked).length || 0}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Locked</span>
        </div>
        <div className="glass-panel rounded-2xl p-4 flex flex-col justify-center items-center text-center">
          <span className="text-4xl font-bold text-white/50">{apps?.filter(a => !a.isLocked).length || 0}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Unlocked</span>
        </div>
      </div>

      {/* Apps Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-card/30 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 opacity-50" />
          </div>
          <p>No apps found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
          <AnimatePresence>
            {filteredApps.map(app => (
              <AppCard 
                key={app.id} 
                app={app} 
                onToggle={toggleLock}
                isPending={isToggling}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function AddAppDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate: createApp, isPending } = useCreateApp();
  const { toast } = useToast();
  
  const form = useForm<Omit<InsertLockedApp, "userId">>({
    resolver: zodResolver(insertLockedAppSchema.omit({ userId: true })),
    defaultValues: {
      appName: "",
      appIcon: "package",
      description: "",
      isLocked: true,
    }
  });

  const onSubmit = (data: Omit<InsertLockedApp, "userId">) => {
    createApp(data, {
      onSuccess: () => {
        toast({ title: "App protected", description: `${data.appName} has been added to the list.` });
        onOpenChange(false);
        form.reset();
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="rounded-xl px-6 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" /> Add App
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-white/10 text-foreground sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Protect a New App</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="appName">App Name</Label>
            <Input 
              {...form.register("appName")} 
              placeholder="e.g. Gallery, WhatsApp" 
              className="bg-secondary/50 border-white/10 focus:border-primary/50"
            />
            {form.formState.errors.appName && (
              <p className="text-xs text-red-400">{form.formState.errors.appName.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input 
              {...form.register("description")} 
              placeholder="e.g. Photos and Videos"
              className="bg-secondary/50 border-white/10 focus:border-primary/50" 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="appIcon">Icon</Label>
            <Select 
              onValueChange={(val) => form.setValue("appIcon", val)}
              defaultValue={form.getValues("appIcon")}
            >
              <SelectTrigger className="bg-secondary/50 border-white/10">
                <SelectValue placeholder="Select icon" />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="package">Package</SelectItem>
                <SelectItem value="message">Message</SelectItem>
                <SelectItem value="image">Image</SelectItem>
                <SelectItem value="music">Music</SelectItem>
                <SelectItem value="mail">Mail</SelectItem>
                <SelectItem value="shield">Shield</SelectItem>
                <SelectItem value="globe">Browser</SelectItem>
                <SelectItem value="settings">Settings</SelectItem>
                <SelectItem value="file">File</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-white w-full"
            >
              {isPending ? "Adding..." : "Protect App"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
