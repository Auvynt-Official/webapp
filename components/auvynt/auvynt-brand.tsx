import React from "react";
import Image from "next/image";
import { cn } from "cn";

export function AuvyntMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Image
      src="/logo.png"
      alt="Auvynt Logo"
      width={1254}
      height={1254}
      className={cn("h-9 w-9 object-contain", className)}
    />
  );
}
