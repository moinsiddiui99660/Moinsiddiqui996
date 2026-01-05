
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Middleware to mock a logged in user for this demo
  // In a real app, this would come from a session or token
  // We'll create a default user if none exists
  const DEFAULT_USERNAME = "user";
  let defaultUserId: number;

  async function ensureDefaultUser() {
    let user = await storage.getUserByUsername(DEFAULT_USERNAME);
    if (!user) {
      user = await storage.createUser({ 
        username: DEFAULT_USERNAME, 
        isSetup: false,
        lockPin: null // explicit null
      });
    }
    defaultUserId = user.id;
  }
  
  // Initialize default user
  await ensureDefaultUser();

  // Mock Auth Middleware - injects the default user ID
  app.use((req, res, next) => {
    (req as any).user = { id: defaultUserId };
    next();
  });

  // --- Auth Routes ---

  app.get(api.auth.me.path, async (req, res) => {
    const userId = (req as any).user.id;
    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    res.json(user);
  });

  app.post(api.auth.setupPin.path, async (req, res) => {
    try {
      const { pin } = api.auth.setupPin.input.parse(req.body);
      const userId = (req as any).user.id;
      const user = await storage.updateUserPin(userId, pin);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.verifyPin.path, async (req, res) => {
    try {
      const { pin } = api.auth.verifyPin.input.parse(req.body);
      const userId = (req as any).user.id;
      const user = await storage.getUser(userId);
      
      if (user && user.lockPin === pin) {
        res.json({ success: true });
      } else {
        // Log failed attempt
        await storage.createAccessLog({
          userId,
          attemptType: 'failed'
        });
        res.json({ success: false });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // --- App Routes ---

  app.get(api.apps.list.path, async (req, res) => {
    const userId = (req as any).user.id;
    const apps = await storage.getLockedApps(userId);
    res.json(apps);
  });

  app.post(api.apps.create.path, async (req, res) => {
    try {
      const input = api.apps.create.input.parse(req.body);
      const userId = (req as any).user.id;
      const app = await storage.createLockedApp({ ...input, userId });
      res.status(201).json(app);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.apps.toggleLock.path, async (req, res) => {
    const id = Number(req.params.id);
    // In a real app, verify ownership
    const app = await storage.getLockedApp(id);
    if (!app) return res.status(404).json({ message: "App not found" });
    
    // Toggle
    const updated = await storage.toggleAppLock(id, !app.isLocked);
    res.json(updated);
  });

  app.delete(api.apps.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const app = await storage.getLockedApp(id);
    if (!app) return res.status(404).json({ message: "App not found" });
    
    await storage.deleteLockedApp(id);
    res.status(204).send();
  });

  // --- Logs Routes ---

  app.get(api.logs.list.path, async (req, res) => {
    const userId = (req as any).user.id;
    const logs = await storage.getAccessLogs(userId);
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    const userId = (req as any).user.id;
    const { attemptType } = req.body; // Simple validation
    const log = await storage.createAccessLog({ userId, attemptType });
    res.status(201).json(log);
  });

  // Seed default apps if none exist
  async function seedApps() {
    const userId = defaultUserId;
    const apps = await storage.getLockedApps(userId);
    if (apps.length === 0) {
      await storage.createLockedApp({ userId, appName: "WhatsApp", appIcon: "MessageCircle", isLocked: true, description: "Messaging" });
      await storage.createLockedApp({ userId, appName: "Photos", appIcon: "Image", isLocked: true, description: "Gallery" });
      await storage.createLockedApp({ userId, appName: "Instagram", appIcon: "Camera", isLocked: true, description: "Social Media" });
      await storage.createLockedApp({ userId, appName: "Settings", appIcon: "Settings", isLocked: false, description: "System Settings" });
    }
  }

  // Run seeder
  await seedApps();

  return httpServer;
}
