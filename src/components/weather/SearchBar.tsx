"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, Loader2, X } from "lucide-react";
import { searchLocations } from "@/lib/weather";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onLocationSelect: (lat: number, lon: number, name: string) => void;
}

export function SearchBar({ onLocationSelect }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 600); // 600ms debounce
    return () => clearTimeout(timer);
  }, [query]);

  const { data: results, isLoading } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchLocations(debouncedQuery),
    enabled: debouncedQuery.length > 2,
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full max-w-md" ref={containerRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search city (e.g. Seattle, WA)"
          className="pl-10 pr-10 h-11 bg-background/50 backdrop-blur-sm border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 transition-all"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        {query && (
          <button 
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-3 h-3 text-muted-foreground" />
          </button>
        )}
      </div>

      {isOpen && (query.length > 2) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-background border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {isLoading ? (
            <div className="p-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching...
            </div>
          ) : results && results.length > 0 ? (
            <ul className="max-h-60 overflow-y-auto">
              {results.map((result: any, i: number) => (
                <li key={i}>
                  <button
                    className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors flex flex-col gap-0.5"
                    onClick={() => {
                      onLocationSelect(result.lat, result.lon, result.name);
                      setQuery("");
                      setIsOpen(false);
                    }}
                  >
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{result.name}</span>
                    <span className="text-[10px] text-muted-foreground truncate opacity-70">{result.full_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-sm text-center text-muted-foreground">
              No locations found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
