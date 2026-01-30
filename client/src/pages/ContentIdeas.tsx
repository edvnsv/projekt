import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Lightbulb, Loader2, RefreshCw, Sparkles } from "lucide-react";

export default function ContentIdeas() {
  const { data: brandSettings } = trpc.brandSettings.get.useQuery();
  const { data: ideas, isLoading } = trpc.contentIdeas.list.useQuery(
    { niche: brandSettings?.niche },
    { enabled: !!brandSettings }
  );
  const utils = trpc.useUtils();

  const generateMutation = trpc.contentIdeas.generate.useMutation({
    onSuccess: () => {
      utils.contentIdeas.list.invalidate();
      toast.success("New content ideas generated!");
    },
    onError: (error) => {
      toast.error(`Failed to generate ideas: ${error.message}`);
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate({ count: 10 });
  };

  if (!brandSettings) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Content Ideas</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              Please configure your brand settings first to see relevant content ideas
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Lightbulb className="h-8 w-8" />
            Content Ideas
          </h1>
          <p className="text-muted-foreground mt-2">
            Trending topics and ideas for {brandSettings.niche}
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generateMutation.isPending}>
          {generateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Generate New Ideas
            </>
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : ideas && ideas.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => (
            <Card key={idea.id} className="hover:border-primary transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{idea.title}</CardTitle>
                  <Badge variant={
                    idea.category === "trending" ? "default" :
                    idea.category === "seasonal" ? "secondary" : "outline"
                  }>
                    {idea.category}
                  </Badge>
                </div>
                <CardDescription>{idea.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Relevance: {idea.relevanceScore}%
                  </div>
                  <Button size="sm" variant="ghost">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Use Idea
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No content ideas yet. Generate some to get started!
            </p>
            <Button onClick={handleGenerate}>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Ideas
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
