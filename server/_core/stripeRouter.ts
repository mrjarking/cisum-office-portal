import Stripe from "stripe";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./trpc";
import { TRPCError } from "@trpc/server";
import { createOrder, getOrderByCheckoutSessionId, getProductById, updateOrderStatus } from "../db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-11-17.clover",
});

export const stripeRouter = router({
  /**
   * Create a Stripe Checkout Session for product purchase
   */
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const product = await getProductById(input.productId);
      
      if (!product) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Product not found",
        });
      }

      if (!product.active) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Product is not available",
        });
      }

      // Create order record
      const orderId = await createOrder({
        userId: ctx.user.id,
        productId: product.id,
        amount: product.price,
        currency: product.currency,
        status: "pending",
        customerEmail: ctx.user.email || undefined,
        customerName: ctx.user.name || undefined,
      });

      // Get origin for redirect URLs
      const origin = ctx.req.headers.origin || `${ctx.req.protocol}://${ctx.req.headers.host}`;

      // Create Stripe Checkout Session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: product.currency,
              product_data: {
                name: product.name,
                description: product.description || undefined,
                images: product.imageUrl ? [product.imageUrl] : undefined,
              },
              unit_amount: product.price,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${origin}/orders?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/shop`,
        customer_email: ctx.user.email || undefined,
        client_reference_id: ctx.user.id.toString(),
        metadata: {
          user_id: ctx.user.id.toString(),
          product_id: product.id.toString(),
          order_id: orderId.toString(),
          customer_email: ctx.user.email || "",
          customer_name: ctx.user.name || "",
        },
        allow_promotion_codes: true,
      });

      // Update order with checkout session ID
      const { orders } = await import("../../drizzle/schema");
      const { eq } = await import("drizzle-orm");
      const { getDb } = await import("../db");
      const db = await getDb();
      if (db) {
        await db.update(orders).set({
          stripeCheckoutSessionId: session.id,
        }).where(eq(orders.id, orderId));
      }

      return {
        sessionId: session.id,
        url: session.url,
      };
    }),

  /**
   * Verify checkout session and get order details
   */
  verifyCheckoutSession: protectedProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      const session = await stripe.checkout.sessions.retrieve(input.sessionId);
      
      if (!session) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Session not found",
        });
      }

      const order = await getOrderByCheckoutSessionId(input.sessionId);
      
      if (!order) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Order not found",
        });
      }

      // Verify user owns this order
      if (order.userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Access denied",
        });
      }

      return {
        order,
        session: {
          id: session.id,
          paymentStatus: session.payment_status,
          customerEmail: session.customer_email,
          amountTotal: session.amount_total,
        },
      };
    }),
});
