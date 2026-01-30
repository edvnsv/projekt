import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, XCircle, Loader2, Clock } from "lucide-react";
import { format } from "date-fns";

export default function ApprovalQueue() {
  const { data: posts, isLoading } = trpc.posts.list.useQuery({ status: "pending" });
  const utils = trpc.useUtils();

  const approveMutation = trpc.posts.approve.useMutation({
    onSuccess: () => {
      utils.posts.list.invalidate();
      toast.success("Post approved!");
    },
  });

  const rejectMutation = trpc.posts.reject.useMutation({
    onSuccess: () => {
      utils.posts.list.invalidate();
      toast.success("Post rejected");
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Clock className="h-8 w-8" />Approval Queue
        </h1>
        <p className="text-muted-foreground mt-2">Review and approve pending posts</p>
      </div>
      {posts && posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <CardTitle className="text-lg">Scheduled for {format(new Date(post.scheduledFor), "PPP")}</CardTitle>
                <p className="whitespace-pre-wrap">{post.content}</p>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button onClick={() => approveMutation.mutate({ id: post.id })} className="flex-1">
                    <CheckCircle className="mr-2 h-4 w-4" />Approve
                  </Button>
                  <Button variant="destructive" onClick={() => rejectMutation.mutate({ id: post.id })} className="flex-1">
                    <XCircle className="mr-2 h-4 w-4" />Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-12 text-center"><p className="text-muted-foreground">No posts pending approval</p></CardContent></Card>
      )}
    </div>
  );
}
