import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Target,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { Deal, Activity } from "@shared/schema";

interface ReportStats {
  totalDeals: number;
  totalValue: number;
  wonDeals: number;
  wonValue: number;
  lostDeals: number;
  lostValue: number;
  averageDealSize: number;
  winRate: number;
  pipelineByStage: { stage: string; count: number; value: number }[];
  monthlyPerformance: { month: string; won: number; lost: number; value: number }[];
  activityBreakdown: { type: string; count: number }[];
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

export default function Reports() {
  const { data: stats, isLoading } = useQuery<ReportStats>({
    queryKey: ["/api/reports/stats"],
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
        <Skeleton className="h-8 w-32" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2 gap-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const displayStats: ReportStats = stats || {
    totalDeals: 0,
    totalValue: 0,
    wonDeals: 0,
    wonValue: 0,
    lostDeals: 0,
    lostValue: 0,
    averageDealSize: 0,
    winRate: 0,
    pipelineByStage: [],
    monthlyPerformance: [],
    activityBreakdown: [],
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Reports</h1>
        <p className="text-muted-foreground">
          Sales performance analytics and insights
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-revenue">
              {formatCurrency(displayStats.wonValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {displayStats.wonDeals} won deals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-win-rate">
              {displayStats.winRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {displayStats.wonDeals} won / {displayStats.totalDeals} total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Avg Deal Size</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-deal">
              {formatCurrency(displayStats.averageDealSize)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all closed deals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pipeline-value">
              {formatCurrency(displayStats.totalValue - displayStats.wonValue - displayStats.lostValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              In active pipeline
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Breakdowns */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pipeline Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Pipeline Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayStats.pipelineByStage.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Target className="h-8 w-8 mb-2" />
                <p>No deals in pipeline yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayStats.pipelineByStage.map((stage) => {
                  const maxValue = Math.max(
                    ...displayStats.pipelineByStage.map((s) => s.value)
                  );
                  const percentage = maxValue > 0 ? (stage.value / maxValue) * 100 : 0;
                  
                  return (
                    <div key={stage.stage} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${stageColors[stage.stage] || "bg-gray-500"}`} />
                          <span className="font-medium">
                            {stageLabels[stage.stage] || stage.stage}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {stage.count}
                          </Badge>
                        </div>
                        <span className="font-medium">{formatCurrency(stage.value)}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${stageColors[stage.stage] || "bg-gray-500"} rounded-full transition-all`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Win/Loss Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Win/Loss Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Won</p>
                    <p className="text-2xl font-bold">{displayStats.wonDeals}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Value</p>
                  <p className="text-xl font-semibold text-green-600">
                    {formatCurrency(displayStats.wonValue)}
                  </p>
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
                      <XCircle className="h-6 w-6 text-red-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Lost</p>
                      <p className="text-2xl font-bold">{displayStats.lostDeals}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Value</p>
                    <p className="text-xl font-semibold text-red-600">
                      {formatCurrency(displayStats.lostValue)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Activity Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayStats.activityBreakdown.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Calendar className="h-8 w-8 mb-2" />
                <p>No activities logged yet</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {displayStats.activityBreakdown.map((activity) => {
                  const colors: Record<string, { bg: string; text: string }> = {
                    call: { bg: "bg-blue-500/10", text: "text-blue-500" },
                    email: { bg: "bg-green-500/10", text: "text-green-500" },
                    meeting: { bg: "bg-purple-500/10", text: "text-purple-500" },
                    note: { bg: "bg-gray-500/10", text: "text-gray-500" },
                  };
                  const color = colors[activity.type] || colors.note;
                  
                  return (
                    <div
                      key={activity.type}
                      className={`flex items-center gap-4 p-4 rounded-lg ${color.bg}`}
                    >
                      <div className="flex-1">
                        <p className={`text-3xl font-bold ${color.text}`}>
                          {activity.count}
                        </p>
                        <p className="text-sm font-medium capitalize text-muted-foreground">
                          {activity.type}s
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
