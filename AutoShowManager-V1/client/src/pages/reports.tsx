import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface ReportStats {
  monthlySales: number;
  monthlyRevenue: string;
  monthlyExpenses: string;
  monthlyProfit: string;
  totalProfit: string;
  bestSellingMake: string;
  totalSales: number;
  averageSalePrice: string;
}

export default function Reports() {
  const { data: stats, isLoading } = useQuery<ReportStats>({
    queryKey: ["/api/reports/summary"],
  });

  const reportCards = [
    {
      title: "Monthly Sales",
      value: stats?.monthlySales || 0,
      icon: BarChart3,
      description: "Sales this month",
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Monthly Revenue",
      value: `$${stats?.monthlyRevenue || "0.00"}`,
      icon: TrendingUp,
      description: "Total revenue this month",
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Monthly Expenses",
      value: `$${stats?.monthlyExpenses || "0.00"}`,
      icon: TrendingDown,
      description: "Total expenses this month",
      color: "text-red-600 dark:text-red-400",
    },
    {
      title: "Monthly Profit",
      value: `$${stats?.monthlyProfit || "0.00"}`,
      icon: DollarSign,
      description: "Net profit this month",
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Total Profit",
      value: `$${stats?.totalProfit || "0.00"}`,
      icon: DollarSign,
      description: "All-time profit",
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Average Sale Price",
      value: `$${stats?.averageSalePrice || "0.00"}`,
      icon: TrendingUp,
      description: "Average across all sales",
      color: "text-cyan-600 dark:text-cyan-400",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View sales, profit insights, and performance metrics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-9 rounded-md" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          reportCards.map((stat, index) => (
            <Card key={index} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {stats && stats.bestSellingMake && (
        <Card>
          <CardHeader>
            <CardTitle>Best Selling Make</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{stats.bestSellingMake}</p>
            <p className="text-sm text-muted-foreground mt-1">Most popular vehicle make</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Sales (All Time)</p>
                <p className="text-2xl font-bold">{stats?.totalSales || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold text-primary">{stats?.monthlySales || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Net Profit</p>
                <p className="text-2xl font-bold text-green-600">
                  ${stats?.monthlyProfit || "0.00"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Profit</p>
                <p className="text-2xl font-bold text-emerald-600">
                  ${stats?.totalProfit || "0.00"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
