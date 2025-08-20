import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { X, Copy, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import type { GeneratedHook, ProspectData, PlatformAdaptation } from "@/types";

interface PlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  hook: GeneratedHook | null;
  platform: string;
  prospectData: ProspectData;
}

export function PlatformModal({ isOpen, onClose, hook, platform, prospectData }: PlatformModalProps) {
  const [adaptation, setAdaptation] = useState<PlatformAdaptation | null>(null);
  const [isAdapting, setIsAdapting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && hook && platform) {
      adaptHook();
    }
  }, [isOpen, hook, platform]);

  const adaptHook = async () => {
    if (!hook) return;
    
    setIsAdapting(true);
    setAdaptation(null);

    try {
      const result = await api.adaptHookForPlatform(
        hook.id,
        hook.hook,
        platform,
        prospectData
      );
      setAdaptation(result);
    } catch (error) {
      toast({
        title: "Adaptation Failed",
        description: "Could not adapt hook for this platform",
        variant: "destructive",
      });
    } finally {
      setIsAdapting(false);
    }
  };

  const copyAdaptedHook = () => {
    if (adaptation) {
      navigator.clipboard.writeText(adaptation.adaptedHook);
      toast({
        title: "Copied",
        description: "Adapted hook copied to clipboard",
      });
    }
  };

  const getPlatformIcon = (platform: string) => {
    const icons = {
      LinkedIn: "fab fa-linkedin-in text-blue-600",
      Facebook: "fab fa-facebook-f text-blue-600",
      Email: "fas fa-envelope text-gray-600",
      TikTok: "fab fa-tiktok text-black",
      Instagram: "fab fa-instagram text-pink-500",
    };
    return icons[platform as keyof typeof icons] || "fas fa-share";
  };

  const isWithinLimit = adaptation ? adaptation.adaptedHook.length <= adaptation.characterLimit : true;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <i className={`${getPlatformIcon(platform)} mr-2`} />
            {platform} Adaptation
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-6">
          {isAdapting ? (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-gray-600">Adapting hook for {platform}...</p>
            </div>
          ) : adaptation ? (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adapted Hook
                </label>
                <Textarea
                  value={adaptation.adaptedHook}
                  readOnly
                  className="w-full h-20 resize-none"
                />
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <span>
                  Character Count: <span className="font-semibold">{adaptation.adaptedHook.length}</span>/{adaptation.characterLimit}
                </span>
                <span className={isWithinLimit ? "text-green-600" : "text-red-600"}>
                  <CheckCircle className="inline h-4 w-4 mr-1" />
                  {isWithinLimit ? "Within limits" : "Over limit"}
                </span>
              </div>
              
              <Alert className="mb-4">
                <AlertDescription>
                  <h4 className="text-sm font-medium text-blue-900 mb-1">Platform Notes:</h4>
                  <p className="text-sm text-blue-800">{adaptation.platformNotes}</p>
                </AlertDescription>
              </Alert>
              
              <Button onClick={copyAdaptedHook} className="w-full">
                <Copy className="mr-2 h-4 w-4" />
                Copy Adapted Hook
              </Button>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">Failed to adapt hook. Please try again.</p>
              <Button onClick={adaptHook} variant="outline" className="mt-4">
                Retry Adaptation
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
