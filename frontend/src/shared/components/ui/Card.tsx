import React from "react";

interface CardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** ember-orange line across the top */
  accent?: boolean;
}

/** Titled content section. */
const Card: React.FC<CardProps> = ({ title, description, actions, children, className = "", bodyClassName = "p-6", accent }) => (
  <section className={`card ${accent ? "brand-rule" : ""} ${className}`}>
    {(title || actions) && (
      <div className="card-header">
        <div className="min-w-0">
          {title && <h3 className="card-title">{title}</h3>}
          {description && <p className="mt-0.5 text-xs text-ink-500">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className={bodyClassName}>{children}</div>
  </section>
);

export default Card;
