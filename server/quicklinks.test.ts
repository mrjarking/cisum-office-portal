import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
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

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

function createUserContext(): { ctx: TrpcContext } {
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

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("quickLinks CRUD", () => {
  it("should allow public access to list quick links", async () => {
    const publicCtx: TrpcContext = {
      user: undefined,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(publicCtx);
    const links = await caller.quickLinks.list();

    expect(Array.isArray(links)).toBe(true);
    expect(links.length).toBeGreaterThan(0);
  });

  it("should prevent non-admin users from creating quick links", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.quickLinks.create({
        title: "Test Link",
        url: "https://test.com",
        sortOrder: 10,
      })
    ).rejects.toThrow();
  });

  it("should allow admin to create quick links", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.quickLinks.create({
      title: "Test Admin Link",
      description: "Test description",
      url: "https://admin-test.com",
      icon: "TestIcon",
      sortOrder: 100,
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("should allow admin to update quick links", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Create a link first
    const created = await caller.quickLinks.create({
      title: "Update Test",
      url: "https://update-test.com",
      sortOrder: 200,
    });

    // Update it
    const result = await caller.quickLinks.update({
      id: created.id,
      title: "Updated Title",
      url: "https://updated.com",
    });

    expect(result.success).toBe(true);
  });

  it("should allow admin to delete quick links", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Create a link first
    const created = await caller.quickLinks.create({
      title: "Delete Test",
      url: "https://delete-test.com",
      sortOrder: 300,
    });

    // Delete it
    const result = await caller.quickLinks.delete({
      id: created.id,
    });

    expect(result.success).toBe(true);
  });

  it("should prevent non-admin from updating quick links", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.quickLinks.update({
        id: 1,
        title: "Unauthorized Update",
      })
    ).rejects.toThrow();
  });

  it("should prevent non-admin from deleting quick links", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.quickLinks.delete({
        id: 1,
      })
    ).rejects.toThrow();
  });
});
