"use client";

import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TARGET_COUNTRIES } from "@/data/countries";
import { cn } from "@/lib/utils";

/** Form pieces shared by the matcher and the profile page: 44px chips, selects and the country picker. */

export const POPULAR_COUNTRIES: string[] = [
  "United Kingdom",
  "United States",
  "Canada",
  "Germany",
  "Netherlands",
  "France",
  "Ireland",
  "China",
];

/**
 * "Anywhere" plus popular destinations, the rest behind "More countries".
 * A country picked from the long list stays visible (and ticked) when folded.
 * An empty list means "Anywhere".
 */
export function CountryPicker({
  legend,
  value,
  onChange,
}: {
  legend: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [more, setMore] = useState(false);
  const visible = more
    ? [...POPULAR_COUNTRIES, ...TARGET_COUNTRIES.filter((c) => !POPULAR_COUNTRIES.includes(c))]
    : [...POPULAR_COUNTRIES, ...value.filter((c) => !POPULAR_COUNTRIES.includes(c))];
  const hidden = TARGET_COUNTRIES.length - visible.length;
  const toggle = (c: string) => onChange(value.includes(c) ? value.filter((x) => x !== c) : [...value, c]);

  return (
    <fieldset>
      <legend className="text-[15px] font-medium">{legend}</legend>
      <p className="mt-1 text-[13px] text-muted-foreground">Pick as many as you like.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip type="checkbox" name="anywhere" checked={value.length === 0} onChange={() => onChange([])} label="Anywhere" />
        {visible.map((c) => (
          <Chip key={c} type="checkbox" name="targetCountries" checked={value.includes(c)} onChange={() => toggle(c)} label={c} />
        ))}
      </div>
      <button
        type="button"
        aria-expanded={more}
        onClick={() => setMore((v) => !v)}
        className="mt-2 flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
      >
        {more ? "Fewer countries" : `More countries (${hidden})`}
        <ChevronDownIcon className={cn("size-4 transition-transform duration-150", more && "rotate-180")} strokeWidth={2} />
      </button>
    </fieldset>
  );
}

export function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[15px] font-medium">{label}</span>
      {children}
    </div>
  );
}

export function PickSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-11 text-base sm:h-10 sm:text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function Choices<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-medium">{legend}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={String(o.value)}
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            label={o.label}
          />
        ))}
      </div>
    </fieldset>
  );
}

/** A real radio/checkbox (keyboard and screen readers work as normal), drawn as a chip. */
export function Chip({
  type,
  name,
  checked,
  onChange,
  label,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label className="relative">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex h-11 cursor-pointer select-none items-center whitespace-nowrap rounded-full bg-background px-4 text-sm shadow-[0_0_0_1px_var(--input)] transition-[background-color,color,box-shadow,scale] duration-150 active:scale-[0.96] peer-checked:bg-primary peer-checked:font-medium peer-checked:text-primary-foreground peer-checked:shadow-none peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring">
        {label}
      </span>
    </label>
  );
}
