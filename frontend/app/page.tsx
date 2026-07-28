"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SignInButton, Show } from "@clerk/nextjs";
import {
  Shield,
  Sparkles,
  FileCheck,
  Bot,
  ArrowRight,
  CheckCircle,
  Users,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

const features = [
  {
    icon: Bot,
    title: "Single AI Agent",
    description: "One intelligent Government Assistance Agent handles all your queries, eligibility checks, and recommendations.",
  },
  {
    icon: FileCheck,
    title: "Eligibility Checker",
    description: "Automated rule-based eligibility analysis across 12+ government schemes and certificates.",
  },
  {
    icon: Sparkles,
    title: "Smart Recommendations",
    description: "AI-powered personalized recommendations with explanations, documents, and next steps.",
  },
  {
    icon: Landmark,
    title: "Official Schemes",
    description: "Covers PM-KISAN, Ayushman Bharat, PMAY, scholarships, certificates, and more.",
  },
];

const steps = [
  "Create your account and sign in",
  "Complete your citizen profile",
  "Ask the AI agent about schemes you need",
  "Get personalized recommendations instantly",
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-10" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Shield className="h-4 w-4" />
              e-Governance Made Simple
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              <span className="gradient-text">{APP_NAME}</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              Your autonomous AI assistant for discovering government certificates and welfare schemes.
              Get personalized recommendations based on your profile.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <Button size="lg" className="gap-2">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    Go to Dashboard <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </Show>
              <Link href="/recommendations">
                <Button size="lg" variant="outline" className="gap-2">
                  View Recommendations
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "12+", label: "Schemes & Certificates" },
              { value: "1", label: "AI Agent" },
              { value: "100%", label: "Rule-Based Eligibility" },
              { value: "24/7", label: "Available" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How GovAssist AI Helps You</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A single intelligent agent analyzes your profile and guides you through government services.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 mb-4">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-20 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Simple 4-Step Process</h2>
              <p className="text-muted-foreground mb-8">
                From registration to recommendations — get the government assistance you deserve in minutes.
              </p>
              <div className="space-y-4">
                {steps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                      {i + 1}
                    </div>
                    <p className="pt-1 text-sm">{step}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="rounded-2xl gradient-bg p-8 text-white"
            >
              <Users className="h-10 w-10 mb-4 opacity-80" />
              <h3 className="text-2xl font-bold mb-2">Government Assistance Agent</h3>
              <p className="opacity-90 mb-6 leading-relaxed">
                Our single AI agent understands your needs, analyzes your profile against eligibility rules,
                and provides clear, actionable guidance for every scheme and certificate.
              </p>
              <ul className="space-y-2">
                {["Profile Analysis", "Eligibility Checking", "Document Lists", "Next Steps Guide"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Discover Your Benefits?</h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of citizens using AI to navigate government services effortlessly.
          </p>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button size="lg" className="gap-2">
                Start Now — It&apos;s Free <ArrowRight className="h-4 w-4" />
              </Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link href="/profile">
              <Button size="lg" className="gap-2">
                Complete Your Profile <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Show>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {APP_NAME}. Built for e-Governance accessibility.</p>
        </div>
      </footer>
    </div>
  );
}
