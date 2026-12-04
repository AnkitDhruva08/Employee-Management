import React from "react";
import BrandMark from "@/shared/components/brand/BrandMark";

/** Full-area loading state with the brand mark. */
export const PageLoader: React.FC<{ label?: string; fullScreen?: boolean }> = ({ label = "Loading…", fullScreen = false }) => (
  <div className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? "h-screen bg-ink-50" : "py-24"}`}>
    <span className="relative">
      <span className="absolute inset-0 animate-ping rounded-2xl bg-brand-500/20" />
      <BrandMark size={44} className="relative" />
    </span>
    <p className="text-sm font-medium text-ink-500">{label}</p>
  </div>
);

/** Inline spinner for buttons / small areas. */
export const Spinner: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
  <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />
);

/** Grey placeholder blocks. */
export const Skeleton: React.FC<{ className?: string }> = ({ className = "h-4 w-full" }) => (
  <span className={`block animate-pulse rounded-lg bg-ink-100 ${className}`} />
);

export default PageLoader;
