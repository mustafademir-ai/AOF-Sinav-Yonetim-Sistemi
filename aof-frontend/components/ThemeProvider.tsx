"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
// Hatalı olan satırı sildik, tip tanımlarını doğrudan ana paketten alıyoruz:
import { type ThemeProviderProps } from "next-themes"; 

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}