"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/icon";
import { titleFromSlug } from "@/lib/slug";

type Filter = {
  key: string;
  label: string;
  options: string[];
};

export function SiteNav({ filters }: { filters: Filter[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const onList = pathname === "/";

  function go(key: string, value: string) {
    const next = new URLSearchParams(onList ? searchParams.toString() : "");
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.push(query ? `/?${query}` : "/");
  }

  return (
    <header className="bg-white print:hidden">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="rex recipes">
          <Image
            src="/recipe-design/logo-rex-recipes.svg"
            width={191.144}
            height={36.624}
            alt="rex recipes"
            unoptimized
          />
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-4 font-outfit text-base text-black lg:flex"
        >
          <Link href="/" className="px-1 py-1">
            Recipes
          </Link>
          {filters.map((filter) => (
            <label
              key={filter.key}
              className="relative flex items-center gap-2 py-1 pr-1"
            >
              <span>{filter.label}</span>
              <Icon
                icon="fa-solid fa-chevron-down"
                className="size-2.5"
                aria-hidden
              />
              <select
                aria-label={filter.label}
                className="absolute inset-0 cursor-pointer opacity-0"
                value={onList ? (searchParams.get(filter.key) ?? "") : ""}
                onChange={(event) => go(filter.key, event.target.value)}
              >
                <option value="">Any {filter.label.toLowerCase()}</option>
                {filter.options.map((option) => (
                  <option key={option} value={option}>
                    {titleFromSlug(option)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <form
            action="/"
            method="get"
            className="hidden h-8 w-[195px] items-center gap-2.5 rounded border border-[#1b0e0e33] bg-[#f0e3e366] px-4 sm:flex"
          >
            <Icon
              icon="fa-solid fa-magnifying-glass"
              className="size-3 shrink-0"
              aria-hidden
            />
            <input
              type="search"
              name="q"
              placeholder="Search for a recipe"
              defaultValue={onList ? (searchParams.get("q") ?? "") : ""}
              className="w-full bg-transparent font-recipe text-xs text-black outline-none placeholder:text-black"
            />
          </form>
          <Link
            href="/editor"
            className="flex h-8 items-center rounded bg-rex px-2 font-outfit text-base text-white"
          >
            + Add Recipe
          </Link>
        </div>
      </div>
    </header>
  );
}
