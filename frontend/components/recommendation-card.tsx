"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  FileText,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SchemeRecommendation } from "@/lib/api";

interface RecommendationCardProps {
  recommendation: SchemeRecommendation;
  index?: number;
}

export function RecommendationCard({ recommendation, index = 0 }: RecommendationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { eligible, scheme_name, category, type, explanation, required_documents, next_steps, application_url, benefits } = recommendation;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      <Card className={`overflow-hidden transition-all hover:shadow-md ${eligible ? "border-accent/50" : "border-border"}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {eligible ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400 shrink-0" />
                )}
                <CardTitle className="text-lg">{scheme_name}</CardTitle>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Badge variant={eligible ? "success" : "warning"}>
                  {eligible ? "Eligible" : "Not Eligible"}
                </Badge>
                <Badge variant="secondary">{category}</Badge>
                <Badge variant="outline">{type}</Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setExpanded(!expanded)}
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{explanation}</p>

          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-4 pt-2 border-t border-border"
            >
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Required Documents
                </h4>
                <ul className="space-y-1.5">
                  {required_documents.map((doc, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Benefits</h4>
                <p className="text-sm text-muted-foreground">{benefits}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Next Steps</h4>
                <ol className="space-y-1.5">
                  {next_steps.map((step, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="font-medium text-primary shrink-0">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {application_url && (
                <a
                  href={application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline font-medium"
                >
                  Apply on Official Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
