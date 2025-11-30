import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { aiRouter } from "./aiRouter";

export const appRouter = router({
  system: systemRouter,
  ai: aiRouter,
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

  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let userSettings = await db.getUserSettings(ctx.user.id);
      
      // Create default settings if not exists
      if (!userSettings) {
        await db.createUserSettings({
          userId: ctx.user.id,
          theme: 'dark',
          timerWork: 25,
          timerBreak: 5,
          notifications: true,
          sounds: true,
        });
        userSettings = await db.getUserSettings(ctx.user.id);
      }
      
      return userSettings;
    }),
    
    update: protectedProcedure
      .input(z.object({
        theme: z.enum(['light', 'dark']).optional(),
        timerWork: z.number().min(1).max(120).optional(),
        timerBreak: z.number().min(1).max(60).optional(),
        notifications: z.boolean().optional(),
        sounds: z.boolean().optional(),
        fontPreference: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserSettings(ctx.user.id, input);
        return { success: true };
      }),
  }),

  lists: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserLists(ctx.user.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        color: z.string().optional(),
        order: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createList({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        color: z.string().optional(),
        order: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateList(id, ctx.user.id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteList(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  tasks: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserTasks(ctx.user.id);
    }),
    
    getToday: protectedProcedure.query(async ({ ctx }) => {
      return db.getTodayTasks(ctx.user.id);
    }),
    
    getUpcoming: protectedProcedure.query(async ({ ctx }) => {
      return db.getUpcomingTasks(ctx.user.id);
    }),
    
    getCompleted: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserTasks(ctx.user.id, 'completed');
    }),
    
    getByList: protectedProcedure
      .input(z.object({ listId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getTasksByList(ctx.user.id, input.listId);
      }),
    
    search: protectedProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ ctx, input }) => {
        return db.searchTasks(ctx.user.id, input.query);
      }),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(500),
        description: z.string().optional(),
        notes: z.string().optional(),
        dueDate: z.date().optional(),
        estimatedTime: z.number().optional(),
        priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        listId: z.number().optional(),
        tags: z.string().optional(),
        recurringPattern: z.string().optional(),
        order: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createTask({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(500).optional(),
        description: z.string().optional(),
        notes: z.string().optional(),
        dueDate: z.date().optional(),
        estimatedTime: z.number().optional(),
        actualTime: z.number().optional(),
        priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        listId: z.number().optional(),
        tags: z.string().optional(),
        recurringPattern: z.string().optional(),
        order: z.number().optional(),
        status: z.enum(['active', 'completed', 'archived']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateTask(id, ctx.user.id, data);
        return { success: true };
      }),
    
    complete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.completeTask(input.id, ctx.user.id);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteTask(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  subtasks: router({
    getByTask: protectedProcedure
      .input(z.object({ taskId: z.number() }))
      .query(async ({ input }) => {
        return db.getTaskSubtasks(input.taskId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        taskId: z.number(),
        title: z.string().min(1).max(500),
        order: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createSubtask(input);
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(500).optional(),
        completed: z.boolean().optional(),
        order: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSubtask(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteSubtask(input.id);
        return { success: true };
      }),
  }),

  timeSessions: router({
    getRecent: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return db.getUserTimeSessions(ctx.user.id, input.limit);
      }),
    
    getByTask: protectedProcedure
      .input(z.object({ taskId: z.number() }))
      .query(async ({ input }) => {
        return db.getTaskTimeSessions(input.taskId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        taskId: z.number().optional(),
        startTime: z.date(),
        endTime: z.date().optional(),
        duration: z.number().optional(),
        sessionType: z.enum(['pomodoro', 'break', 'manual']).optional(),
        completed: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createTimeSession({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        endTime: z.date().optional(),
        duration: z.number().optional(),
        completed: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTimeSession(id, data);
        return { success: true };
      }),
  }),

  analytics: router({
    getData: protectedProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ ctx, input }) => {
        return db.getAnalyticsData(ctx.user.id, input.startDate, input.endDate);
      }),
  }),
});

export type AppRouter = typeof appRouter;
