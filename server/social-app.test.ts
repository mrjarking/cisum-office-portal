import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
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
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("socialMedia", () => {
  it("should list social media links", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.socialMedia.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new social media link (admin only)", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.socialMedia.create({
      platform: "Test Platform",
      url: "https://test.example.com",
      icon: "TestIcon",
      sortOrder: 99,
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });
});

describe("appDownloads", () => {
  it("should list app download links", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.appDownloads.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new app download link (admin only)", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.appDownloads.create({
      platform: "Test OS",
      url: "https://download.test.com/app.apk",
      sortOrder: 99,
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });
});
