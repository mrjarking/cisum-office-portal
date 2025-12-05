import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertActivity, InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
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

/**
 * Activity database helpers
 */
export async function getActivities(year?: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get activities: database not available");
    return [];
  }

  const { activities } = await import("../drizzle/schema");
  const { eq, desc } = await import("drizzle-orm");

  if (year) {
    return await db.select().from(activities).where(eq(activities.year, year)).orderBy(desc(activities.eventDate));
  }
  return await db.select().from(activities).orderBy(desc(activities.eventDate));
}

export async function getActivityById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get activity: database not available");
    return undefined;
  }

  const { activities } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  const result = await db.select().from(activities).where(eq(activities.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createActivity(activity: InsertActivity) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create activity: database not available");
    throw new Error("Database not available");
  }

  const { activities } = await import("../drizzle/schema");
  const result = await db.insert(activities).values(activity);
  return Number(result[0].insertId);
}

export async function updateActivity(id: number, activity: Partial<InsertActivity>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update activity: database not available");
    throw new Error("Database not available");
  }

  const { activities } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  await db.update(activities).set(activity).where(eq(activities.id, id));
}

export async function deleteActivity(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete activity: database not available");
    throw new Error("Database not available");
  }

  const { activities } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  await db.delete(activities).where(eq(activities.id, id));
}
