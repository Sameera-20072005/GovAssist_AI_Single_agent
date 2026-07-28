"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import {
  Sparkles,
  User,
  FileCheck,
  History,
  ArrowRight,
  Bot,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, type Profile, type RecommendationHistoryItem } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<RecommendationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const profileData = await api.getProfile();
        setProfile(profileData);
      } catch {
        setProfileMissing(true);
      }

      try {
        const historyData = await api.getHistory();
        setHistory(historyData.history);
      } catch {
        /* no history yet */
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
        <h1 className="text-3xl font-bold mb-2">
          Welcome{user?.firstName ? `, ${user.firstName}` : ""}!
        </h1>
        <p className="text-muted-foreground">
          Your Government Assistance Agent is ready to help you discover eligible schemes.
        </p>
      </motion.div>

      {profileMissing && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-2xl border border-primary/30 bg-primary/5 p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold mb-1">Complete Your Profile</h3>
              <p className="text-sm text-muted-foreground">
                Add your details to get personalized scheme recommendations.
              </p>
            </div>
            <Link href="/profile">
              <Button className="gap-2">
                Complete Profile <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          {
            title: "AI Agent",
            value: "Active",
            description: "Government Assistance Agent",
            icon: Bot,
            color: "bg-primary/15 text-primary",
          },
          {
            title: "Profile Status",
            value: profileMissing ? "Incomplete" : "Complete",
            description: profile ? `${profile.state}` : "Not set up",
            icon: User,
            color: profileMissing ? "bg-amber-100 text-amber-700" : "bg-accent/30 text-accent-foreground",
          },
          {
            title: "Schemes Checked",
            value: history[0]?.recommendations?.length?.toString() || "—",
            description: "Last recommendation run",
            icon: FileCheck,
            color: "bg-secondary/30 text-secondary-foreground",
          },
          {
            title: "Eligible Schemes",
            value: history[0]?.total_eligible?.toString() || "—",
            description: "From last analysis",
            icon: Sparkles,
            color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm font-medium mt-1">{stat.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.description}</div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Get started with the AI assistant</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/recommendations" className="block">
              <Button className="w-full justify-between" variant="outline">
                Get AI Recommendations
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/profile" className="block">
              <Button className="w-full justify-between" variant="outline">
                {profileMissing ? "Complete Profile" : "Update Profile"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/history" className="block">
              <Button className="w-full justify-between" variant="outline">
                View Recommendation History
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription>Your latest recommendation sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No recommendations yet. Start by completing your profile and asking the AI agent.
              </p>
            ) : (
              <div className="space-y-3">
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {item.query || "General eligibility check"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                    <Badge variant="success">{item.total_eligible} eligible</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
