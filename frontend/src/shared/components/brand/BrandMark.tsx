import React, { useId } from "react";

/**
 * EmployeeHub logo mark (original design).
 * An "E" formed by a hub network: a vertical spine with three arms ending in
 * nodes - people connected through one platform. The middle node is the "hub".
 */
const BrandMark: React.FC<{ size?: number; className?: string; mono?: boolean }> = ({ size = 40, className = "", mono = false }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="EmployeeHub logo">
      <defs>
        <linearGradient id={`eh-bg-${id}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2F44F2" />
          <stop offset="1" stopColor="#0EAEB3" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={mono ? "currentColor" : `url(#eh-bg-${id})`} />
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M20 17v30" />
        <path d="M20 17h17" />
        <path d="M20 32h11" />
        <path d="M20 47h17" />
      </g>
      <circle cx="43" cy="17" r="5" fill="#fff" />
      <circle cx="43" cy="47" r="5" fill="#fff" />
      <circle cx="38" cy="32" r="6" fill={mono ? "#fff" : "#0EAEB3"} stroke="#fff" strokeWidth="3.5" />
    </svg>
  );
};

export default BrandMark;
