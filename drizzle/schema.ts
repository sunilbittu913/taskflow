import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * User settings for customization
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  theme: mysqlEnum("theme", ["light", "dark"]).default("dark").notNull(),
  timerWork: int("timerWork").default(25).notNull(), // minutes
  timerBreak: int("timerBreak").default(5).notNull(), // minutes
  notifications: boolean("notifications").default(true).notNull(),
  sounds: boolean("sounds").default(true).notNull(),
  fontPreference: varchar("fontPreference", { length: 50 }).default("default"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = typeof settings.$inferInsert;

/**
 * Lists/Projects for organizing tasks
 */
export const lists = mysqlTable("lists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  color: varchar("color", { length: 50 }).default("#8B5CF6"), // purple default
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type List = typeof lists.$inferSelect;
export type InsertList = typeof lists.$inferInsert;

/**
 * Tasks with full feature set
 */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  listId: int("listId"),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  notes: text("notes"),
  dueDate: timestamp("dueDate"),
  estimatedTime: int("estimatedTime"), // minutes
  actualTime: int("actualTime").default(0), // minutes
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium"),
  status: mysqlEnum("status", ["active", "completed", "archived"]).default("active").notNull(),
  recurringPattern: varchar("recurringPattern", { length: 100 }), // e.g., "daily", "weekly", "monthly", "custom:Mon,Wed,Fri"
  tags: text("tags"), // comma-separated tags
  order: int("order").default(0).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

/**
 * Subtasks for breaking down tasks
 */
export const subtasks = mysqlTable("subtasks", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  completed: boolean("completed").default(false).notNull(),
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subtask = typeof subtasks.$inferSelect;
export type InsertSubtask = typeof subtasks.$inferInsert;

/**
 * Time tracking sessions (Pomodoro and manual)
 */
export const timeSessions = mysqlTable("timeSessions", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId"),
  userId: int("userId").notNull(),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime"),
  duration: int("duration").default(0), // minutes
  sessionType: mysqlEnum("sessionType", ["pomodoro", "break", "manual"]).default("pomodoro").notNull(),
  completed: boolean("completed").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TimeSession = typeof timeSessions.$inferSelect;
export type InsertTimeSession = typeof timeSessions.$inferInsert;
