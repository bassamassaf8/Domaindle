"use client";

import { useState } from "react";
import games from "./games.json";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // must match scripts/previews.mjs
const categories = ["All", ...Array.from(new Set(games.map((g) => g.category))).sort()];

export default function Games() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const q = query.trim().toLowerCase();
  const shown = games.filter(
    (g) =>
      (category === "All" || g.category === category) &&
      `${g.name} ${g.category} ${g.description}`.toLowerCase().includes(q)
  );

  return (
    <>
      <div className="sticky top-0 z-10 -mx-5 mb-8 bg-neutral-50/85 px-5 py-4 backdrop-blur dark:bg-neutral-950/85">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${games.length} games`}
          aria-label="Search games"
          className="w-full rounded-full border border-neutral-200 bg-white px-5 py-3 outline-none transition placeholder:text-neutral-400 focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:focus:border-neutral-600"
        />
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm transition ${
                category === c
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && (
        <p className="py-20 text-center text-neutral-500">No games match &ldquo;{query}&rdquo;.</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((g) => (
          <a
            key={g.url}
            href={g.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-lg hover:shadow-neutral-200/60 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:shadow-none"
          >
            <div className="aspect-[16/10] overflow-hidden border-b border-neutral-100 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static thumbnails */}
              <img
                src={`/previews/${slug(g.name)}.webp`}
                alt=""
                loading="lazy"
                width={600}
                height={375}
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-medium">{g.name}</h2>
                <span className="shrink-0 text-xs text-neutral-400">{g.category}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{g.description}</p>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
