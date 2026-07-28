"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { History, Loader2, ChevronRight, Bot } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RecommendationCard } from "@/components/recommendation-card";
import { api, type RecommendationHistoryItem } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function HistoryPage() {
  const [history, setHistory] = useState<RecommendationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<RecommendationHistoryItem | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getHistory();
        setHistory(data.history);
        if (data.history.length > 0) {
          setSelected(data.history[0]);
        }
      } catch {
        /* no history */
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <History className="h-7 w-7 text-primary" />
          Recommendation History
        </h1>
        <p className="text-muted-foreground">
          View your past AI recommendation sessions and eligibility analyses.
        </p>
      </motion.div>

      {history.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No History Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your recommendation sessions will appear here after you use the AI agent.
            </p>
            <Link href="/recommendations" className="text-primary hover:underline text-sm font-medium">
              Get your first recommendation →
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Past Sessions</CardTitle>
              <CardDescription>{history.length} session(s)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`w-full text-left rounded-xl border p-3 transition-colors ${
                    selected?.id === item.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium truncate pr-2">
                      {item.query || "General eligibility check"}
                    </p>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
                    <Badge variant="success" className="text-xs">
                      {item.total_eligible} eligible
                    </Badge>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            {selected && (
              <>
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Query: </span>
                      {selected.query || "General eligibility check"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(selected.created_at)}
                    </p>
                  </CardContent>
                </Card>
                {selected.recommendations.map((rec, i) => (
                  <RecommendationCard key={`${selected.id}-${rec.scheme_id}`} recommendation={rec} index={i} />
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
