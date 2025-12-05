import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@cisum.hk",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@cisum.hk",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("activities router", () => {
  describe("list", () => {
    it("should allow public access to list activities", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.activities.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should filter activities by year", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.activities.list({ year: 2025 });
      expect(Array.isArray(result)).toBe(true);
      // All returned activities should be from 2025
      result.forEach(activity => {
        expect(activity.year).toBe(2025);
      });
    });
  });

  describe("create", () => {
    it("should allow admin to create activity", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const activityData = {
        title: "Test Concert",
        description: "A test concert event",
        eventDate: new Date("2025-06-15"),
        year: 2025,
        location: "Test Venue",
      };

      const result = await caller.activities.create(activityData);
      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    });

    it("should reject non-admin user from creating activity", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const activityData = {
        title: "Test Concert",
        description: "A test concert event",
        eventDate: new Date("2025-06-15"),
        year: 2025,
      };

      await expect(caller.activities.create(activityData)).rejects.toThrow("Only admins can create activities");
    });

    it("should reject unauthenticated user from creating activity", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const activityData = {
        title: "Test Concert",
        description: "A test concert event",
        eventDate: new Date("2025-06-15"),
        year: 2025,
      };

      await expect(caller.activities.create(activityData)).rejects.toThrow();
    });
  });

  describe("update", () => {
    it("should allow admin to update activity", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // First create an activity
      const createResult = await caller.activities.create({
        title: "Original Title",
        description: "Original description",
        eventDate: new Date("2025-06-15"),
        year: 2025,
      });

      // Then update it
      const updateResult = await caller.activities.update({
        id: createResult.id,
        title: "Updated Title",
      });

      expect(updateResult.success).toBe(true);
    });

    it("should reject non-admin user from updating activity", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.activities.update({
          id: 1,
          title: "Updated Title",
        })
      ).rejects.toThrow("Only admins can update activities");
    });
  });

  describe("delete", () => {
    it("should allow admin to delete activity", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // First create an activity
      const createResult = await caller.activities.create({
        title: "To Be Deleted",
        description: "This will be deleted",
        eventDate: new Date("2025-06-15"),
        year: 2025,
      });

      // Then delete it
      const deleteResult = await caller.activities.delete({ id: createResult.id });
      expect(deleteResult.success).toBe(true);
    });

    it("should reject non-admin user from deleting activity", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.activities.delete({ id: 1 })).rejects.toThrow("Only admins can delete activities");
    });
  });

  describe("uploadImage", () => {
    it("should allow admin to upload image", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a simple base64 encoded image (1x1 red pixel PNG)
      const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==";

      const result = await caller.activities.uploadImage({
        base64Data,
        mimeType: "image/png",
        filename: "test.png",
      });

      expect(result).toHaveProperty("url");
      expect(result).toHaveProperty("fileKey");
      expect(typeof result.url).toBe("string");
      expect(typeof result.fileKey).toBe("string");
    });

    it("should reject non-admin user from uploading image", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==";

      await expect(
        caller.activities.uploadImage({
          base64Data,
          mimeType: "image/png",
          filename: "test.png",
        })
      ).rejects.toThrow("Only admins can upload images");
    });
  });
});
