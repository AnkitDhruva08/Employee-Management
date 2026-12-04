import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface Crumb {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** small aqua label above the title, e.g. "People" */
  eyebrow?: string;
  breadcrumbs?: Crumb[];
  /** buttons on the right */
  actions?: React.ReactNode;
  /** leading visual (avatar, icon tile) */
  icon?: React.ReactNode;
  className?: string;
}

/** Standard page heading: every page starts with this. */
const PageHeader: React.FC<PageHeaderProps> = ({ title, description, eyebrow, breadcrumbs, actions, icon, className = "" }) => (
  <div className={`mb-7 flex flex-wrap items-end justify-between gap-4 ${className}`}>
    <div className="flex min-w-0 items-center gap-4">
      {icon}
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-1.5 flex flex-wrap items-center gap-1 text-xs font-medium text-ink-400">
            {breadcrumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight className="h-3 w-3" />}
                {c.to ? (
                  <Link to={c.to} className="hover:text-brand-700">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && !breadcrumbs && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h2 className="page-title truncate">{title}</h2>
        {description && <p className="page-subtitle max-w-2xl">{description}</p>}
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export default PageHeader;
