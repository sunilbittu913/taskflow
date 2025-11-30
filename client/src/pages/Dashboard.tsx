import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Plus, Timer, CheckSquare, Calendar, ListTodo, BarChart3, 
  Settings, LogOut, Search, Play, Pause, RotateCcw 
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { AIChat } from "@/components/AIChat";

export default function Dashboard() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeView, setActiveView] = useState<"today" | "upcoming" | "lists" | "completed" | "analytics">("today");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [searchQuery, setSearchQuery] = useState("");

  const utils = trpc.useUtils();
  const { data: todayTasks = [], isLoading: loadingToday } = trpc.tasks.getToday.useQuery();
  const { data: upcomingTasks = [], isLoading: loadingUpcoming } = trpc.tasks.getUpcoming.useQuery();
  const { data: completedTasks = [], isLoading: loadingCompleted } = trpc.tasks.getCompleted.useQuery();
  const { data: settings } = trpc.settings.get.useQuery();

  const createTaskMutation = trpc.tasks.create.useMutation({
    onSuccess: () => {
      utils.tasks.getToday.invalidate();
      utils.tasks.getUpcoming.invalidate();
      setNewTaskTitle("");
      toast.success("Task created!");
    },
  });

  const completeTaskMutation = trpc.tasks.complete.useMutation({
    onSuccess: () => {
      utils.tasks.getToday.invalidate();
      utils.tasks.getUpcoming.invalidate();
      utils.tasks.getCompleted.invalidate();
      toast.success("Task completed! 🎉");
    },
  });

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    
    createTaskMutation.mutate({
      title: newTaskTitle,
      dueDate: new Date(),
      priority: "medium",
    });
  };

  const handleCompleteTask = (taskId: number) => {
    completeTaskMutation.mutate({ id: taskId });
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, loading, setLocation]);

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full gradient-purple-pink animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((s) => s - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerActive(false);
      toast.success("Pomodoro session complete! Take a break.");
      if (settings?.sounds) {
        // Play sound notification
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, settings]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setTimerActive(false);
    setTimerSeconds((settings?.timerWork || 25) * 60);
  };

  const currentTasks = activeView === "today" ? todayTasks : 
                       activeView === "upcoming" ? upcomingTasks :
                       activeView === "completed" ? completedTasks : [];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg gradient-purple-pink" />
          <span className="text-xl font-bold">TaskFlow</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Button
            variant={activeView === "today" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveView("today")}
          >
            <CheckSquare className="w-4 h-4 mr-2" />
            Today
          </Button>
          <Button
            variant={activeView === "upcoming" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveView("upcoming")}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Upcoming
          </Button>
          <Button
            variant={activeView === "lists" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveView("lists")}
          >
            <ListTodo className="w-4 h-4 mr-2" />
            Lists
          </Button>
          <Button
            variant={activeView === "completed" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveView("completed")}
          >
            <CheckSquare className="w-4 h-4 mr-2" />
            Completed
          </Button>
          <Button
            variant={activeView === "analytics" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveView("analytics")}
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Reports
          </Button>
        </nav>

        <div className="border-t border-border pt-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          {user?.email}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              {activeView === "today" && "Today"}
              {activeView === "upcoming" && "Upcoming"}
              {activeView === "lists" && "Lists"}
              {activeView === "completed" && "Completed"}
              {activeView === "analytics" && "Reports"}
            </h1>
            <p className="text-muted-foreground">
              {activeView === "today" && `${todayTasks.length} tasks for today`}
              {activeView === "upcoming" && `${upcomingTasks.length} upcoming tasks`}
              {activeView === "completed" && `${completedTasks.length} completed tasks`}
            </p>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Add Task */}
          {activeView !== "completed" && activeView !== "analytics" && (
            <div className="mb-6">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a new task..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateTask()}
                />
                <Button onClick={handleCreateTask} className="gradient-purple-pink">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-3">
            {currentTasks.map((task) => (
              <Card key={task.id} className="p-4 hover-lift">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={task.status === "completed"}
                    onCheckedChange={() => task.status !== "completed" && handleCompleteTask(task.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <h3 className={`font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      {task.estimatedTime && (
                        <span className="flex items-center gap-1">
                          <Timer className="w-3 h-3" />
                          {task.estimatedTime}m
                        </span>
                      )}
                      {task.priority && (
                        <span className={`px-2 py-0.5 rounded ${
                          task.priority === "urgent" ? "bg-red-500/20 text-red-500" :
                          task.priority === "high" ? "bg-orange-500/20 text-orange-500" :
                          task.priority === "medium" ? "bg-blue-500/20 text-blue-500" :
                          "bg-gray-500/20 text-gray-500"
                        }`}>
                          {task.priority}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {currentTasks.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <CheckSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No tasks yet. Add one to get started!</p>
            </div>
          )}
        </div>
      </main>

      {/* Right Sidebar - Timer */}
      <aside className="w-80 border-l border-border p-6">
        <Card className="p-6 mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Timer className="w-4 h-4" />
            Pomodoro Timer
          </h3>
          
          <div className="text-center mb-6">
            <div className="w-48 h-48 mx-auto rounded-full border-8 border-primary/20 flex items-center justify-center mb-4 relative">
              <div 
                className="absolute inset-0 rounded-full border-8 border-primary"
                style={{
                  clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin(2 * Math.PI * (1 - timerSeconds / ((settings?.timerWork || 25) * 60)))}% ${50 - 50 * Math.cos(2 * Math.PI * (1 - timerSeconds / ((settings?.timerWork || 25) * 60)))}%, 50% 50%)`
                }}
              />
              <span className="text-4xl font-bold">{formatTime(timerSeconds)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              variant={timerActive ? "secondary" : "default"}
              onClick={() => setTimerActive(!timerActive)}
            >
              {timerActive ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetTimer}>
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        <Card className="p-6 mb-6">
          <h3 className="font-semibold mb-4">Today's Progress</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Tasks Completed</span>
                <span className="font-semibold">{completedTasks.filter(t => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  return t.completedAt && new Date(t.completedAt) >= today;
                }).length}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Focus Sessions</span>
                <span className="font-semibold">0</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="h-96">
          <AIChat />
        </div>
      </aside>
    </div>
  );
}
