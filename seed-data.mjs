import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import { users, lists, tasks, settings } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

async function seedData() {
  console.log("Starting seed data...");

  try {
    // Get the first user (owner)
    const allUsers = await db.select().from(users).limit(1);
    
    if (allUsers.length === 0) {
      console.log("No users found. Please sign in first to create a user.");
      return;
    }

    const user = allUsers[0];
    console.log(`Seeding data for user: ${user.email}`);

    // Create default settings if not exists
    const existingSettings = await db.select().from(settings)
      .where(eq(settings.userId, user.id))
      .limit(1);
    if (existingSettings.length === 0) {
      await db.insert(settings).values({
        userId: user.id,
        theme: 'dark',
        timerWork: 25,
        timerBreak: 5,
        notifications: true,
        sounds: true,
      });
      console.log("Created default settings");
    }

    // Create sample lists
    const sampleLists = [
      { name: "Work", color: "#8B5CF6" },
      { name: "Personal", color: "#EC4899" },
      { name: "Learning", color: "#3B82F6" },
    ];

    const createdLists = [];
    for (const list of sampleLists) {
      await db.insert(lists).values({
        userId: user.id,
        name: list.name,
        color: list.color,
        order: createdLists.length,
      });
      const inserted = await db.select().from(lists)
        .where(eq(lists.userId, user.id))
        .where(eq(lists.name, list.name))
        .limit(1);
      if (inserted.length > 0) {
        createdLists.push(inserted[0]);
      }
    }
    console.log(`Created ${createdLists.length} lists`);

    // Create sample tasks
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const sampleTasks = [
      {
        title: "Review project proposal",
        description: "Go through the Q1 project proposal and provide feedback",
        listId: createdLists[0]?.id,
        dueDate: today,
        estimatedTime: 30,
        priority: "high",
        status: "active",
      },
      {
        title: "Team standup meeting",
        description: "Daily sync with the team",
        listId: createdLists[0]?.id,
        dueDate: today,
        estimatedTime: 15,
        priority: "medium",
        status: "active",
      },
      {
        title: "Write blog post about productivity",
        description: "Draft a blog post on time management techniques",
        listId: createdLists[0]?.id,
        dueDate: tomorrow,
        estimatedTime: 60,
        priority: "medium",
        status: "active",
      },
      {
        title: "Grocery shopping",
        description: "Buy groceries for the week",
        listId: createdLists[1]?.id,
        dueDate: today,
        estimatedTime: 45,
        priority: "medium",
        status: "active",
      },
      {
        title: "Call mom",
        description: "Weekly catch-up call",
        listId: createdLists[1]?.id,
        dueDate: tomorrow,
        estimatedTime: 20,
        priority: "low",
        status: "active",
      },
      {
        title: "Learn React hooks",
        description: "Complete the advanced hooks tutorial",
        listId: createdLists[2]?.id,
        dueDate: nextWeek,
        estimatedTime: 90,
        priority: "medium",
        status: "active",
      },
      {
        title: "Read 'Atomic Habits' chapter 3",
        description: "Continue reading productivity book",
        listId: createdLists[2]?.id,
        dueDate: nextWeek,
        estimatedTime: 30,
        priority: "low",
        status: "active",
      },
      {
        title: "Completed task example",
        description: "This is what a completed task looks like",
        listId: createdLists[0]?.id,
        dueDate: new Date(today.getTime() - 86400000), // yesterday
        estimatedTime: 25,
        actualTime: 30,
        priority: "medium",
        status: "completed",
        completedAt: new Date(),
      },
    ];

    for (const task of sampleTasks) {
      await db.insert(tasks).values({
        userId: user.id,
        ...task,
      });
    }
    console.log(`Created ${sampleTasks.length} sample tasks`);

    console.log("Seed data completed successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
    throw error;
  }
}

seedData();
