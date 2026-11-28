"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";
import { CityCombobox } from "@/components/shared/CityCombobox";
import { OptionsCombobox } from "@/components/shared/OptionsCombobox";
import { VoiceSearchButton } from "@/components/shared/VoiceSearchButton";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "", label: "All" },
  { value: "jobs", label: "Jobs" },
  { value: "candidates", label: "Talent" },
  { value: "companies", label: "Companies" },
  { value: "marketplace", label: "Business" },
  { value: "learning Hub", label: "Learning" },
];

export function DiscoverySearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");

  const countryOptions = useMemo(
    () => [
      { value: "", label: "All countries" },
      ...COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
    ],
    []
  );

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (country && country !== "all") params.set("country", country);
    if (city) params.set("city", city);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div className="border-b border-border/40 bg-background">
      <div className="mx-auto max-w-6xl px-3 sm:px-4 lg:px-5 py-3">
        <form
          onSubmit={onSubmit}
          className={cn(
            "flex flex-col lg:flex-row lg:items-stretch gap-2",
            "rounded-xl border border-border/50 bg-card p-2 shadow-sm"
          )}
        >
          {/* Keyword — distinct search box */}
          <div className="relative flex-1 min-w-0">
            <div className="flex items-center h-11 rounded-lg border border-border/70 bg-muted/40 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition">
              <Search className="ml-3 h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="What are you looking for?"
                className="w-full h-full bg-transparent border-0 pl-2.5 pr-10 text-sm focus:outline-none focus:ring-0"
                aria-label="Search"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <VoiceSearchButton onResult={(text) => setQ(text)} className="h-8 w-8" />
              </div>
            </div>
          </div>

          <div className="lg:w-[9rem] shrink-0">
            <OptionsCombobox
              id="discovery-category"
              value={category}
              onChange={setCategory}
              options={CATEGORIES}
              placeholder="All"
              size="md"
              searchable={false}
              className="w-full"
            />
          </div>

          <div className="lg:w-[11rem] shrink-0">
            <OptionsCombobox
              id="discovery-country"
              value={country}
              onChange={(v) => {
                setCountry(v);
                setCity("");
              }}
              options={countryOptions}
              placeholder="All countries"
              size="md"
              searchable
              className="w-full"
            />
          </div>

          <div className="lg:w-[11rem] shrink-0">
            <CityCombobox
              id="discovery-city"
              country={country}
              value={city}
              onChange={setCity}
              size="md"
              allowEmpty
              placeholder="All cities"
              className="w-full"
            />
          </div>

          <button
            type="submit"
            className="h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition shrink-0"
          >
            Search
          </button>
        </form>
      </div>
    </div>
  );
}
