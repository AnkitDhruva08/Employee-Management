import React from "react";
import { Check } from "lucide-react";
import BrandLogo from "@/shared/components/brand/BrandLogo";

const benefits = [
  "One home for people, leave, attendance and events",
  "Boards, backlogs and sprints for every team",
  "Role-based access with clear approval trails",
];

/**
 * Split layout for authentication pages.
 * Left (lg+): .surface-hero brand panel. Right: white form card.
 */
const AuthLayout = ({ title, subtitle, children, footer, wide = false }: any) => (
  <div className="flex min-h-screen bg-ink-50">
    {/* Brand panel */}
    <aside className="surface-hero hidden w-[42%] max-w-xl lg:flex">
      <div className="relative z-10 flex w-full flex-col justify-between p-12">
        <BrandLogo variant="dark" size="md" />

        <div>
          <p className="eyebrow !text-aqua-300">People &amp; work, together</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Run your team with <span className="text-gradient">clarity</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink-300">
            EmployeeHub brings HR and day-to-day delivery into one calm workspace.
          </p>
          <ul className="mt-8 space-y-3.5">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm text-ink-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-aqua-500/20 ring-1 ring-inset ring-aqua-400/40">
                  <Check className="h-3 w-3 text-aqua-300" strokeWidth={3} />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-400">&copy; {new Date().getFullYear()} EmployeeHub</p>
      </div>
    </aside>

    {/* Form side */}
    <div className="flex flex-1 flex-col">
      <div className="px-6 py-6 sm:px-10 lg:hidden">
        <BrandLogo size="sm" />
      </div>
      <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6 lg:pt-10">
        <div className={`w-full ${wide ? "max-w-3xl" : "max-w-md"} animate-fade-in-up`}>
          <div className="mb-7">
            <h1 className="text-3xl font-bold tracking-tight text-ink-900">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-ink-500">{subtitle}</p>}
          </div>
          <div className="card brand-rule p-6 sm:p-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-500">{footer}</div>}
        </div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
