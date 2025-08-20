import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Copy, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PlatformModal } from "./PlatformModal";
import type { GeneratedHook, RefinementSettings, ProspectData } from "@/types";

interface HookDisplayProps {
  hooks: GeneratedHook[];
  prospectData: ProspectData;
  onRegenerate: (settings: RefinementSettings) => void;
  isRegenerating: boolean;
}

export function HookDisplay({ hooks, prospectData, onRegenerate, isRegenerating }: HookDisplayProps) {
  const [refinementSettings, setRefinementSettings] = useState<RefinementSettings>({
    urgency: 50,
    curiosity: 70,
    benefits: 60,
  });
  const [selectedHook, setSelectedHook] = useState<GeneratedHook | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");
  const [showPlatformModal, setShowPlatformModal] = useState(false);
  const { toast } = useToast();

  const copyHook = (hook: string) => {
    navigator.clipboard.writeText(hook);
    toast({
      title: "Copied",
      description: "Hook copied to clipboard",
    });
  };

  const adaptForPlatform = (hook: GeneratedHook, platform: string) => {
    setSelectedHook(hook);
    setSelectedPlatform(platform);
    setShowPlatformModal(true);
  };

  const getTriggerTypeColor = (type: string) => {
    const colors = {
      curiosity: "bg-orange-100 text-orange-800",
      urgency: "bg-red-100 text-red-800",
      social_proof: "bg-green-100 text-green-800",
      benefit: "bg-blue-100 text-blue-800",
      authority: "bg-purple-100 text-purple-800",
      scarcity: "bg-yellow-100 text-yellow-800",
    };
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getPlatformIcon = (platform: string) => {
    const icons = {
      LinkedIn: "fab fa-linkedin-in",
      Facebook: "fab fa-facebook-f",
      Email: "fas fa-envelope",
      TikTok: "fab fa-tiktok",
      Instagram: "fab fa-instagram",
    };
    return icons[platform as keyof typeof icons] || "fas fa-share";
  };

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Generated Hooks</h2>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {hooks.length} hooks generated
            </Badge>
          </div>

          {/* Hooks List */}
          <div className="space-y-4 mb-6">
            {hooks.map((hook) => (
              <div
                key={hook.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium mb-1">{hook.hook}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Badge variant="secondary" className={getTriggerTypeColor(hook.triggerType)}>
                        {hook.triggerType.replace('_', ' ')}
                      </Badge>
                      <span>{hook.characterCount} characters</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyHook(hook.hook)}
                    className="ml-2"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                
                <p className="text-sm text-gray-600 italic mb-3">{hook.psychology}</p>
                
                <div className="flex items-center space-x-2">
                  {['LinkedIn', 'Email', 'Facebook', 'TikTok', 'Instagram'].map((platform) => (
                    <Button
                      key={platform}
                      variant="outline"
                      size="sm"
                      onClick={() => adaptForPlatform(hook, platform)}
                      className="text-xs"
                    >
                      <i className={`${getPlatformIcon(platform)} mr-1`} />
                      {platform}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Refinement Controls */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-md font-semibold text-gray-900 mb-4">Refine Your Hooks</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urgency Level
                </label>
                <Slider
                  value={[refinementSettings.urgency]}
                  onValueChange={(value) => 
                    setRefinementSettings(prev => ({ ...prev, urgency: value[0] }))
                  }
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Curiosity Factor
                </label>
                <Slider
                  value={[refinementSettings.curiosity]}
                  onValueChange={(value) => 
                    setRefinementSettings(prev => ({ ...prev, curiosity: value[0] }))
                  }
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Direct</span>
                  <span>Mysterious</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Benefit Focus
                </label>
                <Slider
                  value={[refinementSettings.benefits]}
                  onValueChange={(value) => 
                    setRefinementSettings(prev => ({ ...prev, benefits: value[0] }))
                  }
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Problem</span>
                  <span>Solution</span>
                </div>
              </div>
            </div>
            <Button
              onClick={() => onRegenerate(refinementSettings)}
              disabled={isRegenerating}
              className="w-full bg-orange-500 hover:bg-orange-600"
            >
              {isRegenerating ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              {isRegenerating ? "Regenerating..." : "Regenerate with Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Platform Modal */}
      <PlatformModal
        isOpen={showPlatformModal}
        onClose={() => setShowPlatformModal(false)}
        hook={selectedHook}
        platform={selectedPlatform}
        prospectData={prospectData}
      />
    </>
  );
}
