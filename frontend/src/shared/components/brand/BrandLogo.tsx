import React from "react";
import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";
import BrandWordmark from "./BrandWordmark";

/**
 * EmployeeHub logo lockup: hub-E symbol + custom wordmark.
 * variant: "light" (for white backgrounds) | "dark" (for ink/dark backgrounds)
 */
const SIZES = {
  sm: { mark: 32, word: 26 },
  md: { mark: 40, word: 32 },
  lg: { mark: 48, word: 38 },
} as const;

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: keyof typeof SIZES;
  to?: string | null;
  showText?: boolean;
  className?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ variant = "light", size = "md", to = "/", showText = true, className = "" }) => {
  const s = SIZES[size] ?? SIZES.md;
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={s.mark} className="shrink-0 drop-shadow-sm" />
      {showText && <BrandWordmark height={s.word} variant={variant} className="translate-y-[1px]" />}
    </span>
  );
  return to ? (
    <Link to={to} aria-label="EmployeeHub home">
      {content}
    </Link>
  ) : (
    content
  );
};

export default BrandLogo;
