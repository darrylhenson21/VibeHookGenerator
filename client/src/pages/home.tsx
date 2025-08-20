import { useState, useEffect } from "react";
import { CheckCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { InstallWizard } from "@/components/InstallWizard";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { HookGenerator } from "@/components/HookGenerator";
import { HookDisplay } from "@/components/HookDisplay";
import { api } from "@/lib/api";
import type { GeneratedHook, ProspectData, RefinementSettings, ApiKeyStatus } from "@/types";

export default function Home() {
  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>({ valid: false });
  const [showInstallWizard, setShowInstallWizard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hooks, setHooks] = useState<GeneratedHook[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentProspectData, setCurrentProspectData] = useState<ProspectData | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    checkApiKeyStatus();
  }, []);

  const checkApiKeyStatus = async () => {
    try {
      const status = await api.getApiKeyStatus();
      setApiKeyStatus(status);
      if (!status.valid) {
        setShowInstallWizard(true);
      }
    } catch (error) {
      setShowInstallWizard(true);
    }
  };

  const handleApiKeySetup = () => {
    setShowInstallWizard(false);
    checkApiKeyStatus();
  };

  const handleApiKeyChange = () => {
    checkApiKeyStatus();
  };

  const generateHooks = async (prospectData: ProspectData, refinementSettings?: RefinementSettings) => {
    setIsGenerating(true);
    setCurrentProspectData(prospectData);

    try {
      const result = await api.generateHooks(prospectData, refinementSettings);
      setHooks(result.hooks);
      
      toast({
        title: "Success",
        description: `Generated ${result.hooks.length} hooks successfully`,
      });
      
      // Scroll to results
      setTimeout(() => {
        const hookResults = document.getElementById('hook-results');
        if (hookResults) {
          hookResults.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Generation failed";
      
      if (errorMessage.includes("401") || errorMessage.includes("API key")) {
        toast({
          title: "API Key Issue",
          description: "Please check your OpenAI API key in settings",
          variant: "destructive",
        });
        setShowSettings(true);
      } else if (errorMessage.includes("429") || errorMessage.includes("rate limit")) {
        toast({
          title: "Rate Limit",
          description: "API limit reached. Please wait a moment and try again",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Generation Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateHooks = async (settings: RefinementSettings) => {
    if (!currentProspectData) return;
    await generateHooks(currentProspectData, settings);
  };

  if (showInstallWizard) {
    return <InstallWizard onComplete={handleApiKeySetup} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-900">Vibe Hook Generator</h1>
            <div className="flex items-center space-x-2">
              {apiKeyStatus.valid ? (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="mr-1 h-4 w-4" />
                  <span className="text-sm">API Connected</span>
                </div>
              ) : (
                <div className="flex items-center text-red-600">
                  <span className="text-sm">API Not Connected</span>
                </div>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(true)}
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Hook Generator */}
        <HookGenerator onGenerate={generateHooks} isGenerating={isGenerating} />

        {/* Hook Display */}
        {hooks.length > 0 && currentProspectData && (
          <div id="hook-results">
            <HookDisplay
              hooks={hooks}
              prospectData={currentProspectData}
              onRegenerate={regenerateHooks}
              isRegenerating={isGenerating}
            />
          </div>
        )}
      </main>

      {/* Settings Drawer */}
      <SettingsDrawer
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onApiKeyChange={handleApiKeyChange}
      />
    </div>
  );
}
