import { useState } from "react";
import { Keypad } from "@/components/Keypad";
import { useSetupPin, useVerifyPin } from "@/hooks/use-auth";
import { useCreateLog } from "@/hooks/use-logs";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

interface AuthScreenProps {
  mode: "setup" | "verify";
  onSuccess: () => void;
}

export default function AuthScreen({ mode, onSuccess }: AuthScreenProps) {
  const [setupStep, setSetupStep] = useState<1 | 2>(1);
  const [firstPin, setFirstPin] = useState("");
  
  const { mutate: setupPin, isPending: isSettingUp } = useSetupPin();
  const { mutate: verifyPin, isPending: isVerifying } = useVerifyPin();
  const { mutate: logAccess } = useCreateLog();
  const { toast } = useToast();

  const handleVerify = (pin: string) => {
    verifyPin(pin, {
      onSuccess: (data) => {
        if (data.success) {
          logAccess("success");
          onSuccess();
        } else {
          // This block might not be reached if backend throws 400 for failure, 
          // but if backend returns 200 {success: false}, handle it here.
          logAccess("failed");
          toast({ title: "Incorrect PIN", variant: "destructive" });
        }
      },
      onError: () => {
        logAccess("failed");
        toast({ title: "Incorrect PIN", variant: "destructive" });
      }
    });
  };

  const handleSetup = (pin: string) => {
    if (setupStep === 1) {
      setFirstPin(pin);
      setSetupStep(2);
      // Keypad will clear itself on step change ideally, or we force unmount/remount key
      // But Keypad state is internal. Let's rely on `key` prop changing to reset it.
    } else {
      if (pin === firstPin) {
        setupPin(pin, {
          onSuccess: () => {
            toast({ title: "PIN Setup Complete", description: "Your apps are now protected." });
            onSuccess();
          },
          onError: () => {
            toast({ title: "Setup Failed", variant: "destructive" });
            setSetupStep(1);
          }
        });
      } else {
        toast({ title: "PINs do not match", description: "Please try again.", variant: "destructive" });
        setSetupStep(1);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      {mode === "setup" && setupStep === 1 && (
         <motion.div 
           initial={{ opacity: 0, y: -20 }} 
           animate={{ opacity: 1, y: 0 }}
           className="absolute top-10 flex flex-col items-center text-center z-10"
         >
            <ShieldCheck className="w-12 h-12 text-primary mb-2" />
            <h1 className="text-3xl font-display font-bold text-white">Welcome to AppLock</h1>
            <p className="text-muted-foreground mt-2 max-w-xs">Let's set up a secure PIN code to protect your privacy.</p>
         </motion.div>
      )}

      <div className="relative z-10 w-full">
        {mode === "verify" ? (
          <Keypad 
            key="verify" 
            onVerify={handleVerify} 
            isLoading={isVerifying} 
            mode="verify" 
          />
        ) : (
          <Keypad 
            key={`setup-${setupStep}`} // Force re-render on step change to clear internal PIN
            onVerify={handleSetup} 
            isLoading={isSettingUp} 
            mode="setup"
            setupStep={setupStep}
          />
        )}
      </div>

      <div className="absolute bottom-6 text-center text-xs text-muted-foreground/50 z-10">
        Protected by SecureVault™ Technology
      </div>
    </div>
  );
}
