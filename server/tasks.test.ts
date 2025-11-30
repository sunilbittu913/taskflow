import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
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
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("tasks router", () => {
  it("should create a task", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.create({
      title: "Test task",
      description: "This is a test task",
      priority: "medium",
    });

    expect(result).toEqual({ success: true });
  });

  it("should get today's tasks", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const tasks = await caller.tasks.getToday();
    expect(Array.isArray(tasks)).toBe(true);
  });

  it("should get upcoming tasks", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const tasks = await caller.tasks.getUpcoming();
    expect(Array.isArray(tasks)).toBe(true);
  });

  it("should get completed tasks", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const tasks = await caller.tasks.getCompleted();
    expect(Array.isArray(tasks)).toBe(true);
  });
});

describe("settings router", () => {
  it("should get user settings", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const settings = await caller.settings.get();
    expect(settings).toBeDefined();
  });

  it("should update user settings", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.settings.update({
      timerWork: 30,
      timerBreak: 10,
    });

    expect(result).toEqual({ success: true });
  });
});

describe("lists router", () => {
  it("should get all lists", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const lists = await caller.lists.getAll();
    expect(Array.isArray(lists)).toBe(true);
  });

  it("should create a list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.lists.create({
      name: "Test List",
      color: "#8B5CF6",
    });

    expect(result).toEqual({ success: true });
  });
});
