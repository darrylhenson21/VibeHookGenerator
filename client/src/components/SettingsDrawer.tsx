import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { X, CheckCircle, AlertCircle, Plug, Trash2, Copy } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { ApiKeyStatus, UsageStats } from "@/types";

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApiKeyChange: () => void;
}

export function SettingsDrawer({ isOpen, onClose, onApiKeyChange }: SettingsDrawerProps) {
  const [newApiKey, setNewApiKey] = useState("");
  const [keyStatus, setKeyStatus] = useState<ApiKeyStatus | null>(null);
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const { toast } = useToast();

  const chatGptPrompt = `Generate a structured marketing analysis for [describe your business/service]. 

Format the response exactly like this:

PROFIT ROADMAP RESULTS
============================================
OFFER ANGLE
============================================
[Your compelling offer positioning]

============================================
TARGET AUDIENCE
============================================
[Detailed description of your ideal customer - demographics, psychographics, behaviors, pain points]

============================================
MAGNETIC HOOKS
============================================
• [Hook 1]
• [Hook 2]
• [Hook 3]
• [Hook 4]
• [Hook 5]

============================================
3-STEP ACTION PLAN
============================================
1. [Step 1 with detailed description]
2. [Step 2 with detailed description]
3. [Step 3 with detailed description]

Make sure to be specific about the target audience's age range, location, interests, and online behavior patterns.`;

  useEffect(() => {
    if (isOpen) {
      loadKeyStatus();
      loadUsageStats();
    }
  }, [isOpen]);

  const loadKeyStatus = async () => {
    try {
      const status = await api.getApiKeyStatus();
      setKeyStatus(status);
    } catch (error) {
      console.error("Failed to load key status:", error);
    }
  };

  const loadUsageStats = async () => {
    try {
      const stats = await api.getUsageStats();
      setUsage(stats);
    } catch (error) {
      console.error("Failed to load usage stats:", error);
    }
  };

  const testConnection = async () => {
    if (!keyStatus?.valid) {
      toast({
        title: "No API Key",
        description: "Please add a valid API key first",
        variant: "destructive",
      });
      return;
    }

    setIsTestingConnection(true);
    try {
      const status = await api.getApiKeyStatus();
      if (status.valid) {
        toast({
          title: "Connection Successful",
          description: "API key is working correctly",
        });
      } else {
        toast({
          title: "Connection Failed",
          description: status.message || "API key validation failed",
          variant: "destructive",
        });
      }
      setKeyStatus(status);
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Failed to test connection",
        variant: "destructive",
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  const replaceApiKey = async () => {
    if (!newApiKey.trim()) {
      toast({
        title: "Invalid Key",
        description: "Please enter a valid API key",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await api.validateApiKey(newApiKey);
      if (result.valid) {
        toast({
          title: "Success",
          description: "API key updated successfully",
        });
        setNewApiKey("");
        onApiKeyChange();
        await loadKeyStatus();
      } else {
        toast({
          title: "Invalid Key",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update API key",
        variant: "destructive",
      });
    }
  };

  const clearApiKey = async () => {
    try {
      const result = await api.deleteApiKey();
      if (result.success) {
        toast({
          title: "Success",
          description: "API key cleared successfully",
        });
        onApiKeyChange();
        setKeyStatus(null);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear API key",
        variant: "destructive",
      });
    }
  };

  const copyPromptTemplate = () => {
    navigator.clipboard.writeText(chatGptPrompt);
    toast({
      title: "Copied",
      description: "ChatGPT prompt template copied to clipboard",
    });
  };

  const formatTimeAgo = (timestamp?: string) => {
    if (!timestamp) return "Never";
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return "Just now";
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-20" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl z-30 border-l border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <div className="p-6 space-y-6 h-full overflow-y-auto">
          {/* API Key Management */}
          <div>
            <h3 className="text-md font-semibold text-gray-900 mb-3">API Key Management</h3>
            <div className="space-y-4">
              <Alert className={keyStatus?.valid ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
                {keyStatus?.valid ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                )}
                <AlertDescription className={keyStatus?.valid ? "text-green-800" : "text-red-800"}>
                  API Key Status: {keyStatus?.valid ? "Connected" : "Not Connected"}
                </AlertDescription>
              </Alert>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Replace API Key
                </label>
                <Input
                  type="password"
                  placeholder="sk-..."
                  value={newApiKey}
                  onChange={(e) => setNewApiKey(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={testConnection}
                  disabled={isTestingConnection}
                  className="flex-1"
                >
                  <Plug className="mr-1 h-4 w-4" />
                  {isTestingConnection ? "Testing..." : "Test"}
                </Button>
                <Button 
                  size="sm" 
                  onClick={replaceApiKey}
                  disabled={!newApiKey.trim()}
                  className="flex-1"
                >
                  Update
                </Button>
              </div>
              
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={clearApiKey}
                className="w-full"
              >
                <Trash2 className="mr-1 h-4 w-4" />
                Clear Key
              </Button>
            </div>
          </div>

          {/* Usage Statistics */}
          <div>
            <h3 className="text-md font-semibold text-gray-900 mb-3">Usage Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Hooks Generated Today</span>
                <span className="font-medium">{usage?.hooksGeneratedToday || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Hooks Generated</span>
                <span className="font-medium">{usage?.totalGenerations || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Last Generation</span>
                <span className="font-medium">{formatTimeAgo(usage?.lastGeneration)}</span>
              </div>
            </div>
          </div>

          {/* ChatGPT Prompt Template */}
          <div>
            <h3 className="text-md font-semibold text-gray-900 mb-3">ChatGPT Prompt Template</h3>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-sm text-gray-700 mb-2">
                Copy this prompt to ChatGPT if you don't have PathFinder output:
              </p>
              <div className="bg-white border border-gray-200 rounded p-2 max-h-32 overflow-y-auto">
                <Textarea
                  value={chatGptPrompt}
                  readOnly
                  className="text-xs font-mono border-none resize-none p-0"
                  rows={8}
                />
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={copyPromptTemplate}
              className="w-full mt-2"
            >
              <Copy className="mr-1 h-4 w-4" />
              Copy Prompt Template
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
