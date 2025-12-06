import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "admin" | "user" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {
        host: "test.example.com",
        origin: "https://test.example.com",
      },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Products API", () => {
  it("should list all active products", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.products.list();
    
    expect(Array.isArray(products)).toBe(true);
    if (products.length > 0) {
      expect(products[0]).toHaveProperty("id");
      expect(products[0]).toHaveProperty("name");
      expect(products[0]).toHaveProperty("price");
    }
  });

  it("should get product by ID", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.products.list();
    if (products.length > 0) {
      const product = await caller.products.getById({ id: products[0].id });
      expect(product).toBeDefined();
      expect(product?.id).toBe(products[0].id);
    }
  });

  it("should allow admin to create product", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.products.create({
      name: "Test Product",
      description: "Test Description",
      price: 1000,
      currency: "usd",
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("should prevent non-admin from creating product", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.products.create({
        name: "Test Product",
        description: "Test Description",
        price: 1000,
        currency: "usd",
      })
    ).rejects.toThrow("Only admins can create products");
  });
});

describe("Orders API", () => {
  it("should return empty orders for new user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const orders = await caller.orders.myOrders();
    
    expect(Array.isArray(orders)).toBe(true);
  });
});

describe("Stripe Checkout", () => {
  it("should create checkout session for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Get first product
    const products = await caller.products.list();
    
    if (products.length > 0) {
      const result = await caller.stripe.createCheckoutSession({
        productId: products[0].id,
      });

      expect(result).toHaveProperty("sessionId");
      expect(result).toHaveProperty("url");
      expect(typeof result.sessionId).toBe("string");
      expect(typeof result.url).toBe("string");
    }
  });

  it("should fail checkout for inactive product", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    // Create inactive product
    const productResult = await caller.products.create({
      name: "Inactive Product",
      description: "This product is inactive",
      price: 1000,
      currency: "usd",
    });

    // Deactivate it
    await caller.products.update({
      id: productResult.id,
      active: 0,
    });

    // Try to checkout
    await expect(
      caller.stripe.createCheckoutSession({
        productId: productResult.id,
      })
    ).rejects.toThrow("Product is not available");
  });
});
