"use client";

import { useState, useEffect } from "react";
import { X, Download, Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconBrandChrome } from "@tabler/icons-react";

export function ExtensionPromoBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if banner was dismissed
    const dismissed = localStorage.getItem("extensionBannerDismissed");
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("extensionBannerDismissed", "true");
    setIsVisible(false);
  };

  const handleDownload = () => {
    // Create a link to download the extension folder (users will need to load unpacked)
    const extensionPath = "/extension";
    window.open(extensionPath, "_blank");
  };

  if (!isVisible) return null;

  return (
    <Card className="mb-6 relative bg-linear-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800">
      <div className="p-4 pr-12">
        <div className="flex items-start gap-4">
          <div className="shrink-0 mt-1">
            <IconBrandChrome className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-lg text-blue-900 dark:text-blue-100">
              Get the SnippetVault Browser Extension
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Save code snippets from any webpage with one click. Capture
              selections via context menu, floating toolbar, or the extension
              popup. Organize directly into your folders.
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => {
                  window.open(
                    "https://github.com/Sgattix/snippet-vault/releases/tag/v1.0.0",
                    "_blank",
                  );
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Extension
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-blue-300 dark:border-blue-700"
                onClick={() => {
                  window.location.href = "/settings";
                }}
              >
                View Instructions
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-blue-600 dark:text-blue-400"
                onClick={handleDismiss}
              >
                Maybe Later
              </Button>
            </div>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-blue-400 hover:text-blue-600 dark:text-blue-500 dark:hover:text-blue-300 transition-colors"
          aria-label="Dismiss banner"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </Card>
  );
}
