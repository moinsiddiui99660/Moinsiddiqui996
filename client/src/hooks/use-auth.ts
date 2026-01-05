import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertUser } from "@shared/routes";

// Setup PIN
export function useSetupPin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (pin: string) => {
      const res = await fetch(api.auth.setupPin.path, {
        method: api.auth.setupPin.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
           // Parse error using shared schema if possible, or fallback
           const errorData = await res.json();
           throw new Error(errorData.message || "Failed to setup PIN");
        }
        throw new Error("Failed to setup PIN");
      }
      return api.auth.setupPin.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
    },
  });
}

// Verify PIN
export function useVerifyPin() {
  return useMutation({
    mutationFn: async (pin: string) => {
      const res = await fetch(api.auth.verifyPin.path, {
        method: api.auth.verifyPin.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Verification failed");
      return api.auth.verifyPin.responses[200].parse(await res.json());
    },
  });
}

// Get Current User Status
export function useUser() {
  return useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return api.auth.me.responses[200].parse(await res.json());
    },
    retry: false,
  });
}
