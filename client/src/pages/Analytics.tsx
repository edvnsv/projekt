import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, ThumbsUp, MessageCircle, Share2, Eye, Loader2 } from "lucide-react";

export default function Analytics() {
  const { data: analytics, isLoading } = trpc.analytics.summary.useQuery({ days: 30 });

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <TrendingUp className="h-8 w-8" />Analytics
        </h1>
        <p className="text-muted-foreground mt-2">Performance insights for the last 30 days</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
            <ThumbsUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{analytics?.totalLikes || 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Comments</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{analytics?.totalComments || 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Shares</CardTitle>
            <Share2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{analytics?.totalShares || 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{analytics?.totalReach || 0}</div></CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Engagement Rate</CardTitle>
          <CardDescription>Average engagement across all posts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold">
            {analytics?.avgEngagementRate ? `${(analytics.avgEngagementRate / 100).toFixed(2)}%` : "0%"}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
