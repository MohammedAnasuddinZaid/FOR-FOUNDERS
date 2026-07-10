"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Sparkles,
  Users,
  Brain,
  Shield,
  BarChart3,
  Zap,
  Clock,
  Globe,
  CheckCircle,
  ChevronRight,
  Star,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const features = [
  { icon: Brain, title: "AI-Powered Recruitment", description: "Smart candidate matching, automated screening, and predictive hiring analytics." },
  { icon: Users, title: "Employee Lifecycle", description: "End-to-end employee management from onboarding to offboarding." },
  { icon: BarChart3, title: "Advanced Analytics", description: "Real-time HR metrics, workforce planning, and actionable insights." },
  { icon: Shield, title: "Compliance & Security", description: "Enterprise-grade security with SOC 2 compliance and role-based access." },
  { icon: Zap, title: "Automated Workflows", description: "Streamline HR processes with intelligent automation and custom workflows." },
  { icon: Globe, title: "Global HR", description: "Multi-currency, multi-language support for global teams." },
];

const pricing = [
  {
    name: "Starter", price: "$29", description: "Perfect for small teams", features: ["Up to 50 employees", "Basic recruitment", "Leave management", "Standard analytics", "Email support"],
    popular: false,
  },
  {
    name: "Professional", price: "$99", description: "Best for growing companies", features: ["Up to 500 employees", "AI recruitment", "Performance reviews", "Advanced analytics", "Priority support", "Custom workflows"],
    popular: true,
  },
  {
    name: "Enterprise", price: "Custom", description: "For large organizations", features: ["Unlimited employees", "Full AI suite", "Dedicated success manager", "Custom integrations", "SLA guarantee", "On-premise option"],
    popular: false,
  },
];

const testimonials = [
  { name: "Sarah Chen", role: "HR Director, TechCorp", content: "NexusHR transformed our hiring process. We reduced time-to-hire by 60% and improved candidate quality significantly.", rating: 5 },
  { name: "Marcus Johnson", role: "CEO, StartupX", content: "The AI-powered insights have been a game-changer for our people decisions. Highly recommended for any growing company.", rating: 5 },
  { name: "Emily Rodriguez", role: "VP People, ScaleUp", content: "We evaluated 20+ HR platforms. NexusHR's AI capabilities and modern UX made it the clear winner.", rating: 5 },
];

const faqItems = [
  { q: "How does the AI recruitment work?", a: "Our AI analyzes resumes, matches candidates to job requirements using NLP, predicts candidate success, and automates initial screening interviews." },
  { q: "Is my data secure?", a: "Absolutely. We use enterprise-grade encryption, SOC 2 Type II compliance, and role-based access controls. Your data never leaves your control." },
  { q: "Can I migrate from my current HR system?", a: "Yes! We provide seamless migration tools and dedicated support to ensure a smooth transition from any major HR platform." },
  { q: "What kind of support do you offer?", a: "All plans include email support. Professional plans get priority support, and Enterprise plans include a dedicated success manager." },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Sparkles className="h-6 w-6 text-primary" />
            <span>NexusHR</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            <Link href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link href="/register"><Button size="sm">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
          </nav>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-background border-t md:hidden">
          <nav className="container py-6 flex flex-col gap-4">
            <Link href="#features" className="text-lg py-2" onClick={() => setMobileMenuOpen(false)}>Features</Link>
            <Link href="#pricing" className="text-lg py-2" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
            <Link href="#about" className="text-lg py-2" onClick={() => setMobileMenuOpen(false)}>About</Link>
            <div className="flex gap-3 pt-4 border-t">
              <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">Sign in</Button></Link>
              <Link href="/register" className="flex-1"><Button className="w-full">Get Started</Button></Link>
            </div>
          </nav>
        </div>
      )}

      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-40" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <motion.div className="container relative" initial="initial" animate="animate" variants={stagger}>
          <motion.div variants={fadeInUp} className="flex justify-center mb-6">
            <Badge variant="premium" size="lg" className="px-4 py-1">
              <Sparkles className="mr-2 h-3 w-3" />
              AI-Powered HR Platform
            </Badge>
          </motion.div>
          <motion.h1 variants={fadeInUp} className="text-4xl md:text-6xl lg:text-7xl font-bold text-center max-w-4xl mx-auto leading-tight">
            The{" "}
            <span className="text-gradient">AI-native</span>{" "}
            HR Operating System
          </motion.h1>
          <motion.p variants={fadeInUp} className="mt-6 text-lg md:text-xl text-muted-foreground text-center max-w-2xl mx-auto">
            Empower your people operations with AI-driven recruitment, intelligent workforce management, and actionable analytics.
          </motion.p>
          <motion.div variants={fadeInUp} className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register"><Button size="lg" className="w-full sm:w-auto">Start free trial <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
            <Link href="#demo"><Button variant="outline" size="lg" className="w-full sm:w-auto">Watch demo <ChevronRight className="ml-2 h-5 w-5" /></Button></Link>
          </motion.div>
          <motion.div variants={fadeInUp} className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-success" /> No credit card</span>
            <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-success" /> Free 14-day trial</span>
            <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-success" /> Cancel anytime</span>
          </motion.div>
        </motion.div>
      </section>

      <section id="features" className="py-20 lg:py-28">
        <div className="container">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold">Everything you need to manage your people</motion.h2>
            <motion.p variants={fadeInUp} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              From recruitment to retirement, NexusHR handles your entire employee lifecycle with AI-powered intelligence.
            </motion.p>
          </motion.div>
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeInUp} className="group relative rounded-2xl border bg-card p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="rounded-lg bg-primary/10 p-3 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="demo" className="py-20 lg:py-28 bg-muted/50">
        <div className="container">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger} className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div variants={fadeInUp}>
              <Badge variant="premium" size="lg" className="mb-4">AI Demo</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">See AI in action</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Watch how our AI automatically screens candidates, predicts hiring success, and provides actionable insights in real-time.
              </p>
              <ul className="space-y-3">
                {["Automated resume parsing and matching", "AI-powered interview question generation", "Predictive candidate success scoring", "Real-time market salary intelligence"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm">
                    <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div variants={fadeInUp} className="relative">
              <div className="aspect-video rounded-2xl border bg-card flex items-center justify-center">
                <div className="text-center">
                  <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">AI Demo Video</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="pricing" className="py-20 lg:py-28">
        <div className="container">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold">Simple, transparent pricing</motion.h2>
            <motion.p variants={fadeInUp} className="mt-4 text-lg text-muted-foreground">No hidden fees. Scale as you grow.</motion.p>
          </motion.div>
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricing.map((plan) => (
              <motion.div key={plan.name} variants={fadeInUp} className={`relative rounded-2xl border p-8 ${plan.popular ? "border-primary shadow-lg scale-105" : "bg-card"}`}>
                {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge variant="premium">Most Popular</Badge></div>}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.price !== "Custom" && <span className="text-muted-foreground">/month</span>}
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                  {plan.price === "Custom" ? "Contact sales" : "Start free trial"}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-muted/50">
        <div className="container">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-center mb-16">Loved by teams worldwide</motion.h2>
            <motion.div variants={stagger} className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <motion.div key={t.name} variants={fadeInUp} className="rounded-2xl border bg-card p-8">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}
                  </div>
                  <p className="text-sm mb-6 leading-relaxed">&ldquo;{t.content}&rdquo;</p>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container max-w-3xl">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-center mb-16">Frequently asked questions</motion.h2>
            <motion.div variants={stagger} className="space-y-4">
              {faqItems.map((item) => (
                <motion.details key={item.q} variants={fadeInUp} className="group rounded-xl border bg-card p-6 [&[open]]:shadow-md transition-all cursor-pointer">
                  <summary className="flex items-center justify-between font-medium list-none">
                    {item.q}
                    <ChevronRight className="h-5 w-5 transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </motion.details>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28 bg-primary/5">
        <div className="container text-center">
          <motion.div initial="initial" whileInView="animate" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold mb-4">Ready to transform your HR?</motion.h2>
            <motion.p variants={fadeInUp} className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of companies using NexusHR to build better workplaces.
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register"><Button size="lg">Get started free <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
              <Link href="/login"><Button variant="outline" size="lg">Sign in</Button></Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 font-bold text-lg mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <span>NexusHR</span>
              </Link>
              <p className="text-sm text-muted-foreground">AI-powered HR operating system for modern enterprises.</p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "Integrations", "Changelog"] },
              { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
              { title: "Legal", links: ["Privacy", "Terms", "Security", "GDPR"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold text-sm mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}><Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{link}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} NexusHR. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
