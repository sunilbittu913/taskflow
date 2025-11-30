import { eq, and, desc, asc, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  settings, InsertSettings,
  lists, InsertList,
  tasks, InsertTask,
  subtasks, InsertSubtask,
  timeSessions, InsertTimeSession
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Settings operations
export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(settings).where(eq(settings.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserSettings(data: InsertSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(settings).values(data);
  return result;
}

export async function updateUserSettings(userId: number, data: Partial<InsertSettings>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(settings).set(data).where(eq(settings.userId, userId));
}

// Lists operations
export async function getUserLists(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(lists).where(eq(lists.userId, userId)).orderBy(asc(lists.order));
}

export async function createList(data: InsertList) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(lists).values(data);
}

export async function updateList(listId: number, userId: number, data: Partial<InsertList>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(lists).set(data).where(and(eq(lists.id, listId), eq(lists.userId, userId)));
}

export async function deleteList(listId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(lists).where(and(eq(lists.id, listId), eq(lists.userId, userId)));
}

// Tasks operations
export async function getUserTasks(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [eq(tasks.userId, userId)];
  if (status) {
    conditions.push(eq(tasks.status, status as any));
  }
  
  return db.select().from(tasks).where(and(...conditions)).orderBy(desc(tasks.createdAt));
}

export async function getTasksByList(userId: number, listId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tasks)
    .where(and(eq(tasks.userId, userId), eq(tasks.listId, listId)))
    .orderBy(asc(tasks.order));
}

export async function getTodayTasks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return db.select().from(tasks)
    .where(and(
      eq(tasks.userId, userId),
      eq(tasks.status, 'active'),
      gte(tasks.dueDate, today),
      lte(tasks.dueDate, tomorrow)
    ))
    .orderBy(asc(tasks.order));
}

export async function getUpcomingTasks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  
  return db.select().from(tasks)
    .where(and(
      eq(tasks.userId, userId),
      eq(tasks.status, 'active'),
      gte(tasks.dueDate, tomorrow)
    ))
    .orderBy(asc(tasks.dueDate));
}

export async function createTask(data: InsertTask) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(tasks).values(data);
}

export async function updateTask(taskId: number, userId: number, data: Partial<InsertTask>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(tasks).set(data).where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)));
}

export async function deleteTask(taskId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(tasks).where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)));
}

export async function completeTask(taskId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(tasks).set({
    status: 'completed',
    completedAt: new Date()
  }).where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)));
}

export async function searchTasks(userId: number, query: string) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tasks)
    .where(and(
      eq(tasks.userId, userId),
      sql`(${tasks.title} LIKE ${`%${query}%`} OR ${tasks.description} LIKE ${`%${query}%`} OR ${tasks.notes} LIKE ${`%${query}%`})`
    ))
    .orderBy(desc(tasks.createdAt));
}

// Subtasks operations
export async function getTaskSubtasks(taskId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(subtasks).where(eq(subtasks.taskId, taskId)).orderBy(asc(subtasks.order));
}

export async function createSubtask(data: InsertSubtask) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(subtasks).values(data);
}

export async function updateSubtask(subtaskId: number, data: Partial<InsertSubtask>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(subtasks).set(data).where(eq(subtasks.id, subtaskId));
}

export async function deleteSubtask(subtaskId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(subtasks).where(eq(subtasks.id, subtaskId));
}

// Time sessions operations
export async function getUserTimeSessions(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(timeSessions)
    .where(eq(timeSessions.userId, userId))
    .orderBy(desc(timeSessions.startTime))
    .limit(limit);
}

export async function getTaskTimeSessions(taskId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(timeSessions)
    .where(eq(timeSessions.taskId, taskId))
    .orderBy(desc(timeSessions.startTime));
}

export async function createTimeSession(data: InsertTimeSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(timeSessions).values(data);
}

export async function updateTimeSession(sessionId: number, data: Partial<InsertTimeSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(timeSessions).set(data).where(eq(timeSessions.id, sessionId));
}

export async function getAnalyticsData(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return null;
  
  // Get completed tasks in date range
  const completedTasks = await db.select().from(tasks)
    .where(and(
      eq(tasks.userId, userId),
      eq(tasks.status, 'completed'),
      gte(tasks.completedAt, startDate),
      lte(tasks.completedAt, endDate)
    ));
  
  // Get time sessions in date range
  const sessions = await db.select().from(timeSessions)
    .where(and(
      eq(timeSessions.userId, userId),
      gte(timeSessions.startTime, startDate),
      lte(timeSessions.startTime, endDate)
    ));
  
  return {
    completedTasks,
    sessions
  };
}
