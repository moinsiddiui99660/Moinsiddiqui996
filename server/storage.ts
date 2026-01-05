
import { users, lockedApps, accessLogs, type User, type InsertUser, type LockedApp, type InsertLockedApp, type AccessLog, type InsertAccessLog } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPin(userId: number, pin: string): Promise<User>;

  // Locked Apps
  getLockedApps(userId: number): Promise<LockedApp[]>;
  getLockedApp(id: number): Promise<LockedApp | undefined>;
  createLockedApp(app: InsertLockedApp): Promise<LockedApp>;
  toggleAppLock(id: number, isLocked: boolean): Promise<LockedApp>;
  deleteLockedApp(id: number): Promise<void>;

  // Logs
  getAccessLogs(userId: number): Promise<AccessLog[]>;
  createAccessLog(log: InsertAccessLog): Promise<AccessLog>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserPin(userId: number, pin: string): Promise<User> {
    const [user] = await db.update(users)
      .set({ lockPin: pin, isSetup: true })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getLockedApps(userId: number): Promise<LockedApp[]> {
    return await db.select().from(lockedApps).where(eq(lockedApps.userId, userId));
  }

  async getLockedApp(id: number): Promise<LockedApp | undefined> {
    const [app] = await db.select().from(lockedApps).where(eq(lockedApps.id, id));
    return app;
  }

  async createLockedApp(app: InsertLockedApp): Promise<LockedApp> {
    const [newApp] = await db.insert(lockedApps).values(app).returning();
    return newApp;
  }

  async toggleAppLock(id: number, isLocked: boolean): Promise<LockedApp> {
    const [app] = await db.update(lockedApps)
      .set({ isLocked })
      .where(eq(lockedApps.id, id))
      .returning();
    return app;
  }

  async deleteLockedApp(id: number): Promise<void> {
    await db.delete(lockedApps).where(eq(lockedApps.id, id));
  }

  async getAccessLogs(userId: number): Promise<AccessLog[]> {
    return await db.select()
      .from(accessLogs)
      .where(eq(accessLogs.userId, userId))
      .orderBy(desc(accessLogs.timestamp))
      .limit(50);
  }

  async createAccessLog(log: InsertAccessLog): Promise<AccessLog> {
    const [newLog] = await db.insert(accessLogs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
