import { tools, plans, categories, privacy, speeds, Tool } from "./catalog";
export const groups = {
  plan: plans,
  category: categories,
  feature: ["دعم العربية", "واجهة API", "دعم MCP", "سياق 128K فأكثر"],
  privacy,
  speed: speeds,
};
export type Key = keyof typeof groups;
export const keys = Object.keys(groups) as Key[];
export const titles: Record<Key, string> = {
  plan: "نموذج الدفع",
  category: "التصنيف",
  feature: "القدرات",
  privacy: "الخصوصية",
  speed: "زمن الاستجابة",
};
export const views = ["الكل", "المفضلة", "السجل الحديث"];
export const sorts = [
  "الأكثر شهرة",
  "الاسم: أ – ي",
  "الأقل سعراً",
  "الأعلى سعراً",
];
export const empty = {
  q: "",
  exclude: "",
  plan: [] as string[],
  category: [] as string[],
  feature: [] as string[],
  privacy: [] as string[],
  speed: [] as string[],
  budget: "",
  view: 0,
  sort: 0,
};
export type Filters = typeof empty;
export function parse(search: string) {
  const p = new URLSearchParams(search);
  const f = { ...empty };
  for (const key of keys)
    f[key] = groups[key].filter((v) => p.getAll(key).includes(v));
  f.q = p.get("q") || "";
  f.exclude = p.get("exclude") || "";
  const b = p.get("budget");
  if (b && Number.isFinite(+b) && +b >= 0) f.budget = b;
  for (const k of ["sort", "view"] as const) {
    const i = Number(p.get(k));
    if ((k === "sort" ? sorts : views)[i]) f[k] = i;
  }
  return f;
}
export function serialize(f: Filters) {
  const p = new URLSearchParams();
  for (const [key, v] of Object.entries(f)) {
    if (Array.isArray(v)) v.forEach((x) => p.append(key, x));
    else if (v) p.set(key, String(v));
  }
  return p.toString();
}
function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[\u064B-\u065Fـ]/g, "");
}
export function matches(t: Tool, key: Key, v: string) {
  if (key !== "feature") return t[key] === v;
  return [t.arabic, t.api, t.mcp, /^(128K|131K|200K|1M)/.test(t.context)][
    groups.feature.indexOf(v)
  ];
}
export function filter(f: Filters, favorites: string[], recent: string[]) {
  const ids = f.view === 1 ? favorites : f.view === 2 ? recent : null;
  const header = tools.filter((t) => {
    const text = norm(
      [
        t.name,
        t.description,
        t.category,
        t.plan,
        t.privacy,
        t.id,
        ...groups.feature.filter((v) => matches(t, "feature", v)),
      ].join(" "),
    );
    return (
      (!ids || ids.includes(t.id)) &&
      norm(f.q)
        .trim()
        .split(/\s+/)
        .every((v) => text.includes(v)) &&
      !norm(f.exclude)
        .split(/[,،\n]/)
        .some((v) => v.trim() && text.includes(v.trim())) &&
      (f.budget === "" || (t.min !== null && t.min <= +f.budget))
    );
  });
  const pass = (t: Tool, k: Key) =>
    !f[k].length ||
    (k === "feature"
      ? f[k].every((v) => matches(t, k, v))
      : f[k].some((v) => matches(t, k, v)));
  const counts = Object.fromEntries(
    keys.flatMap((k) =>
      groups[k].map((v) => [
        v,
        header.filter(
          (t) =>
            matches(t, k, v) &&
            keys.every((other) =>
              other === k ? k !== "feature" || pass(t, k) : pass(t, other),
            ),
        ).length,
      ]),
    ),
  );
  const result = header
    .filter((t) => keys.every((k) => pass(t, k)))
    .sort((a, b) =>
      f.sort === 1
        ? a.name.localeCompare(b.name)
        : f.sort === 2
          ? (a.min ?? Infinity) - (b.min ?? Infinity)
          : f.sort === 3
            ? (b.min ?? -1) - (a.min ?? -1)
            : f.view === 2
              ? recent.indexOf(a.id) - recent.indexOf(b.id)
              : 0,
    );
  return {
    result,
    counts,
    alternatives: (header.length
      ? header
      : tools.filter((t) => !ids || ids.includes(t.id))
    ).slice(0, 3),
  };
}
