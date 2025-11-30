import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import * as db from "./db";

export const aiRouter = router({
  chat: protectedProcedure
    .input(z.object({
      message: z.string(),
      conversationHistory: z.array(z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      
      // Get user's recent tasks for context
      const recentTasks = await db.getUserTasks(userId);
      const todayTasks = await db.getTodayTasks(userId);
      
      const systemPrompt = `You are Blitzy, an AI assistant for TaskFlow, a productivity app. 
You help users manage their tasks, prioritize work, and stay productive.

Current user context:
- Total active tasks: ${recentTasks.filter(t => t.status === 'active').length}
- Today's tasks: ${todayTasks.length}
- Recent tasks: ${recentTasks.slice(0, 5).map(t => `"${t.title}" (${t.priority} priority)`).join(', ')}

You can help users:
1. Create tasks from natural language
2. Prioritize tasks based on deadlines and importance
3. Suggest time estimates for tasks
4. Provide productivity insights
5. Find and search tasks
6. Schedule tasks optimally

Be friendly, concise, and actionable. When creating tasks, extract title, priority, and estimated time.`;

      const messages = [
        { role: "system" as const, content: systemPrompt },
        ...(input.conversationHistory || []),
        { role: "user" as const, content: input.message },
      ];

      const response = await invokeLLM({ messages });
      
      const assistantMessage = response.choices[0]?.message?.content || "I'm sorry, I couldn't process that request.";

      // Check if the user wants to create a task
      const createTaskPattern = /create|add|new task/i;
      if (createTaskPattern.test(input.message)) {
        // Extract task details from the message
        const taskTitle = input.message.replace(/create|add|new task/gi, '').trim();
        if (taskTitle) {
          await db.createTask({
            userId,
            title: taskTitle,
            priority: 'medium',
            status: 'active',
          });
        }
      }

      return {
        message: assistantMessage,
        suggestions: [
          "What should I focus on today?",
          "Help me prioritize my tasks",
          "Create a task for reviewing project docs",
        ],
      };
    }),

  getSuggestions: protectedProcedure
    .query(async ({ ctx }) => {
      const userId = ctx.user.id;
      const todayTasks = await db.getTodayTasks(userId);
      const upcomingTasks = await db.getUpcomingTasks(userId);

      const suggestions = [];

      if (todayTasks.length === 0) {
        suggestions.push("You have no tasks for today. Would you like to plan your day?");
      } else if (todayTasks.length > 10) {
        suggestions.push("You have many tasks today. Let me help you prioritize.");
      }

      if (upcomingTasks.length > 0) {
        const urgentTasks = upcomingTasks.filter(t => t.priority === 'urgent' || t.priority === 'high');
        if (urgentTasks.length > 0) {
          suggestions.push(`You have ${urgentTasks.length} high-priority tasks coming up.`);
        }
      }

      const tasksWithoutEstimates = todayTasks.filter(t => !t.estimatedTime);
      if (tasksWithoutEstimates.length > 0) {
        suggestions.push(`${tasksWithoutEstimates.length} tasks don't have time estimates. Want me to suggest some?`);
      }

      return suggestions.length > 0 ? suggestions : [
        "Great job staying on top of your tasks!",
        "Ready to start a focus session?",
      ];
    }),
});
