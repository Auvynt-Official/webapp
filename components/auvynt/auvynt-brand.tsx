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
    <Image src="/logo.png" alt="Auvynt Logo" className={cn("h-6 w-auto", className)} />
  );
}
