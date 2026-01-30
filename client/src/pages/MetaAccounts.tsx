import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Facebook, Instagram, Trash2, AlertCircle, Loader2 } from "lucide-react";

export default function MetaAccounts() {
  const { data: accounts, isLoading } = trpc.metaAccounts.list.useQuery();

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
          <Facebook className="h-8 w-8" />
          Meta Accounts
        </h1>
        <p className="text-muted-foreground mt-2">
          Connect and manage your Facebook and Instagram accounts
        </p>
      </div>

      <Card className="border-accent/50 bg-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Meta OAuth Integration
          </CardTitle>
          <CardDescription>
            Connect your Facebook and Instagram accounts to enable automated posting
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button disabled>
            Connect Meta Account (OAuth Setup Required)
          </Button>
        </CardContent>
      </Card>

      {accounts && accounts.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Connected Accounts</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {accounts.map((account) => (
              <Card key={account.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {account.platform === "facebook" ? (
                        <Facebook className="h-8 w-8 text-blue-600" />
                      ) : (
                        <Instagram className="h-8 w-8 text-pink-600" />
                      )}
                      <div>
                        <CardTitle className="text-lg">{account.accountName}</CardTitle>
                        <CardDescription className="capitalize">{account.platform}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={account.isActive ? "default" : "secondary"}>
                      {account.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No accounts connected yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
