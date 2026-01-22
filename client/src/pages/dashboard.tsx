import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Target,
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Deal, Contact, Company, Activity } from "@shared/schema";

interface DashboardStats {
  totalDeals: number;
  totalValue: number;
  wonDeals: number;
  wonValue: number;
  openDeals: number;
  openValue: number;
  totalContacts: number;
  totalCompanies: number;
  recentActivities: Activity[];
  pipelineByStage: { stage: string; count: number; value: number }[];
}

const stageLabels: Record<string, string> = {
  lead: "Lead",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Won",
  closed_lost: "Lost",
};

const stageColors: Record<string, string> = {
  lead: "bg-slate-500",
  qualified: "bg-blue-500",
  proposal: "bg-yellow-500",
  negotiation: "bg-orange-500",
  closed_won: "bg-green-500",
  closed_lost: "bg-red-500",
};

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-32 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const displayStats = stats || {
    totalDeals: 0,
    totalValue: 0,
    wonDeals: 0,
    wonValue: 0,
    openDeals: 0,
    openValue: 0,
    totalContacts: 0,
    totalCompanies: 0,
    recentActivities: [],
    pipelineByStage: [],
  };

  const winRate = displayStats.totalDeals > 0
    ? Math.round((displayStats.wonDeals / displayStats.totalDeals) * 100)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your sales pipeline and activities
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Pipeline</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-value">
              {formatCurrency(displayStats.openValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {displayStats.openDeals} open deals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Closed Won</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-won-value">
              {formatCurrency(displayStats.wonValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {displayStats.wonDeals} deals won
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-win-rate">{winRate}%</div>
            <p className="text-xs text-muted-foreground">
              {displayStats.totalDeals} total deals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-contacts-count">
              {displayStats.totalContacts}
            </div>
            <p className="text-xs text-muted-foreground">
              {displayStats.totalCompanies} companies
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline and Activities */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pipeline by Stage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Pipeline by Stage
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayStats.pipelineByStage.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No deals in pipeline yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Create your first deal to get started
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayStats.pipelineByStage.map((stage) => (
                  <div key={stage.stage} className="flex items-center gap-4">
                    <div className="w-24 text-sm font-medium">
                      {stageLabels[stage.stage] || stage.stage}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full ${stageColors[stage.stage] || "bg-gray-500"} rounded-full`}
                            style={{
                              width: `${Math.min(100, (stage.value / (displayStats.totalValue || 1)) * 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-16 text-right">
                          {formatCurrency(stage.value)}
                        </span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="w-8 justify-center">
                      {stage.count}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayStats.recentActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No activities logged yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Log your first call, email, or meeting
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayStats.recentActivities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      activity.type === "call" ? "bg-blue-500/10 text-blue-500" :
                      activity.type === "email" ? "bg-green-500/10 text-green-500" :
                      activity.type === "meeting" ? "bg-purple-500/10 text-purple-500" :
                      "bg-gray-500/10 text-gray-500"
                    }`}>
                      {activity.type === "call" && <span className="text-xs">C</span>}
                      {activity.type === "email" && <span className="text-xs">E</span>}
                      {activity.type === "meeting" && <span className="text-xs">M</span>}
                      {activity.type === "note" && <span className="text-xs">N</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.subject}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {activity.description || "No description"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.createdAt
                          ? new Date(activity.createdAt).toLocaleDateString()
                          : "Unknown date"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
