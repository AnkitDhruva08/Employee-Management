import React from "react";

/**
 * EmployeeHub wordmark: original, custom-drawn monoline letterforms (not a font).
 * "employee" in ink, "hub" in brand orange. Geometry lives in /public/brand/*.svg too.
 * Grid: ascender 8, x-height 20, baseline 40, descender 50 (viewBox height 58).
 */
const EMPLOYEE = "M2.30 30H22.30A10 10 0 1 0 19.37 37.07 M32.10 40V27A7 7 0 0 1 46.10 27V40M46.10 27A7 7 0 0 1 60.10 27V40 M69.90 50V30A10 10 0 1 1 89.90 30A10 10 0 1 1 69.90 30 M99.70 8V35.5A4.5 4.5 0 0 0 104.20 40 M114.00 30A10 10 0 1 1 134.00 30A10 10 0 1 1 114.00 30 M143.80 20L153.80 38.5M163.80 20L149.40 50 M173.60 30H193.60A10 10 0 1 0 190.67 37.07 M203.40 30H223.40A10 10 0 1 0 220.47 37.07";
const HUB = "M234.70 8V40M234.70 29A9 9 0 0 1 252.70 29V40 M262.50 20V31A9 9 0 0 0 280.50 31V20M280.50 20V40 M290.30 8V30M290.30 30A10 10 0 1 0 310.30 30A10 10 0 1 0 290.30 30";
export const WORDMARK_WIDTH = 312.6;

const BrandWordmark: React.FC<{ height?: number; variant?: "light" | "dark"; className?: string }> = ({
  height = 20,
  variant = "light",
  className = "",
}) => (
  <svg
    viewBox={`0 0 ${WORDMARK_WIDTH} 58`}
    height={height}
    width={(height * WORDMARK_WIDTH) / 58}
    className={className}
    role="img"
    aria-label="EmployeeHub"
  >
    <g fill="none" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
      <path stroke={variant === "dark" ? "#FFFFFF" : "#171B2B"} d={EMPLOYEE} />
      <path stroke={variant === "dark" ? "#FF8A3D" : "#CC4309"} d={HUB} />
    </g>
  </svg>
);

export default BrandWordmark;
