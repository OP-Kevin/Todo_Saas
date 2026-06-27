"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { ArrowRight, CheckCircle2, Shield, Building2, ClipboardList, BarChart3, CreditCard, Users, Zap, Heart, Globe } from "lucide-react";

export default function LandingPage() {
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [publicPlans, setPublicPlans] = useState<any[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState("");

  const features = [
    {
      icon: Shield,
      title: "Role Based Access",
      desc: "Granular permission control for users, admins, and super admins across your entire organization.",
    },
    {
      icon: Building2,
      title: "Department Management",
      desc: "Organize teams, assign roles, and manage departments with an intuitive visual interface.",
    },
    {
      icon: ClipboardList,
      title: "Task Management",
      desc: "Create, assign, and track todos seamlessly. Real-time status updates and deadline tracking.",
    },
    {
      icon: CreditCard,
      title: "Subscription Plans",
      desc: "Flexible pricing tiers with automated billing, invoice generation, and plan upgrades.",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      desc: "Monitor growth, track performance metrics, and generate reports with beautiful visual charts.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      desc: "Work together in real-time, share workspaces, and boost team productivity across departments.",
    },
  ];

  const stats = [
    { num: "12K+", label: "Active Users" },
    { num: "500+", label: "Organizations" },
    { num: "98%", label: "Uptime SLA" },
    { num: "4.9★", label: "Average Rating" },
  ];

  const formatPlanPrice = (price: number | string | undefined) => {
    if (price === undefined || price === null || price === "") {
      return "Custom";
    }
    return typeof price === "number" ? `₹${price}` : price;
  };

  const formatPlanDuration = (plan: any) => {
    if (plan.duration) {
      return plan.duration;
    }
    if (typeof plan.durationDays === "number") {
      return `${plan.durationDays} days`;
    }
    return "Monthly";
  };

  const formatMaxUsers = (maxUsers: number | string | undefined) => {
    if (maxUsers === -1 || maxUsers === "-1") {
      return "Unlimited users";
    }
    if (maxUsers === undefined || maxUsers === null || maxUsers === "") {
      return "Unlimited users";
    }
    return `${maxUsers} users`;
  };

  useEffect(() => {
    const loadPlans = async () => {
      try {
        setPlansError("");
        console.debug("Landing page fetching public plans from", "/plans/public");
        const res = await api.get("/plans/public");
        console.debug("Landing public plans response", res);
        if (Array.isArray(res)) {
          setPublicPlans(res.slice(0, 3));
        } else if (res && Array.isArray((res as any).data)) {
          setPublicPlans((res as any).data.slice(0, 3));
        } else {
          setPlansError("Unexpected plans response format.");
        }
      } catch (err) {
        console.error("Landing page public plans fetch error", err);
        setPlansError(getApiErrorMessage(err));
      } finally {
        setPlansLoading(false);
      }
    };

    loadPlans();
  }, []);

  useEffect(() => {
    if (!plansLoading && publicPlans.length > 0) {
      const firstPlanName = publicPlans[0].name || publicPlans[0]._id || "";
      setSelectedPlan(firstPlanName);
    }
  }, [plansLoading, publicPlans]);

  const plansToShow = publicPlans;

  const recentTodos = [
    { name: "Review Q2 analytics", status: "In Progress", statusColor: "bg-indigo-500/20 text-indigo-300" },
    { name: "Update permissions", status: "Pending", statusColor: "bg-amber-500/20 text-amber-300" },
    { name: "Approve gateway config", status: "Completed", statusColor: "bg-emerald-500/20 text-emerald-300" },
    { name: "Onboard admin user", status: "In Progress", statusColor: "bg-indigo-500/20 text-indigo-300" },
  ];

  return (
    <main className="min-h-screen bg-[#09090f] text-[#f0ecff] font-sans overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-purple-500/20 bg-[#09090f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="font-extrabold text-2xl tracking-tight">
            TO-<span className="text-purple-400">DO</span>
          </span>

          <nav className="hidden md:flex gap-8">
            {[
              { label: "Home", href: "/" },
              { label: "Features", href: "#features" },
              { label: "Pricing", href: "#pricing" },
              { label: "About", href: "#about" },
            ].map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="text-sm text-white hover:text-purple-400 transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex gap-3">
            <Link
              href="/auth/login"
              className="rounded-xl border border-purple-500/25 px-4 py-2 text-sm hover:border-purple-400 hover:text-purple-300 transition-all"
            >
              Login
            </Link>
            <Link
              href="/auth/register"
              className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500 transition-all hover:-translate-y-0.5"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16 px-6">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-purple-600/15 blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-7xl w-full grid lg:grid-cols-2 gap-16 items-center">

          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-sm text-purple-300 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              Modern SaaS Platform
            </div>

            <h1 className="text-5xl lg:text-[4.2rem] font-extrabold leading-[1.1] tracking-tight">
              Manage Teams,<br />
              Tasks &{" "}
              <span className="bg-gradient-to-r from-purple-400 to-purple-200 bg-clip-text text-transparent">
                Roles
              </span>
              <br />
              In One Place
            </h1>

            <p className="mt-5 text-[#8b85a8] text-lg leading-relaxed max-w-md">
              Powerful role-based task management platform for teams,
              departments and organizations. Built for scale, designed for humans.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(124,92,252,0.35)] transition-all"
              >
                Get Started Free
                <ArrowRight size={16} />
              </Link>
              
            </div>

            <div className="mt-7 space-y-3">
              {["Role Based Access Control", "Department Management", "Analytics & Reporting"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-[#8b85a8]">
                  <CheckCircle2 size={15} className="text-purple-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Dashboard Mockup */}
          <div className="rounded-2xl border border-purple-500/20 bg-[#12121e] overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.6)]">
            {/* Window bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-purple-500/15 bg-white/[0.02]">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
            </div>

            <div className="grid grid-cols-[140px_1fr]">
              {/* Sidebar */}
              <div className="bg-white/[0.02] border-r border-purple-500/15 p-3">
                <p className="text-purple-300 font-extrabold text-xs px-2 pb-3">TO-DO List</p>
                {["Dashboard", "Todos", "Departments", "Plans", "Users", "Analytics"].map((item) => (
                  <div
                    key={item}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs mb-0.5 ${item === "Dashboard"
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-[#8b85a8]"
                      }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                    {item}
                  </div>
                ))}
              </div>

              {/* Main */}
              <div className="p-3">
                <p className="text-[10px] text-purple-400 font-semibold">Super Admin · TO-DO LIST</p>
                <p className="text-xs text-[#8b85a8] mb-3">Welcome back, Kevin</p>

                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {[
                    { label: "Total Users", val: "4,821", growth: "+18%" },
                    { label: "Departments", val: "32", growth: "+5%" },
                    { label: "Active Todos", val: "1,245", growth: "+11%" },
                    { label: "Revenue", val: "$12.5K", growth: "+22%" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-lg border border-purple-500/15 bg-white/[0.04] p-2">
                      <p className="text-[9px] text-[#8b85a8]">{s.label}</p>
                      <p className="text-sm font-bold text-white mt-0.5">{s.val}</p>
                      <p className="text-[9px] text-emerald-400 mt-0.5">{s.growth} vs last month</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-purple-500/15 bg-white/[0.03] p-2">
                  <p className="text-[9px] text-[#8b85a8] font-semibold uppercase tracking-wider mb-2">
                    Recent Todos
                  </p>
                  {recentTodos.map((t) => (
                    <div
                      key={t.name}
                      className="flex items-center justify-between py-1 border-b border-white/[0.04] last:border-0"
                    >
                      <span className="text-[10px] text-white">{t.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${t.statusColor}`}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUSTED BY ── */}
      {/* <div className="border-y border-purple-500/15 py-5 px-6">
        <div className="mx-auto max-w-7xl flex items-center gap-8 flex-wrap justify-center">
          <p className="text-xs text-[#8b85a8] whitespace-nowrap">Trusted by teams at</p>
          {["Acme Corp", "Nexus Labs", "Vertex AI", "Orbit SaaS", "BlueStack"].map((c) => (
            <span
              key={c}
              className="border border-purple-500/20 bg-white/[0.04] rounded-lg px-3 py-1.5 text-xs font-bold text-[#8b85a8]"
            >
              {c}
            </span>
          ))}
        </div>
      </div> */}

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <span className="inline-block border border-purple-500/25 bg-purple-500/10 text-purple-300 text-xs font-medium px-4 py-1.5 rounded-full mb-3">
              Features
            </span>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight">Everything You Need</h2>
            <p className="mt-3 text-[#8b85a8]">Built for modern teams and fast-growing businesses.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="
                  relative group rounded-2xl border border-purple-500/18 bg-[#12121e] p-7
                  hover:-translate-y-1 hover:border-purple-500/40
                  transition-all duration-300 overflow-hidden
                "
              >
                {/* Top shimmer on hover */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="w-11 h-11 rounded-xl bg-purple-500/15 flex items-center justify-center mb-5">
                  <Icon size={22} className="text-purple-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">{title}</h3>
                <p className="text-[#8b85a8] text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <div className="py-16 px-6 border-y border-purple-500/15">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {stats.map(({ num, label }) => (
            <div key={label}>
              <p className="text-4xl lg:text-5xl font-extrabold tracking-tight text-purple-400">{num}</p>
              <p className="mt-1.5 text-sm text-[#8b85a8]">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6 bg-[#0f0f1a]">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <span className="inline-block border border-purple-500/25 bg-purple-500/10 text-purple-300 text-xs font-medium px-4 py-1.5 rounded-full mb-3">
              Pricing
            </span>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight">Simple, Transparent Pricing</h2>
            <p className="mt-3 text-[#8b85a8]">No hidden fees. Scale as you grow.</p>
            {plansError && (
              <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 text-sm text-red-100">
                {plansError}
              </div>
            )}
          </div>

          {plansLoading ? (
            <div className="grid md:grid-cols-3 gap-5">
              {[1, 2, 3].map((index) => (
                <div key={index} className="rounded-2xl border border-purple-500/20 bg-[#12121e] p-8 animate-pulse">
                  <div className="h-6 w-28 rounded-full bg-white/10 mb-6" />
                  <div className="h-20 w-full rounded-2xl bg-white/5 mb-6" />
                  <div className="h-4 w-3/4 rounded-full bg-white/10 mb-3" />
                  <div className="h-4 w-1/2 rounded-full bg-white/10 mb-3" />
                  <div className="space-y-3 mt-8">
                    {[1, 2, 3, 4].map((item) => (
                      <div key={item} className="h-4 w-full rounded-full bg-white/10" />
                    ))}
                  </div>
                  <div className="mt-8 h-12 w-full rounded-xl bg-white/10" />
                </div>
              ))}
            </div>
          ) : publicPlans.length === 0 ? (
            <div className="rounded-2xl border border-purple-500/20 bg-[#12121e] p-12 text-center text-[#8b85a8]">
              <p className="text-xl font-semibold text-white mb-2">No active plans are available right now.</p>
              <p>Super admin can create or activate a plan in the dashboard to make it appear here.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-5 items-stretch">
              {plansToShow.map((plan) => {
                const planName = plan.name || plan._id || "Plan";
                const isSelected = selectedPlan === planName;
                return (
                  <div
                    key={plan._id ?? planName}
                    onClick={() => setSelectedPlan(planName)}
                    className={`relative rounded-2xl p-8 cursor-pointer transition-all duration-200 select-none flex flex-col justify-between h-full
                      ${isSelected
                        ? "border-2 border-purple-500 bg-purple-500/10 shadow-[0_0_30px_rgba(124,92,252,0.2)] -translate-y-1"
                        : "border border-purple-500/20 bg-[#12121e] hover:border-purple-500/50 hover:-translate-y-0.5"
                      }`}
                  >
                    {isSelected && (
                      <div className="absolute -top-3 right-4 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 size={11} />
                        Selected
                      </div>
                    )}

                    <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${isSelected ? "text-purple-300" : "text-[#8b85a8]"}`}>
                      {planName}
                    </p>

                    <p className="text-4xl font-extrabold tracking-tight">
                      {formatPlanPrice(plan.price)}
                    </p>
                    <p className="text-sm text-[#8b85a8] mt-3 mb-1">{formatPlanDuration(plan)}</p>
                    <p className="text-sm text-[#8b85a8] mb-5">{formatMaxUsers(plan.maxUsers)}</p>

                    <div className={`h-px mb-5 ${isSelected ? "bg-purple-500/40" : "bg-purple-500/15"}`} />

                    <div className="space-y-2.5 mb-6">
                      {((plan.features || []) as string[]).map((feature, featureIndex) => (
                        <div key={`${planName}-${featureIndex}`} className="flex items-start gap-2 text-sm text-[#8b85a8]">
                          <CheckCircle2 size={14} className={`shrink-0 mt-0.5 ${isSelected ? "text-purple-400" : "text-purple-500/60"}`} />
                          {feature}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); setShowTrialModal(true); }}
                      className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${isSelected
                          ? "bg-purple-600 text-white hover:bg-purple-500"
                          : "border border-purple-500/25 text-white hover:border-purple-400 hover:text-purple-300"
                        }`}
                    >
                      {isSelected ? `Continue with ${planName}` : "Choose Plan"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected plan summary */}

        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left — Text */}
            <div>
              <span className="inline-block border border-purple-500/25 bg-purple-500/10 text-purple-300 text-xs font-medium px-4 py-1.5 rounded-full mb-4">
                About Us
              </span>
              <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-6">
                Built by Teams,<br />
                <span className="bg-gradient-to-r from-purple-400 to-purple-200 bg-clip-text text-transparent">
                  For Teams
                </span>
              </h2>
              <p className="text-[#8b85a8] leading-relaxed mb-4">
                TO-DO LIST was born out of frustration with bloated project management tools that tried to do everything but did nothing well. We wanted something focused — role-based access, clean task management, real analytics.
              </p>
              <p className="text-[#8b85a8] leading-relaxed mb-8">
                Today, TO-DO LIST powers thousands of teams across 50+ countries. Our mission is simple: give every team member the right access to the right tools, no more, no less.
              </p>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Zap, title: "Fast by Default", desc: "Sub-100ms response times across all features." },
                  { icon: Heart, title: "Built with Care", desc: "Every pixel designed with the end user in mind." },
                  { icon: Shield, title: "Enterprise Security", desc: "SOC2 compliant, end-to-end encrypted data." },
                  { icon: Globe, title: "Global Scale", desc: "Deployed across 12 regions worldwide." },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-500/15 flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#f0ecff]">{title}</p>
                      <p className="text-xs text-[#8b85a8] mt-0.5 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Team cards */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-[#8b85a8] uppercase tracking-widest mb-5">Meet the Team</p>

              {[
                { name: "Sahil Narola", role: "CEO & Co-founder", initials: "SN", color: "bg-purple-500/20 text-purple-300" },
                { name: "Yash Dhameliya", role: "CTO & Co-founder", initials: "YD", color: "bg-indigo-500/20 text-indigo-300" },
                { name: "Kevin Prajapati", role: "Head of Design", initials: "KP", color: "bg-teal-500/20 text-teal-300" },
                { name: "Jay Bhuva", role: "Head of Engineering", initials: "JB", color: "bg-pink-500/20 text-pink-300" },
              ].map(({ name, role, initials, color }) => (
                <div
                  key={name}
                  className="flex items-center gap-4 rounded-2xl border border-purple-500/15 bg-[#12121e] px-5 py-4 hover:border-purple-500/40 transition-all"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${color}`}>
                    {initials}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#f0ecff]">{name}</p>
                    <p className="text-xs text-[#8b85a8]">{role}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-purple-500/30 bg-gradient-to-br from-purple-600/20 to-purple-900/10 p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-transparent pointer-events-none rounded-[2rem]" />
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight relative">Ready To Get Started?</h2>
          <p className="mt-4 text-[#8b85a8] text-lg relative">
            Join thousands of teams already using TO-DO.
          </p>
          <div className="mt-8 flex gap-4 justify-center flex-wrap relative">
            <Link
              onClick={() => setShowTrialModal(true)}
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-7 py-3.5 font-semibold text-white hover:bg-purple-500 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(124,92,252,0.35)] transition-all"
            >
              Start Free Trial
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      {/* ── FREE TRIAL MODAL ── */}
      {showTrialModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowTrialModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-purple-500/30 bg-[#0f0f1a] p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setShowTrialModal(false)}
              className="absolute top-4 right-4 text-[#8b85a8] hover:text-white transition-colors text-lg"
            >
              ✕
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-xs text-purple-300 font-semibold uppercase tracking-widest">
                14-Day Free Trial
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight mb-1">
              Start Your Free Trial
            </h2>
            <p className="text-sm text-[#8b85a8] mb-6">
              No credit card required. Cancel anytime.
            </p>

            {/* Form */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#8b85a8] mb-1.5 block">First Name</label>
                  <input
                    type="text"
                    placeholder="Kevin"
                    className="w-full bg-white/[0.05] border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#8b85a8] focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#8b85a8] mb-1.5 block">Last Name</label>
                  <input
                    type="text"
                    placeholder="Prajapati"
                    className="w-full bg-white/[0.05] border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#8b85a8] focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8b85a8] mb-1.5 block">Work Email</label>
                <input
                  type="email"
                  placeholder="kevin@company.com"
                  className="w-full bg-white/[0.05] border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#8b85a8] focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs text-[#8b85a8] mb-1.5 block">Organization Name</label>
                <input
                  type="text"
                  placeholder="Acme Corp"
                  className="w-full bg-white/[0.05] border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#8b85a8] focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs text-[#8b85a8] mb-1.5 block">Plan</label>
                <select
                  defaultValue="pro"
                  className="w-full bg-[#12121e] border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                >
                  <option value="starter">Starter — Free</option>
                  <option value="pro">Pro — $49/month</option>
                  <option value="enterprise">Enterprise — Custom</option>
                </select>
              </div>

              <Link
                href="/auth/register"
                onClick={() => setShowTrialModal(false)}
                className="block w-full text-center rounded-xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-500 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(124,92,252,0.35)] transition-all mt-2"
              >
                Start Free Trial →
              </Link>
            </div>

            {/* Footer note */}
            <p className="text-center text-xs text-[#8b85a8] mt-4">
              By signing up you agree to our{" "}
              <Link href="#" className="text-purple-400 hover:underline">Terms</Link>{" "}
              &{" "}
              <Link href="#" className="text-purple-400 hover:underline">Privacy Policy</Link>
            </p>
          </div>
        </div>
      )}
      {/* ── FOOTER ── */}
      <footer className="border-t border-purple-500/15 px-6 pt-14 pb-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-12">
            <div>
              <span className="font-extrabold text-xl tracking-tight">
                TO-<span className="text-purple-400">DO</span>
              </span>
              <p className="mt-3 text-sm text-[#8b85a8] leading-relaxed max-w-xs">
                Powerful role-based task management platform for teams, departments and organizations.
              </p>
            </div>

            {[
              { heading: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap"] },
              { heading: "Company", links: ["About", "Blog", "Careers", "Contact"] },
              { heading: "Legal", links: ["Privacy", "Terms", "Security", "Cookies"] },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">{heading}</h4>
                <div className="space-y-2">
                  {links.map((l) => (
                    <Link
                      key={l}
                      href="#"
                      className="block text-sm text-[#8b85a8] hover:text-purple-300 transition-colors"
                    >
                      {l}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-purple-500/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#8b85a8]">© 2026 TO-DO LIST. All rights reserved.</p>

          </div>
        </div>
      </footer>

    </main>
  );
}