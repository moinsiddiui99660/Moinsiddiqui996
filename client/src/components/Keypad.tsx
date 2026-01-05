import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Delete, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface KeypadProps {
  onVerify: (pin: string) => void;
  isLoading?: boolean;
  mode?: "verify" | "setup";
  setupStep?: 1 | 2; // 1: Enter new PIN, 2: Confirm PIN
}

export function Keypad({ onVerify, isLoading, mode = "verify", setupStep }: KeypadProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  // Constants for keypad layout
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "back"];

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(false);
        setPin("");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handlePress = (key: number | string) => {
    if (key === "back") {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    
    if (pin.length < 6) {
      const newPin = pin + key;
      setPin(newPin);
      
      // Auto-submit logic for UX (optional, but requested behavior is usually manual or auto on 4/6)
      // Let's implement an explicit submit for setup, and maybe manual for verify or max length.
      // For this polished feel, let's wait for user to hit enter OR auto submit at length 4-6?
      // Let's rely on a visual submit button for clarity, or auto-submit if length is 6?
      // Simple UX: Just submit when 4 chars reached (min) or max?
    }
  };

  const handleSubmit = () => {
    if (pin.length < 4) {
      shakeError();
      return;
    }
    onVerify(pin);
  };

  const shakeError = () => {
    setError(true);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8 w-full max-w-sm mx-auto p-4">
      {/* Header / Status Display */}
      <div className="text-center space-y-4 mb-4">
        <motion.div
          animate={{
            scale: isLoading ? [1, 1.1, 1] : 1,
            rotate: isLoading ? [0, 180, 360] : 0,
            color: error ? "#ef4444" : "#8b5cf6", // red-500 : violet-500
          }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center border border-white/10 shadow-lg shadow-black/20"
        >
          {isLoading ? (
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : mode === "setup" ? (
            <Lock className="w-8 h-8" />
          ) : (
            <Lock className="w-8 h-8" />
          )}
        </motion.div>
        
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {mode === "setup" 
              ? (setupStep === 1 ? "Create PIN" : "Confirm PIN") 
              : "Enter PIN"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {mode === "setup" 
              ? "Secure your apps with a passcode" 
              : "Enter your PIN to access apps"}
          </p>
        </div>
      </div>

      {/* PIN Dots */}
      <div className="flex justify-center space-x-4 h-8 mb-4">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{
              scale: i < pin.length ? 1.2 : 1,
              backgroundColor: i < pin.length 
                ? (error ? "#ef4444" : "#8b5cf6") 
                : "rgba(255, 255, 255, 0.1)",
              borderColor: i < pin.length 
                ? (error ? "#ef4444" : "#8b5cf6") 
                : "rgba(255, 255, 255, 0.2)"
            }}
            className="w-4 h-4 rounded-full border border-white/20 transition-all duration-200"
          />
        ))}
      </div>

      {/* Keys Grid */}
      <div className="grid grid-cols-3 gap-6 w-full">
        {keys.map((key, i) => {
          if (key === "") return <div key={i} />;
          
          return (
            <motion.button
              key={key}
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.05)" }}
              whileTap={{ scale: 0.95, backgroundColor: "rgba(255,255,255,0.1)" }}
              onClick={() => handlePress(key)}
              disabled={isLoading}
              className={cn(
                "h-20 w-20 rounded-full flex items-center justify-center mx-auto text-2xl font-medium transition-colors select-none",
                "bg-transparent border border-white/10 text-white/90 shadow-lg shadow-black/20",
                key === "back" && "text-red-400 border-red-500/20 bg-red-500/5"
              )}
            >
              {key === "back" ? <Delete className="w-7 h-7" /> : key}
            </motion.button>
          );
        })}
      </div>
      
      {/* Action Button */}
      <div className="w-full flex justify-center pt-4">
         <motion.button
            onClick={handleSubmit}
            disabled={pin.length < 4 || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300",
              pin.length >= 4 
                ? "bg-gradient-to-r from-primary to-blue-600 shadow-[0_0_30px_-5px_var(--primary)] text-white" 
                : "bg-secondary/50 text-muted-foreground cursor-not-allowed"
            )}
         >
           {isLoading ? (
             <div className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin" />
           ) : (
             <Check className="w-8 h-8" />
           )}
         </motion.button>
      </div>
    </div>
  );
}
