import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Target, Users, BarChart3, Zap, Shield, Globe } from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Pipeline Management",
    description: "Track deals through customizable stages from lead to close.",
  },
  {
    icon: Users,
    title: "Contact Management",
    description: "Store and organize all your contacts and company relationships.",
  },
  {
    icon: BarChart3,
    title: "Sales Analytics",
    description: "Get insights into pipeline value, win rates, and forecasting.",
  },
  {
    icon: Zap,
    title: "Activity Logging",
    description: "Log calls, emails, and meetings automatically.",
  },
  {
    icon: Shield,
    title: "Team Permissions",
    description: "Sales reps see their own data, managers see the team.",
  },
  {
    icon: Globe,
    title: "Data Import/Export",
    description: "Import existing data and export reports with ease.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Target className="h-5 w-5" />
              </div>
              <span className="text-lg font-semibold" data-testid="text-logo">SalesPipe</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild data-testid="button-features">
                <a href="#features">Features</a>
              </Button>
              <Button asChild data-testid="button-login">
                <a href="/api/login">Sign In</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 sm:pt-40 sm:pb-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl" data-testid="text-hero-title">
              Manage Your Sales Pipeline{" "}
              <span className="text-primary">with Confidence</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl" data-testid="text-hero-subtitle">
              SalesPipe CRM helps sales teams track leads, manage contacts, and close
              deals faster. Get complete visibility into your pipeline and drive revenue growth.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" asChild data-testid="button-get-started">
                <a href="/api/login">Get Started Free</a>
              </Button>
              <Button variant="outline" size="lg" asChild data-testid="button-learn-more">
                <a href="#features">Learn More</a>
              </Button>
            </div>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Free forever plan</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span>No credit card required</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-features-title">
              Everything You Need to Close More Deals
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful features designed for modern sales teams.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 bg-card shadow-sm hover-elevate transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold" data-testid={`text-feature-title-${index}`}>
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Supercharge Your Sales?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join thousands of sales teams already using SalesPipe to close more deals.
            </p>
            <div className="mt-10">
              <Button size="lg" asChild data-testid="button-cta-signup">
                <a href="/api/login">Start Free Today</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Target className="h-4 w-4" />
              </div>
              <span className="text-sm font-semibold">SalesPipe</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} SalesPipe. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
