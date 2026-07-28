"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bot, Loader2, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RecommendationCard } from "@/components/recommendation-card";
import { api, type RecommendationResponse } from "@/lib/api";

export default function RecommendationsPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RecommendationResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await api.getRecommendations(query);
      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get recommendations";
      if (message.includes("Profile not found")) {
        setError("Please complete your profile first before getting recommendations.");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What welfare schemes am I eligible for?",
    "I need a caste certificate. What documents do I need?",
    "I'm a farmer. What government benefits can I get?",
    "Show me healthcare and pension schemes for my profile.",
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-primary" />
          AI Recommendations
        </h1>
        <p className="text-muted-foreground">
          Ask the Government Assistance Agent about schemes and certificates suited to your profile.
        </p>
      </motion.div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bot className="h-5 w-5 text-primary" />
            Government Assistance Agent
          </CardTitle>
          <CardDescription>
            Single AI agent — analyzes your profile, checks eligibility, and recommends schemes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about government schemes, certificates, or welfare benefits..."
              rows={3}
            />

            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="text-xs rounded-full border border-border px-3 py-1.5 text-muted-foreground hover:bg-muted transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {error}
                {error.includes("profile") && (
                  <Link href="/profile" className="block mt-2 text-primary underline">
                    Go to Profile →
                  </Link>
                )}
              </div>
            )}

            <Button type="submit" disabled={loading} className="gap-2">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {loading ? "Analyzing..." : "Get Recommendations"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium mb-1">Agent Response</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {result.agent_message}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="success">{result.total_eligible} eligible</Badge>
                    <Badge variant="outline">
                      {result.total_schemes_checked} schemes checked
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Recommendations</h2>
            {result.recommendations.map((rec, i) => (
              <RecommendationCard key={rec.scheme_id} recommendation={rec} index={i} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
