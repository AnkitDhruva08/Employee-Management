import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bug,
  CalendarCheck,
  CalendarDays,
  Check,
  Clock,
  KanbanSquare,
  Layers,
  ListChecks,
  Menu,
  PartyPopper,
  Rocket,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import BrandLogo from "@/shared/components/brand/BrandLogo";

const navItems = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Why EmployeeHub", href: "#why" },
];

const hrFeatures = [
  { icon: Users, title: "Employees", desc: "Profiles, roles, documents and org structure in one searchable directory." },
  { icon: CalendarCheck, title: "Leave", desc: "Balances, requests and approvals that follow your own policy." },
  { icon: Clock, title: "Attendance", desc: "Clock in and out, review timesheets and spot patterns early." },
  { icon: PartyPopper, title: "Holidays & events", desc: "A shared calendar so everyone knows what is coming up." },
];

const workFeatures = [
  { icon: KanbanSquare, title: "Scrum & Kanban boards", desc: "Drag issues across columns with limits and swimlanes." },
  { icon: ListChecks, title: "Backlog & sprints", desc: "Plan sprints, rank the backlog and track what is committed." },
  { icon: Bug, title: "Issues", desc: "Stories, tasks and bugs with owners, priorities and comments." },
  { icon: Rocket, title: "Releases", desc: "Group finished work into versions and see what shipped when." },
  { icon: BarChart3, title: "Reports", desc: "Burndown, velocity and workload views for honest retros." },
  { icon: Layers, title: "Epics & projects", desc: "Break big goals into epics and keep every project in view." },
];

const steps = [
  { n: "01", title: "Set up your company", desc: "Register, add your team and choose the roles that fit how you work." },
  { n: "02", title: "Bring people and projects in", desc: "Import employees, create projects and invite teammates to boards." },
  { n: "03", title: "Run the day from one place", desc: "Approve leave, plan sprints and follow progress without switching tools." },
];

const proof = [
  { value: "2 modules", label: "HR and Work, one login" },
  { value: "4 roles", label: "Admin, HR, manager, employee" },
  { value: "Real time", label: "Notifications as things change" },
  { value: "Your data", label: "Scoped to your company" },
];

const SectionHead = ({ eyebrow, title, desc }: { eyebrow: string; title: React.ReactNode; desc?: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="eyebrow">{eyebrow}</p>
    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">{title}</h2>
    {desc && <p className="mt-4 text-ink-500">{desc}</p>}
  </div>
);

const FeatureCard = ({ icon: Icon, title, desc }: any) => (
  <div className="card-hover p-6">
    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-600/10">
      <Icon className="h-5 w-5" />
    </span>
    <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
    <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{desc}</p>
  </div>
);

/** Product preview built from divs, no screenshots. */
const ProductPreview = () => {
  const cols = [
    { name: "To do", tone: "bg-ink-400", cards: [["Design review", "bg-violet-500"], ["Update leave policy", "bg-brand-500"]] },
    { name: "In progress", tone: "bg-brand-500", cards: [["Sprint planning board", "bg-brand-500"], ["Fix export bug", "bg-red-500"], ["Onboarding flow", "bg-violet-500"]] },
    { name: "Done", tone: "bg-emerald-500", cards: [["Release 1.4 notes", "bg-aqua-500"], ["Holiday calendar", "bg-aqua-500"]] },
  ];
  const stats = [["24", "Employees"], ["3", "Pending leave"], ["12", "Open issues"]];
  return (
    <div className="relative mx-auto mt-14 max-w-5xl">
      <div className="absolute -inset-4 rounded-[2rem] bg-brand-gradient opacity-25 blur-2xl" aria-hidden />
      <div className="relative flex overflow-hidden rounded-3xl border border-white/10 bg-ink-900 shadow-2xl ring-1 ring-white/10">
        {/* mini sidebar */}
        <div className="hidden w-48 shrink-0 flex-col gap-1 bg-ink-950 p-4 sm:flex">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-6 w-6 rounded-lg bg-brand-gradient" />
            <span className="h-2.5 w-20 rounded-full bg-white/20" />
          </div>
          {["Dashboard", "Employees", "Leave", "Boards", "Backlog", "Reports"].map((l, i) => (
            <div
              key={l}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium ${
                i === 3 ? "bg-brand-600/20 text-white" : "text-ink-400"
              }`}
            >
              <span className={`h-3.5 w-3.5 rounded ${i === 3 ? "bg-brand-gradient" : "bg-ink-700/70"}`} />
              {l}
            </div>
          ))}
        </div>
        {/* main */}
        <div className="min-w-0 flex-1 bg-ink-50 p-4 text-left sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-aqua-600">Work</p>
              <p className="text-base font-bold text-ink-900">Sprint 12 board</p>
            </div>
            <span className="badge-brand">Active sprint</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {stats.map(([v, l]) => (
              <div key={l} className="rounded-xl border border-ink-200/80 bg-white p-3 shadow-card">
                <p className="text-xl font-bold text-ink-900">{v}</p>
                <p className="text-[11px] text-ink-500">{l}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {cols.map((c) => (
              <div key={c.name} className="rounded-xl bg-ink-100 p-2.5">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-ink-600">
                  <span className={`h-2 w-2 rounded-full ${c.tone}`} />
                  {c.name}
                </div>
                <div className="space-y-2">
                  {c.cards.map(([t, bar]) => (
                    <div key={t} className="rounded-lg border border-ink-200/80 bg-white p-2.5 shadow-card">
                      <p className="text-[11px] font-semibold leading-snug text-ink-800">{t}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className={`h-1.5 w-8 rounded-full ${bar}`} />
                        <span className="h-4 w-4 rounded-full bg-brand-gradient" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const HomePage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans text-ink-800">
      {/* Hero */}
      <header className="surface-hero">
        <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <BrandLogo variant="dark" size="md" />
          <div className="hidden items-center gap-8 md:flex">
            {navItems.map((n) => (
              <a key={n.href} href={n.href} className="text-sm font-medium text-ink-300 transition hover:text-white">
                {n.label}
              </a>
            ))}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <Link to="/login" className="btn text-ink-200 hover:bg-white/10 hover:text-white">
              Log in
            </Link>
            <Link to="/register" className="btn-accent">
              Get started
            </Link>
          </div>
          <button
            className="rounded-xl p-2 text-white hover:bg-white/10 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>
        {mobileMenuOpen && (
          <div className="relative z-20 mx-6 mb-4 space-y-1 rounded-2xl border border-white/10 bg-ink-900 p-4 md:hidden">
            {navItems.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-base font-medium text-ink-200"
              >
                {n.label}
              </a>
            ))}
            <Link to="/login" className="block py-2 text-base font-medium text-ink-200">
              Log in
            </Link>
            <Link to="/register" className="btn-accent mt-3 w-full">
              Get started
            </Link>
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-12 text-center md:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-aqua-300">
            <span className="h-1.5 w-1.5 rounded-full bg-aqua-400" /> HR and project work in one workspace
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            Your people and your projects, <span className="text-gradient">finally in sync</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-300">
            EmployeeHub pairs everyday HR, from leave to attendance, with Scrum and Kanban boards, so managing a team
            never means juggling five tools.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="btn-accent px-7 py-3.5 text-base">
              Start free <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="btn border border-white/15 px-7 py-3.5 text-base text-white hover:bg-white/10"
            >
              Explore features
            </a>
          </div>
          <ProductPreview />
        </div>
      </header>

      {/* Features */}
      <section id="features" className="bg-ink-50 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHead
            eyebrow="Everything in one hub"
            title={<>Two modules, <span className="text-gradient">one workspace</span></>}
            desc="Start with the HR basics, then plan and ship work in the same place your team already lives."
          />

          <div className="mt-14">
            <div className="mb-5 flex items-center gap-3">
              <span className="badge-aqua">HR</span>
              <h3 className="text-lg font-bold text-ink-900">Look after your people</h3>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {hrFeatures.map((f) => (
                <FeatureCard key={f.title} {...f} />
              ))}
            </div>
          </div>

          <div className="mt-12">
            <div className="mb-5 flex items-center gap-3">
              <span className="badge-brand">Work</span>
              <h3 className="text-lg font-bold text-ink-900">Deliver the work</h3>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {workFeatures.map((f) => (
                <FeatureCard key={f.title} {...f} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHead eyebrow="How it works" title="Up and running in three steps" />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="card relative p-7">
                <span className="text-gradient text-4xl font-extrabold">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proof strip */}
      <section id="why" className="surface-hero py-16">
        <div className="relative z-10 mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p) => (
            <div key={p.value} className="text-center">
              <p className="text-gradient text-3xl font-extrabold md:text-4xl">{p.value}</p>
              <p className="mt-2 text-sm text-ink-300">{p.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-ink-50 py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Built for teams</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">
              Clear ownership, calm workflows
            </h2>
            <p className="mt-4 text-ink-500">
              Every request, issue and release has an owner and a trail, so nothing depends on someone remembering.
            </p>
          </div>
          <ul className="space-y-4">
            {[
              [ShieldCheck, "Role-based access", "Admins, HR, managers and employees each see what they need."],
              [CalendarDays, "Approvals that flow", "Leave requests move from employee to HR to admin with status at every step."],
              [BarChart3, "Honest reporting", "Burndown and workload views built from the work itself."],
            ].map(([Icon, t, d]: any) => (
              <li key={t} className="card flex gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aqua-50 text-aqua-600">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold text-ink-900">{t}</p>
                  <p className="mt-1 text-sm text-ink-500">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-white px-6 py-16 md:py-20">
        <div className="surface-hero mx-auto max-w-5xl rounded-3xl px-8 py-14 text-center">
          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Ready to bring your team <span className="text-gradient">into one hub</span>?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-ink-300">
              Register your company in minutes and invite your first teammates today.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/register" className="btn-accent px-7 py-3.5 text-base">
                Create your workspace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn border border-white/15 px-7 py-3.5 text-base text-white hover:bg-white/10">
                I already have an account
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-300">
              {["HR and Work modules", "Role-based access", "Set up in minutes"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-aqua-400" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink-950 text-ink-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
          <BrandLogo variant="dark" size="sm" />
          <div className="flex items-center gap-6 text-sm">
            {navItems.map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-white">
                {n.label}
              </a>
            ))}
            <Link to="/login" className="transition hover:text-white">Log in</Link>
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} EmployeeHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
