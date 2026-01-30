import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function ScheduleManager() {
  const { data: posts, isLoading } = trpc.posts.list.useQuery({ status: "scheduled" });

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Calendar className="h-8 w-8" />Schedule Manager
        </h1>
        <p className="text-muted-foreground mt-2">View and manage scheduled posts</p>
      </div>
      {posts && posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle className="text-lg">{format(new Date(post.scheduledFor), "PPP 'at' p")}</CardTitle>
                  <Badge>{post.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-12 text-center"><p className="text-muted-foreground">No scheduled posts</p></CardContent></Card>
      )}
    </div>
  );
}
