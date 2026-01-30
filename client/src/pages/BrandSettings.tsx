import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Settings, Save, Loader2 } from "lucide-react";

const NICHE_OPTIONS = [
  "beauty", "fitness", "e-commerce", "restaurant", "fashion", 
  "technology", "travel", "health", "education", "real-estate"
];

const TONE_OPTIONS = [
  "friendly", "luxury", "professional", "humorous", "inspirational", 
  "casual", "authoritative", "playful"
];

export default function BrandSettings() {
  const { data: existingSettings, isLoading } = trpc.brandSettings.get.useQuery();
  const utils = trpc.useUtils();
  
  const [niche, setNiche] = useState(existingSettings?.niche || "");
  const [tone, setTone] = useState(existingSettings?.tone || "");
  const [audience, setAudience] = useState(existingSettings?.audience || "");
  const [postingFrequency, setPostingFrequency] = useState(existingSettings?.postingFrequency || 3);
  const [themes, setThemes] = useState(existingSettings?.themes?.join(", ") || "");
  const [includeVisuals, setIncludeVisuals] = useState(existingSettings?.includeVisuals ?? true);
  const [includeHashtags, setIncludeHashtags] = useState(existingSettings?.includeHashtags ?? true);
  const [includeEmojis, setIncludeEmojis] = useState(existingSettings?.includeEmojis ?? true);
  const [autoApprove, setAutoApprove] = useState(existingSettings?.autoApprove ?? false);

  // Update state when data loads
  useState(() => {
    if (existingSettings) {
      setNiche(existingSettings.niche);
      setTone(existingSettings.tone);
      setAudience(existingSettings.audience);
      setPostingFrequency(existingSettings.postingFrequency);
      setThemes(existingSettings.themes.join(", "));
      setIncludeVisuals(existingSettings.includeVisuals);
      setIncludeHashtags(existingSettings.includeHashtags);
      setIncludeEmojis(existingSettings.includeEmojis);
      setAutoApprove(existingSettings.autoApprove);
    }
  });

  const saveMutation = trpc.brandSettings.upsert.useMutation({
    onSuccess: () => {
      utils.brandSettings.get.invalidate();
      toast.success("Brand settings saved successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to save settings: ${error.message}`);
    },
  });

  const handleSave = () => {
    if (!niche || !tone || !audience || !themes) {
      toast.error("Please fill in all required fields");
      return;
    }

    const themeArray = themes.split(",").map(t => t.trim()).filter(t => t.length > 0);
    
    if (themeArray.length === 0) {
      toast.error("Please add at least one theme");
      return;
    }

    saveMutation.mutate({
      niche,
      tone,
      audience,
      postingFrequency,
      themes: themeArray,
      includeVisuals,
      includeHashtags,
      includeEmojis,
      autoApprove,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Settings className="h-8 w-8" />
          Brand Settings
        </h1>
        <p className="text-muted-foreground mt-2">
          Configure your brand identity and content preferences for AI-generated posts
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Brand Identity</CardTitle>
          <CardDescription>
            Define your brand's core characteristics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="niche">Niche *</Label>
              <Select value={niche} onValueChange={setNiche}>
                <SelectTrigger id="niche">
                  <SelectValue placeholder="Select your niche" />
                </SelectTrigger>
                <SelectContent>
                  {NICHE_OPTIONS.map(option => (
                    <SelectItem key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tone">Tone *</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger id="tone">
                  <SelectValue placeholder="Select your tone" />
                </SelectTrigger>
                <SelectContent>
                  {TONE_OPTIONS.map(option => (
                    <SelectItem key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience">Target Audience *</Label>
            <Textarea
              id="audience"
              placeholder="Describe your target audience (e.g., young professionals aged 25-35 interested in sustainable living)"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="themes">Content Themes *</Label>
            <Input
              id="themes"
              placeholder="Enter themes separated by commas (e.g., tips, products, behind-the-scenes)"
              value={themes}
              onChange={(e) => setThemes(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Separate multiple themes with commas
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Posting Preferences</CardTitle>
          <CardDescription>
            Control how often and what type of content is generated
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="frequency">Posts Per Week</Label>
            <Input
              id="frequency"
              type="number"
              min="1"
              max="30"
              value={postingFrequency}
              onChange={(e) => setPostingFrequency(parseInt(e.target.value) || 3)}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Include Visuals</Label>
                <p className="text-sm text-muted-foreground">
                  Generate AI images for posts
                </p>
              </div>
              <Switch checked={includeVisuals} onCheckedChange={setIncludeVisuals} />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Include Hashtags</Label>
                <p className="text-sm text-muted-foreground">
                  Add relevant hashtags to posts
                </p>
              </div>
              <Switch checked={includeHashtags} onCheckedChange={setIncludeHashtags} />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Include Emojis</Label>
                <p className="text-sm text-muted-foreground">
                  Use emojis in post content
                </p>
              </div>
              <Switch checked={includeEmojis} onCheckedChange={setIncludeEmojis} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Automation Settings</CardTitle>
          <CardDescription>
            Configure automatic post approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-Approve Posts</Label>
              <p className="text-sm text-muted-foreground">
                Automatically approve and schedule generated posts without manual review
              </p>
            </div>
            <Switch checked={autoApprove} onCheckedChange={setAutoApprove} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={saveMutation.isPending}
          size="lg"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
