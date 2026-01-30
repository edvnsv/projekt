import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Sparkles, Loader2, Save } from "lucide-react";

export default function AIGenerator() {
  const { data: brandSettings } = trpc.brandSettings.get.useQuery();
  const [theme, setTheme] = useState("");
  const [contentIdea, setContentIdea] = useState("");
  const [generatedContent, setGeneratedContent] = useState<any[]>([]);

  const generateMutation = trpc.aiContent.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedContent(data);
      toast.success("Content generated!");
    },
  });

  if (!brandSettings) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">AI Content Generator</h1>
        <Card><CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Please configure brand settings first</p>
        </CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Sparkles className="h-8 w-8" />
          AI Content Generator
        </h1>
        <p className="text-muted-foreground mt-2">Create engaging social media posts with AI</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Generate New Content</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Theme (Optional)</Label>
            <Input placeholder="e.g., summer sale" value={theme} onChange={(e) => setTheme(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Content Idea (Optional)</Label>
            <Textarea placeholder="Describe what you want..." value={contentIdea} onChange={(e) => setContentIdea(e.target.value)} rows={4} />
          </div>
          <Button onClick={() => generateMutation.mutate({ theme: theme || undefined, contentIdea: contentIdea || undefined, variations: 3 })} disabled={generateMutation.isPending} className="w-full">
            {generateMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Sparkles className="mr-2 h-4 w-4" />Generate</>}
          </Button>
          {generatedContent.length > 0 && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="whitespace-pre-wrap">{generatedContent[0]?.text}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
