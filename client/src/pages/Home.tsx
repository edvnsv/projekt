import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Sparkles, 
  Calendar, 
  CheckCircle, 
  TrendingUp, 
  Settings,
  Facebook,
  Instagram,
  Lightbulb
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const { data: brandSettings } = trpc.brandSettings.get.useQuery();
  const { data: metaAccounts } = trpc.metaAccounts.list.useQuery();
  const { data: pendingPosts } = trpc.posts.list.useQuery({ status: "pending" });
  const { data: analytics } = trpc.analytics.summary.useQuery({ days: 30 });

  const connectedAccounts = metaAccounts?.filter(acc => acc.isActive).length || 0;
  const pendingCount = pendingPosts?.length || 0;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, {user?.name || "User"}! 👋
        </h1>
        <p className="text-muted-foreground text-lg">
          Your AI-powered social media marketing assistant
        </p>
      </div>

      {/* Setup Progress */}
      {(!brandSettings || connectedAccounts === 0) && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Complete Your Setup
            </CardTitle>
            <CardDescription>
              Get started by configuring your brand and connecting your social media accounts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!brandSettings && (
              <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Settings className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Configure Brand Settings</p>
                    <p className="text-sm text-muted-foreground">Set your niche, tone, and preferences</p>
                  </div>
                </div>
                <Link href="/brand-settings">
                  <Button>Setup Now</Button>
                </Link>
              </div>
            )}
            {connectedAccounts === 0 && (
              <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Facebook className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Connect Social Media Accounts</p>
                    <p className="text-sm text-muted-foreground">Link your Facebook and Instagram accounts</p>
                  </div>
                </div>
                <Link href="/meta-accounts">
                  <Button>Connect</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Accounts</CardTitle>
            <div className="flex gap-1">
              <Facebook className="h-4 w-4 text-muted-foreground" />
              <Instagram className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{connectedAccounts}</div>
            <p className="text-xs text-muted-foreground">
              Active social media accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">
              Posts waiting for review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalPosts || 0}</div>
            <p className="text-xs text-muted-foreground">
              Published in last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.avgEngagementRate ? `${(analytics.avgEngagementRate / 100).toFixed(1)}%` : "0%"}
            </div>
            <p className="text-xs text-muted-foreground">
              Engagement rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link href="/ai-generator">
            <Card className="hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Generate Content
                </CardTitle>
                <CardDescription>
                  Create engaging posts with AI assistance
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/content-ideas">
            <Card className="hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-accent" />
                  Content Ideas
                </CardTitle>
                <CardDescription>
                  Discover trending topics for your niche
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/schedule">
            <Card className="hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-chart-2" />
                  Schedule Manager
                </CardTitle>
                <CardDescription>
                  View and manage your content calendar
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>

      {/* Recent Activity or Tips */}
      {brandSettings && connectedAccounts > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Getting the Most Out of AI Marketing Agent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">1</span>
              </div>
              <div>
                <p className="font-medium">Review your approval queue regularly</p>
                <p className="text-sm text-muted-foreground">
                  Check pending posts and approve or edit them before they're scheduled
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">2</span>
              </div>
              <div>
                <p className="font-medium">Let the AI learn from your performance</p>
                <p className="text-sm text-muted-foreground">
                  The system analyzes your best-performing posts to improve future content
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-semibold">3</span>
              </div>
              <div>
                <p className="font-medium">Update your brand settings as you evolve</p>
                <p className="text-sm text-muted-foreground">
                  Keep your tone, themes, and preferences current for the best results
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
