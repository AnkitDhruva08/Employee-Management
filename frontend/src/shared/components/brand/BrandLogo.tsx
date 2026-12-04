import React from "react";
import { Link } from "react-router-dom";

/**
 * EmployeeHub brand mark - used on the landing page, auth pages and sidebar.
 * variant: "light" (dark text, for white backgrounds) | "dark" (white text)
 */
const sizes = {
  sm: { box: "w-8 h-8 text-sm rounded-xl", text: "text-lg" },
  md: { box: "w-10 h-10 text-base rounded-2xl", text: "text-2xl" },
  lg: { box: "w-12 h-12 text-lg rounded-2xl", text: "text-3xl" },
};

const BrandLogo = ({ variant = "light", size = "md", to = "/", showText = true, className = "" }: any) => {
  const s = sizes[size] || sizes.md;
  const content = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        className={`${s.box} bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-600/30`}
      >
        EH
      </span>
      {showText && (
        <span
          className={`${s.text} font-bold tracking-tight ${variant === "dark" ? "text-white" : "text-slate-900"}`}
        >
          Employee<span className={variant === "dark" ? "text-blue-400" : "text-blue-600"}>Hub</span>
        </span>
      )}
    </span>
  );
  return to ? <Link to={to}>{content}</Link> : content;
};

export default BrandLogo;
