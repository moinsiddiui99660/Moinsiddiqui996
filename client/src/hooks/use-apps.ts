import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertLockedApp } from "@shared/schema";

// List Apps
export function useApps() {
  return useQuery({
    queryKey: [api.apps.list.path],
    queryFn: async () => {
      const res = await fetch(api.apps.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch apps");
      return api.apps.list.responses[200].parse(await res.json());
    },
  });
}

// Create App
export function useCreateApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertLockedApp, "userId">) => {
      const validated = api.apps.create.input.parse(data);
      const res = await fetch(api.apps.create.path, {
        method: api.apps.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to add app");
      return api.apps.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apps.list.path] });
    },
  });
}

// Toggle Lock
export function useToggleAppLock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.apps.toggleLock.path, { id });
      const res = await fetch(url, {
        method: api.apps.toggleLock.method,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to toggle lock");
      return api.apps.toggleLock.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apps.list.path] });
    },
  });
}

// Delete App
export function useDeleteApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.apps.delete.path, { id });
      const res = await fetch(url, {
        method: api.apps.delete.method,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to delete app");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apps.list.path] });
    },
  });
}
