"use client";

import { useTheme } from "next-themes";
import { motion } from "framer-motion";

export function DarkModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle dark mode"
      className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 ${
        isDark ? "bg-neutral-800" : "bg-neutral-300"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] shadow"
        animate={{ x: isDark ? 28 : 2 }}
      >
        {isDark ? "🌙" : "☀️"}
      </motion.span>
    </button>
  );
}
