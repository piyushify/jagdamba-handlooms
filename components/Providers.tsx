"use client";
import { ThemeProvider } from "next-themes";

// Follows the device theme by default; the toggle overrides it.
export default function Providers({ children }: { children: React.ReactNode }) {
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem>{children}</ThemeProvider>;
}
