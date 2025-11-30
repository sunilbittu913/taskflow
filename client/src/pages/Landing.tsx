import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Timer, CheckSquare, Calendar, Zap, Brain, Bell, BarChart3 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

export default function Landing() {
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      setLocation("/app");
    }
  }, [isAuthenticated, loading, setLocation]);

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

  const features = [
    {
      icon: <Timer className="w-6 h-6" />,
      title: "Pomodoro Timers",
      description: "Stay focused with customizable work and break intervals"
    },
    {
      icon: <CheckSquare className="w-6 h-6" />,
      title: "Satisfying Checklists",
      description: "Beautiful animations and particle effects on completion"
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Schedule Tasks",
      description: "Plan your day with due dates and recurring patterns"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Time Estimation",
      description: "Track estimated vs actual time for better planning"
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: "AI Assistant",
      description: "Blitzy helps you prioritize and organize tasks"
    },
    {
      icon: <Bell className="w-6 h-6" />,
      title: "Smart Alerts",
      description: "Never miss a deadline with timely notifications"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Session Tracking",
      description: "Analyze your productivity with detailed reports"
    },
    {
      icon: <Check className="w-6 h-6" />,
      title: "Notes & Personalization",
      description: "Add context and customize your workflow"
    }
  ];

  const pricingPlans = [
    {
      name: "Free Trial",
      price: "₹0",
      period: "7 days",
      features: ["All features included", "No credit card required", "Cancel anytime"]
    },
    {
      name: "Monthly",
      price: "₹399",
      period: "per month",
      features: ["Unlimited tasks", "AI assistant", "Advanced analytics", "Priority support"],
      popular: true
    },
    {
      name: "Lifetime",
      price: "₹5,432",
      period: "one-time",
      features: ["All features forever", "Free updates", "Premium support", "Best value"]
    }
  ];

  const faqs = [
    {
      question: "What is TaskFlow?",
      answer: "TaskFlow is a productivity app that combines task management with Pomodoro timers and AI assistance to help you get more done."
    },
    {
      question: "How does the AI assistant work?",
      answer: "Blitzy uses natural language processing to help you create tasks, prioritize work, and get insights based on your productivity patterns."
    },
    {
      question: "Can I use TaskFlow offline?",
      answer: "TaskFlow requires an internet connection for syncing and AI features, but basic task management works offline."
    },
    {
      question: "What platforms are supported?",
      answer: "TaskFlow is a web application that works on all modern browsers, desktop and mobile devices."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-purple-pink" />
            <span className="text-xl font-bold">TaskFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
            <Button className="gradient-purple-pink" asChild>
              <a href={getLoginUrl()}>Get Started</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            A simple to-do list & timer app that gives you superpowers
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            TaskFlow combines beautiful task management with Pomodoro timers and AI assistance to help you focus, get momentum, and win the day.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gradient-purple-pink text-lg px-8" asChild>
              <a href={getLoginUrl()}>Start Free Trial</a>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8">
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container py-20 bg-card/50">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {[
            { step: "1", title: "Plan your day", desc: "Create tasks with time estimates" },
            { step: "2", title: "Focus mode", desc: "Start Pomodoro timer and work" },
            { step: "3", title: "Get momentum", desc: "Complete tasks with satisfaction" },
            { step: "4", title: "Win the day", desc: "Review progress and celebrate" }
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-16 h-16 rounded-full gradient-blue-purple flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Powerful Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {features.map((feature, idx) => (
            <Card key={idx} className="p-6 hover-lift">
              <div className="w-12 h-12 rounded-lg gradient-purple-pink flex items-center justify-center mb-4 text-white">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="container py-20 bg-card/50">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Simple Pricing</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {pricingPlans.map((plan, idx) => (
            <Card key={idx} className={`p-8 ${plan.popular ? 'ring-2 ring-primary' : ''}`}>
              {plan.popular && (
                <div className="text-xs font-semibold gradient-purple-pink text-white px-3 py-1 rounded-full w-fit mb-4">
                  MOST POPULAR
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-2">{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button className={`w-full ${plan.popular ? 'gradient-purple-pink' : ''}`} asChild>
                <a href={getLoginUrl()}>Get Started</a>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-6">
          {faqs.map((faq, idx) => (
            <Card key={idx} className="p-6">
              <h3 className="text-lg font-semibold mb-2">{faq.question}</h3>
              <p className="text-muted-foreground">{faq.answer}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to boost your productivity?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of users who are getting more done with TaskFlow.
          </p>
          <Button size="lg" className="gradient-purple-pink text-lg px-8" asChild>
            <a href={getLoginUrl()}>Start Your Free Trial</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2025 TaskFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
