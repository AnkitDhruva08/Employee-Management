# EmployeeHub design system: "Ember & Aqua"

This is EmployeeHub's own visual language. Every screen follows it. When a page
needs something new, add it to `src/shared/components/ui` and reuse it; don't
style one-offs inline.

## Identity

| Token | What it is | Use for |
|-------|-----------|---------|
| `brand-*` (Ember orange, `brand-600` = `#CC4309`) | Primary | Primary buttons, links, focus rings, selected states |
| `aqua-*` (Aqua, `aqua-500` = `#0EAEB3`) | Accent | Eyebrows, active indicators, highlights (complements the orange) |
| `ink-*` (cool neutrals) | Neutral | All text (`ink-900` headings, `ink-700` body, `ink-500` secondary, `ink-400` muted), borders (`ink-200`), page background (`ink-50`), dark surfaces (`ink-950`) |
| `emerald` / `amber` / `red` / `violet` | Status only | Success, warning and danger, plus epics in the Work module |

* **Font:** Plus Jakarta Sans (UI) and JetBrains Mono (code/kbd).
* **Signature gradient:** `bg-brand-gradient` (ember orange → amber glow). Use it sparingly: the logo, avatars, the active nav icon, hero highlights.
* **Signature dark surface:** `.surface-hero`, an ink-950 surface with an ember and aqua glow and a fine grid. It's used for heroes (auth, landing, "Your work" banner).
* **Radius:** controls `rounded-xl`, cards `rounded-2xl`, heroes `rounded-3xl`.
* **Never** use the raw Tailwind `blue/indigo/sky/cyan/teal/slate/gray/neutral` names in new code. They are aliased to brand tokens only as a safety net.

## Page anatomy (mandatory)

```tsx
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, StatCard, Card, EmptyState, PageLoader } from "@/shared/components/ui";

<AppShell title="Leave requests">               {/* sidebar + top bar, auth guard */}
  <PageHeader
    eyebrow="People"                             {/* or breadcrumbs={[...]} */}
    title="Leave requests"
    description="Review and approve time off for your team."
    actions={<button className="btn-primary">…</button>}
  />
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">  {/* KPI row */}
    <StatCard label="Pending" value={4} icon={Clock} tone="amber" />
  </div>
  <Card title="All requests" className="mt-6" bodyClassName="p-0">
    <table className="table">…</table>
  </Card>
</AppShell>
```

* Never compose `Sidebar` and `Header` by hand. `AppShell` is the only frame. It fetches the sidebar links and user itself.
* Loading uses `<PageLoader />` inside the shell. Empty data uses `<EmptyState icon=… title=… />`.
* Spacing: sections are separated by `mt-6` / `gap-6`; KPI rows use `gap-4`.

## Components and classes

| Need | Use |
|------|-----|
| Buttons | `.btn-primary` (one per view), `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.btn-accent` (marketing only), plus `.btn-sm` and `.btn-icon` modifiers |
| Surfaces | `.card`, `.card-hover`, `<Card title actions accent>` |
| Forms | `.form-label`, `.form-input` (also on `select` / `textarea`), `.form-help`, `.form-error`, `<Input label …/>`, `<Field label>…</Field>` |
| Text | `.page-title`, `.page-subtitle`, `.eyebrow`, `.link`, `.text-gradient` |
| Status | `.badge-brand`, `.badge-aqua`, `.badge-green`, `.badge-amber`, `.badge-red`, `.badge-violet`, `.badge-slate` |
| Tables | `<table className="table">` inside `<Card bodyClassName="p-0">` |
| Tabs | `<Tabs items value onChange variant="underline" or "segmented" />` |
| Dialogs | `<Modal title footer>` (SweetAlert2 is themed for confirms) |
| KPIs | `<StatCard label value icon tone hint />` |

Charts use the palette in this order: `#CC4309` (brand), `#0EAEB3` (aqua), `#8B5CF6` (violet), `#F59E0B` (amber), `#10B981` (emerald) and `#EF4444` (red). Axes and grid lines use `#C9CFDC`, and chart text uses `#6A728B`.
