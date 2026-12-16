import React from "react";
import { cn } from "cn";

export function AuvyntMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const strokeMain = inverted ? "#ffffff" : "currentColor";
  const accentGreen = "#63dc38";

  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-8 shrink-0", className)}
    >
      <path
        d="M5 24.5C9.2 14.2 13.8 5.2 18.2 3.2C20.5 2.1 22.4 3.5 23.6 6.4L30.2 24.5"
        stroke={strokeMain}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.2 19.2C8.8 14.5 16.4 13.2 23.2 16.4C26.4 17.9 29.8 16.5 32.8 10.6"
        stroke={accentGreen}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M11.6 18.5C14.8 15.2 19.6 14.6 24.8 17.2"
        stroke={strokeMain}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
