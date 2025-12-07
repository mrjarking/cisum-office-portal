import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { stripeRouter } from "./_core/stripeRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createActivity, deleteActivity, getActivities, getActivityById, updateActivity, getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getOrdersByUserId, getAllQuickLinks, createQuickLink, updateQuickLink, deleteQuickLink, getAllSocialMedia, createSocialMedia, updateSocialMedia, deleteSocialMedia, getAllAppDownloads, createAppDownload, updateAppDownload, deleteAppDownload } from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return await getAllProducts();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getProductById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.number().int().positive(),
        currency: z.string().default("usd"),
        imageUrl: z.string().optional(),
        stripeProductId: z.string().optional(),
        stripePriceId: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can create products" });
        }
        const id = await createProduct(input);
        return { id };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        price: z.number().int().positive().optional(),
        imageUrl: z.string().optional(),
        active: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can update products" });
        }
        const { id, ...data } = input;
        await updateProduct(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can delete products" });
        }
        await deleteProduct(input.id);
        return { success: true };
      }),
  }),

  orders: router({
    myOrders: protectedProcedure.query(async ({ ctx }) => {
      return await getOrdersByUserId(ctx.user.id);
    }),
  }),

  stripe: stripeRouter,

  quickLinks: router({
    list: publicProcedure.query(async () => {
      return await getAllQuickLinks();
    }),
    create: adminProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string().optional(),
          url: z.string(),
          icon: z.string().optional(),
          sortOrder: z.number().default(0),
        })
      )
      .mutation(async ({ input }) => {
        const id = await createQuickLink(input);
        return { id };
      }),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          url: z.string().optional(),
          icon: z.string().optional(),
          sortOrder: z.number().optional(),
          active: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateQuickLink(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteQuickLink(input.id);
        return { success: true };
      }),
  }),

  activities: router({
    list: publicProcedure
      .input(z.object({ year: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await getActivities(input?.year);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getActivityById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        eventDate: z.date(),
        year: z.number(),
        location: z.string().optional(),
        coverImageUrl: z.string().optional(),
        coverImageKey: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can create activities" });
        }
        const id = await createActivity(input);
        return { id };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().min(1).optional(),
        eventDate: z.date().optional(),
        year: z.number().optional(),
        location: z.string().optional(),
        coverImageUrl: z.string().optional(),
        coverImageKey: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can update activities" });
        }
        const { id, ...data } = input;
        await updateActivity(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can delete activities" });
        }
        await deleteActivity(input.id);
        return { success: true };
      }),
    
    uploadImage: protectedProcedure
      .input(z.object({
        base64Data: z.string(),
        mimeType: z.string(),
        filename: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can upload images" });
        }
        
        const buffer = Buffer.from(input.base64Data, "base64");
        const fileKey = `activities/${nanoid()}-${input.filename}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        return { url, fileKey };
      }),
  }),

  socialMedia: router({
    list: publicProcedure.query(async () => {
      return await getAllSocialMedia();
    }),

    create: adminProcedure
      .input(z.object({
        platform: z.string().min(1),
        url: z.string().url(),
        icon: z.string().optional(),
        sortOrder: z.number().int().default(0),
      }))
      .mutation(async ({ input }) => {
        return await createSocialMedia(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        platform: z.string().min(1).optional(),
        url: z.string().url().optional(),
        icon: z.string().optional(),
        sortOrder: z.number().int().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateSocialMedia(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteSocialMedia(input.id);
        return { success: true };
      }),
  }),

  appDownloads: router({
    list: publicProcedure.query(async () => {
      return await getAllAppDownloads();
    }),

    create: adminProcedure
      .input(z.object({
        platform: z.string().min(1),
        url: z.string().url(),
        sortOrder: z.number().int().default(0),
      }))
      .mutation(async ({ input }) => {
        return await createAppDownload(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        platform: z.string().min(1).optional(),
        url: z.string().url().optional(),
        sortOrder: z.number().int().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateAppDownload(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteAppDownload(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
