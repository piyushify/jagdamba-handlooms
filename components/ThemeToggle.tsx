"use client";
import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
import { useHydrated } from "@/lib/store";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const ready = useHydrated();
  const dark = ready && resolvedTheme === "dark";
  return (
    <button onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface hover:border-ink">
      {ready ? (dark ? <FiSun size={18} /> : <FiMoon size={18} />) : <span className="h-[18px] w-[18px]" />}
    </button>
  );
}
