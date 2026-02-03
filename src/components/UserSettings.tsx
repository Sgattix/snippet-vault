import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { userApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Loader2,
  Download,
  Trash2,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { IconBrandChrome } from "@tabler/icons-react";

interface UserProfile {
  id: number;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
}

interface UserStats {
  totalSnippets: number;
  favoriteSnippets: number;
  uniqueLanguages: number;
  createdAt: string;
}

export function UserSettings() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setIsLoading(true);
      const [profileData, statsData] = await Promise.all([
        userApi.getProfile(),
        userApi.getStats(),
      ]);
      setProfile(profileData as UserProfile);
      setStats(statsData as UserStats);
      setFirstName((profileData as UserProfile).firstName || "");
      setLastName((profileData as UserProfile).lastName || "");
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await userApi.updateProfile({
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      });
      setProfile((prev) => (prev ? { ...prev, firstName, lastName } : null));
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      setIsChangingPassword(true);
      await userApi.changePassword(currentPassword, newPassword);
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.message || "Failed to change password");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleExportData = async () => {
    try {
      setIsExporting(true);
      const data = await userApi.exportData();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `snippetvault-export-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Data exported successfully");
    } catch (error) {
      toast.error("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!window.confirm("This action cannot be undone. Are you sure?")) {
      return;
    }

    try {
      setIsDeletingAccount(true);
      await userApi.deleteAccount(deletePassword);
      toast.success("Account deleted");
      // Redirect to home after a delay
      setTimeout(() => {
        signOut({ redirect: true, callbackUrl: "/" });
      }, 1000);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete account");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleCopyToClipboard = (text: string, step: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep(null), 2000);
    toast.success("Copied to clipboard");
  };

  const handleDownloadExtension = () => {
    // Users should download/access the extension folder from the project
    const extensionInstructions = `Download the SnippetVault Browser Extension:
https://github.com/Sgattix/snippet-vault/releases/tag/v1.0.0

Installation Steps:
1. Download and extract the extension ZIP from the GitHub release
2. Navigate to chrome://extensions/
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the extracted extension folder
6. Pin the extension to your toolbar
7. Click the extension icon and log in with your SnippetVault credentials (email, username, password)

You'll need to log in once to start using the extension.`;

    const blob = new Blob([extensionInstructions], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extension-installation-guide.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Installation guide downloaded");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load profile</p>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto space-y-6 py-6">
      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Manage your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <p className="text-sm text-muted-foreground mt-1">
                {profile.email}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Username</label>
              <p className="text-sm text-muted-foreground mt-1">
                {profile.username}
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">First Name</label>
                <Input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Last Name</label>
                <Input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                  className="mt-1"
                />
              </div>
            </div>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Statistics Section */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
            <CardDescription>Your snippet collection overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Total Snippets</p>
                <p className="text-2xl font-bold">{stats.totalSnippets}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Favorite Snippets
                </p>
                <p className="text-2xl font-bold">{stats.favoriteSnippets}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Unique Languages
                </p>
                <p className="text-2xl font-bold">{stats.uniqueLanguages}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Account created: {new Date(stats.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Browser Extension Section */}
      <Card className="border-blue-200 dark:border-blue-800">
        <CardHeader>
          <div className="flex items-center gap-3">
            <IconBrandChrome className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <CardTitle>Browser Extension</CardTitle>
              <CardDescription>
                Capture code snippets from any webpage
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Features */}
          <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 space-y-2">
            <h4 className="font-semibold text-sm text-blue-900 dark:text-blue-100">
              Features:
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1 ml-4">
              <li>• Save code from any webpage with one click</li>
              <li>• Context menu integration for quick captures</li>
              <li>• Floating toolbar for easy access</li>
              <li>• Direct folder organization</li>
              <li>• Automatic sync with your account</li>
            </ul>
          </div>

          {/* Download Button */}
          <Button
            onClick={() =>
              window.open(
                "https://github.com/Sgattix/snippet-vault/releases/",
                "_blank",
              )
            }
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Extension (v1.0.0)
            <ExternalLink className="w-3 h-3 ml-2" />
          </Button>

          {/* Installation Instructions */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Installation Steps:</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="font-medium text-muted-foreground min-w-5">
                  1.
                </span>
                <p>
                  Download and extract the extension from{" "}
                  <a
                    href="https://github.com/Sgattix/snippet-vault/releases/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    GitHub releases
                  </a>
                </p>
              </div>

              <div className="flex items-start gap-2 group">
                <span className="font-medium text-muted-foreground min-w-5">
                  2.
                </span>
                <div className="flex-1">
                  <p>Open Chrome and navigate to:</p>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="bg-muted px-2 py-1 rounded text-xs flex-1">
                      chrome://extensions/
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      onClick={() =>
                        handleCopyToClipboard("chrome://extensions/", 1)
                      }
                    >
                      {copiedStep === 1 ? (
                        <Check className="w-3 h-3 text-green-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="font-medium text-muted-foreground min-w-5">
                  3.
                </span>
                <p>Enable "Developer mode" (toggle in top-right corner)</p>
              </div>

              <div className="flex items-start gap-2">
                <span className="font-medium text-muted-foreground min-w-5">
                  4.
                </span>
                <p>Click "Load unpacked" button</p>
              </div>

              <div className="flex items-start gap-2">
                <span className="font-medium text-muted-foreground min-w-5">
                  5.
                </span>
                <p>Select the extracted extension folder</p>
              </div>

              <div className="flex items-start gap-2">
                <span className="font-medium text-muted-foreground min-w-5">
                  6.
                </span>
                <p>
                  Pin the extension to your toolbar and log in with your
                  credentials
                </p>
              </div>
            </div>
          </div>

          {/* Alternative: Download Guide Button */}
          <div className="pt-2 space-y-2">
            <Button
              onClick={handleDownloadExtension}
              variant="outline"
              className="w-full border-blue-300 dark:border-blue-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Installation Guide
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              You'll need to log in with your email, username, and password when
              first using the extension
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Section */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your account password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Current Password</label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">New Password</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Confirm Password</label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                className="mt-1"
              />
            </div>
            <Button type="submit" disabled={isChangingPassword}>
              {isChangingPassword && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Change Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Data Management Section */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Export or manage your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={handleExportData}
            disabled={isExporting}
            variant="outline"
            className="w-full"
          >
            {isExporting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Download className="w-4 h-4 mr-2" />
            Export All Data
          </Button>
          <p className="text-xs text-muted-foreground">
            Download your snippets and profile as JSON for backup or migration
          </p>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions - proceed with caution
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleDeleteAccount} className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                Enter password to delete account
              </label>
              <Input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-2">
                This will permanently delete your account and all associated
                data
              </p>
            </div>
            <Button
              type="submit"
              variant="destructive"
              disabled={isDeletingAccount || !deletePassword}
              className="w-full"
            >
              {isDeletingAccount && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
