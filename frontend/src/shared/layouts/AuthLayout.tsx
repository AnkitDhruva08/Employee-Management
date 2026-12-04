import React from "react";
import { CheckCircle2 } from "lucide-react";
import BrandLogo from "@/shared/components/brand/BrandLogo";

const highlights = [
  "Employees, roles & documents in one place",
  "Leave approvals with HR → Admin workflow",
  "Projects, Kanban boards & bug tracking",
  "Real-time notifications powered by Kafka",
];

/**
 * Split-screen layout for authentication pages, styled like the landing hero.
 * Left: form card. Right (lg+): dark brand panel.
 */
const AuthLayout = ({ title, subtitle, children, footer, wide = false }: any) => (
  <div className="min-h-screen flex bg-slate-50">
    {/* Form side */}
    <div className="flex-1 flex flex-col">
      <div className="px-6 sm:px-10 py-6">
        <BrandLogo size="sm" />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-10">
        <div className={`w-full ${wide ? "max-w-3xl" : "max-w-md"} animate-fade-in-up`}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <div className="card p-6 sm:p-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
        </div>
      </div>
    </div>

    {/* Brand side */}
    <aside className="hidden lg:flex w-[44%] max-w-2xl relative overflow-hidden bg-slate-900 text-white">
      <div className="absolute inset-0 brand-gradient" />
      <div className="absolute inset-0 grid-pattern" />
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-600/30 blur-3xl hero-blob" />
      <div className="absolute -bottom-32 -left-16 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl hero-blob delay-animation" />

      <div className="relative z-10 flex flex-col justify-between p-12 w-full">
        <div className="inline-flex self-start items-center gap-2 rounded-full bg-blue-500/15 px-4 py-1.5 text-sm font-medium text-blue-300 ring-1 ring-inset ring-blue-400/20">
          Modern Employee Management
        </div>

        <div>
          <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Manage your team with <span className="text-blue-400">clarity &amp; ease</span>
          </h2>
          <p className="mt-5 text-lg text-slate-300 leading-relaxed max-w-md">
            A complete HR platform for employees, attendance, leaves, tasks and projects — all in one dashboard.
          </p>
          <ul className="mt-8 space-y-3">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-3 text-slate-200">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center font-bold">AM</div>
            <div>
              <div className="font-semibold">Ankit Mishra</div>
              <div className="text-sm text-blue-300">Senior Developer • Present</div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            {[["18", "Leaves left"], ["7", "Active tasks"], ["96%", "Attendance"]].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/5 py-3">
                <div className="text-2xl font-bold text-blue-400">{n}</div>
                <div className="text-xs text-slate-400 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  </div>
);

export default AuthLayout;
