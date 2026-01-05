
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  // Pin for the "App Lock" feature (hashed ideally, but plain text for MVP/simplicity if needed, let's use text)
  lockPin: text("lock_pin"), 
  isSetup: boolean("is_setup").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lockedApps = pgTable("locked_apps", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Foreign key to users
  appName: text("app_name").notNull(),
  appIcon: text("app_icon").default("package"), // Lucide icon name
  isLocked: boolean("is_locked").default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accessLogs = pgTable("access_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  attemptType: text("attempt_type").notNull(), // 'success', 'failed'
  timestamp: timestamp("timestamp").defaultNow(),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).pick({ username: true, lockPin: true, isSetup: true });
export const insertLockedAppSchema = createInsertSchema(lockedApps).omit({ id: true, createdAt: true });
export const insertAccessLogSchema = createInsertSchema(accessLogs).omit({ id: true, timestamp: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LockedApp = typeof lockedApps.$inferSelect;
export type InsertLockedApp = z.infer<typeof insertLockedAppSchema>;
export type AccessLog = typeof accessLogs.$inferSelect;
export type InsertAccessLog = z.infer<typeof insertAccessLogSchema>;
