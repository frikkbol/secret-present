import React from "react";

/**
 * Kept as a no-op export so existing imports remain valid.
 */
export function LiquidGlassFilterDefs() {
  return null;
}

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "light" | "dark" | "pill";
  interactive?: boolean;
  refract?: boolean;
}

export function LiquidGlass({
  children,
  variant = "dark",
  interactive = false,
  refract: _refract,
  className = "",
  ...rest
}: LiquidGlassProps) {
  void _refract;

  const variantClass =
    variant === "pill"
      ? "frosted-glass frosted-glass-pill"
      : variant === "light"
        ? "frosted-glass frosted-glass-light"
        : "frosted-glass frosted-glass-dark";

  return (
    <div
      className={`${variantClass}${interactive ? " frosted-glass-interactive" : ""}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {children}
    </div>
  );
}
