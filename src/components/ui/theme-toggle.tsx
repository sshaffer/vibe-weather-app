"use client";

import * as React from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch by only rendering after mounting
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" className="rounded-full">
        <Sun className="h-[1.2rem] w-[1.2rem] opacity-0" />
      </Button>
    );
  }

  const toggleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className="rounded-full transition-all duration-300"
      title={`Current theme: ${theme}. Click to cycle.`}
    >
      {theme === "light" && (
        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all text-amber-500" />
      )}
      {theme === "dark" && (
        <Moon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all text-blue-400" />
      )}
      {theme === "system" && (
        <Monitor className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all text-slate-500" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
