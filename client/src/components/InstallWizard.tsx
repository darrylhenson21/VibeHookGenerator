import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Key, ExternalLink, CheckCircle, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";

interface InstallWizardProps {
  onComplete: () => void;
}

export function InstallWizard({ onComplete }: InstallWizardProps) {
  const [apiKey, setApiKey] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [isValid, setIsValid] = useState(false);

  const validateApiKey = async () => {
    if (!apiKey.trim()) {
      setValidationError("Please enter an API key");
      return;
    }

    if (!apiKey.match(/^sk-[a-zA-Z0-9]{48}$/)) {
      setValidationError("Key should start with 'sk-' and be 51 characters");
      return;
    }

    setIsValidating(true);
    setValidationError("");

    try {
      const result = await api.validateApiKey(apiKey);
      if (result.valid) {
        setIsValid(true);
      } else {
        setValidationError(result.message || "API key validation failed");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("401")) {
        setValidationError("OpenAI rejected this key. Please check and try again");
      } else if (errorMessage.includes("network") || errorMessage.includes("fetch")) {
        setValidationError("Connection issue. Please check internet and retry");
      } else {
        setValidationError("API key validation failed. Please try again");
      }
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <div className="bg-gradient-to-r from-primary to-primary/90 px-6 py-4 rounded-t-xl">
          <h2 className="text-white text-xl font-semibold">Welcome to Vibe Hook Generator</h2>
        </div>
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Key className="text-primary text-2xl" size={32} />
            </div>
            <p className="text-gray-600 mb-4">
              To get started, you'll need an OpenAI API key to generate hooks.
            </p>
          </div>

          <div className="space-y-4">
            <a
              href="https://platform.openai.com/signup"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-gray-100 hover:bg-gray-200 transition-colors border-2 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-center text-gray-700 hover:text-gray-900 no-underline"
            >
              <ExternalLink className="mr-2" size={16} />
              Get OpenAI API Key
            </a>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your OpenAI API Key
              </label>
              <Input
                type="password"
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setValidationError("");
                  setIsValid(false);
                }}
                className="w-full"
              />
              {validationError && (
                <Alert variant="destructive" className="mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{validationError}</AlertDescription>
                </Alert>
              )}
            </div>

            <Button
              onClick={validateApiKey}
              disabled={isValidating || !apiKey.trim()}
              className="w-full"
            >
              {isValidating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isValidating ? "Testing..." : "Test & Save Key"}
            </Button>

            {isValid && (
              <>
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <AlertDescription className="text-green-800">
                    API key validated successfully!
                  </AlertDescription>
                </Alert>
                
                <Button
                  onClick={onComplete}
                  className="w-full bg-green-500 hover:bg-green-600"
                >
                  Continue to App
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
