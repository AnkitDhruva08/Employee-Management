import React from "react";
import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";

/**
 * EmployeeHub brand mark - used on the landing page, auth pages and sidebar.
 * variant: "light" (dark text, for white backgrounds) | "dark" (white text)
 */
const sizes = {
  sm: { px: 32, text: "text-lg" },
  md: { px: 40, text: "text-2xl" },
  lg: { px: 48, text: "text-3xl" },
};

const BrandLogo = ({ variant = "light", size = "md", to = "/", showText = true, className = "" }: any) => {
  const s = sizes[size] || sizes.md;
  const content = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BrandMark size={s.px} className="shrink-0 drop-shadow-md" />
      {showText && (
        <span
          className={`${s.text} font-bold tracking-tight ${variant === "dark" ? "text-white" : "text-ink-900"}`}
        >
          Employee<span className={variant === "dark" ? "bg-gradient-to-r from-brand-300 to-aqua-300 bg-clip-text text-transparent" : "text-gradient"}>Hub</span>
        </span>
      )}
    </span>
  );
  return to ? <Link to={to}>{content}</Link> : content;
};

export default BrandLogo;
