import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Pairing() {
  // Simulate session ID generation (replace with real logic as needed)
  const [sessionId] = useState(() =>
    Math.random().toString(36).substring(2, 18).toUpperCase()
  );
  const [copied, setCopied] = useState(false);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Pairing Code</h1>
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-lg bg-gray-100 px-3 py-2 rounded border">{sessionId}</span>
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(sessionId);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
          <p className="text-sm text-gray-600">
            Use this code in Telegram: <br />
            <span className="font-mono text-xs">/connect {sessionId}</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
