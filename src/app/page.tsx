"use client";
import { useState, useEffect, useRef } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Bookmark,
  History,
  SlidersHorizontal,
  Menu,
  LayoutGrid,
  List,
  X,
  Scale,
  TrendingUp,
  Moon,
  Sun,
  RotateCcw,
  Check,
  SearchX,
} from "lucide-react";
import { tools, Tool, categories } from "@/catalog";
import {
  empty,
  filter,
  Filters,
  groups,
  keys,
  parse,
  serialize,
  sorts,
  titles,
  views,
} from "@/filter";
import {
  Brand,
  Card,
  Comparison,
  Logo,
  Modal,
  Preview,
  base,
} from "@/components";
const byId = (id: string) => tools.find((t) => t.id === id)!;
function load(key: string): string[] {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(a) ? a.filter((id) => byId(id)) : [];
  } catch {
    return [];
  }
}
function save(key: string, value: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
const toggle = (a: string[], x: string) =>
  a.includes(x) ? a.filter((v) => v !== x) : [...a, x];
type Panel =
  "filters" | "compare" | "categories" | "about" | "menu" | "preview" | "";
export default function Home() {
  const [f, set] = useState<Filters>(empty),
    [fav, setFav] = useState<string[]>([]),
    [recent, setRecent] = useState<string[]>([]),
    [compare, setCompare] = useState<string[]>([]),
    [panel, setPanel] = useState<Panel>(""),
    [tool, setTool] = useState(tools[0]),
    [list, setList] = useState(false),
    [limit, setLimit] = useState(12),
    [dark, setDark] = useState(false),
    [warning, warn] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    main = useRef<HTMLElement>(null);
  useEffect(() => {
    const read = () => {
      set(parse(location.search));
      setLimit(12);
      setPanel("");
    };
    read();
    setFav(load("amar-fav"));
    setRecent(load("amar-history"));
    try {
      setDark(localStorage.getItem("amar-mode") === "dark");
    } catch {}
    const focus = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("popstate", read);
    window.addEventListener("keydown", focus);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("keydown", focus);
    };
  }, []);
  function update(p: Partial<Filters>, push = false) {
    const n = { ...f, ...p };
    set(n);
    setLimit(12);
    const query = serialize(n);
    window.history[push ? "pushState" : "replaceState"](
      null,
      "",
      location.pathname + (query ? "?" + query : ""),
    );
  }
  function browse(p: Partial<Filters> = {}) {
    update({ ...empty, ...p }, true);
    setPanel("");
    main.current?.scrollIntoView({ behavior: "smooth" });
  }
  function open(t: Tool) {
    const next = [t.id, ...recent.filter((id) => id !== t.id)].slice(0, 20);
    save("amar-history", next);
    setRecent(next);
    setTool(t);
    setPanel("preview");
  }
  function add(id: string) {
    if (!compare.includes(id) && compare.length === 4) {
      warn(true);
      return;
    }
    warn(false);
    setCompare(toggle(compare, id));
  }
  function mark(id: string) {
    const next = toggle(fav, id);
    setFav(next);
    save("amar-fav", next);
  }
  const { result, counts, alternatives } = filter(f, fav, recent);
  const selected = compare.map(byId);
  const number = keys.reduce(
    (s, k) => s + f[k].length,
    Number(!!f.exclude) + Number(!!f.budget),
  );
  const reset = () => update({ ...empty, view: f.view });
  const close = () => {
    setPanel("");
    warn(false);
  };
  const filters = (
    <>
      <div className="row filtertop">
        <h2>
          <SlidersHorizontal size={19} />
          الفلاتر
        </h2>
        <button onClick={reset}>
          <RotateCcw size={14} />
          إعادة ضبط
        </button>
      </div>
      {keys.map((k) => (
        <details
          key={k}
          open={k === "plan" || k === "category" || !!f[k].length}
        >
          <summary>
            {titles[k]}
            <ChevronUp size={16} />
          </summary>
          {groups[k].map((v) => (
            <label className="check" key={v}>
              <input
                type="checkbox"
                checked={f[k].includes(v)}
                onChange={() => update({ [k]: toggle(f[k], v) })}
              />
              <i>
                <Check size={13} />
              </i>
              {v}
              <small>{counts[v]}</small>
            </label>
          ))}
        </details>
      ))}
      <label className="field">
        أقصى اشتراك شهري ($)
        <input
          type="number"
          min="0"
          placeholder="دون حد"
          value={f.budget}
          onChange={(e) =>
            update({
              budget: e.target.value
                ? String(Math.max(0, +e.target.value))
                : "",
            })
          }
        />
      </label>
      <label className="field">
        استبعاد كلمات
        <input
          placeholder="مثال: صور، فيديو"
          value={f.exclude}
          onChange={(e) => update({ exclude: e.target.value })}
        />
      </label>
    </>
  );
  const nav = (
    <>
      <button className={!f.view ? "current" : ""} onClick={() => browse()}>
        دليل الأدوات
      </button>
      <button onClick={() => setPanel("categories")}>
        التصنيفات <ChevronDown size={15} />
      </button>
      <button onClick={() => setPanel("compare")}>
        المقارنة{compare.length > 0 && ` (${compare.length})`}
      </button>
      <button onClick={() => setPanel("about")}>حول الدليل</button>
    </>
  );
  return (
    <div className={dark ? "site dark" : "site"}>
      <header>
        <div className="wrap row">
          <button
            className="mobile"
            aria-label="القائمة"
            onClick={() => setPanel("menu")}
          >
            <Menu />
          </button>
          <a href={`${base}/`} aria-label="AMAROV007-AI">
            <Brand />
          </a>
          <nav>{nav}</nav>
          <div className="actions">
            <button
              className={"outline " + (f.view === 1 ? "active" : "")}
              aria-label="المفضلة"
              onClick={() => browse({ view: f.view === 1 ? 0 : 1 })}
            >
              <Bookmark size={18} />
              <span>المفضلة</span>
              {fav.length > 0 && fav.length}
            </button>
            <button
              className={f.view === 2 ? "active" : ""}
              title="السجل الحديث"
              aria-label="السجل الحديث"
              onClick={() => browse({ view: f.view === 2 ? 0 : 2 })}
            >
              <History size={21} />
            </button>
            <button
              title="تبديل المظهر"
              aria-label="تبديل المظهر"
              onClick={() => {
                setDark(!dark);
                try {
                  localStorage.setItem("amar-mode", dark ? "light" : "dark");
                } catch {}
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <section className="hero">
        <div
          className="art"
          style={{ backgroundImage: `url(${base}/atlas.webp)` }}
        />
        <div className="wrap relative">
          <div className="intro">
            <h1>
              دليل أدوات <em>الذكاء الاصطناعي</em>
            </h1>
            <p>
              استكشف وقارن بين <b>{tools.length}</b> أداة ذكاء اصطناعي، واختر
              الأنسب لاحتياجاتك.
            </p>
            <div className="search">
              <Search size={23} />
              <input
                ref={input}
                aria-label="البحث في الدليل"
                placeholder="ابحث عن أداة، تصنيف، أو مهمة..."
                value={f.q}
                onChange={(e) => update({ q: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter")
                    main.current?.scrollIntoView({ behavior: "smooth" });
                }}
              />
              {f.q ? (
                <button
                  aria-label="مسح البحث"
                  onClick={() => update({ q: "" })}
                >
                  <X />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
            <div className="trends">
              <TrendingUp size={17} />
              الأكثر بحثاً:
              {["ChatGPT", "توليد الصور", "البرمجة", "الفيديو"].map((v) => (
                <button
                  key={v}
                  onClick={() =>
                    browse(
                      categories.includes(v) ? { category: [v] } : { q: v },
                    )
                  }
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <main ref={main} className="wrap">
        <aside>{filters}</aside>
        <section className="results">
          <div className="toolbar row">
            <h2 aria-live="polite">
              {f.view
                ? views[f.view]
                : number || f.q
                  ? "نتائج البحث"
                  : "جميع الأدوات"}
              <span>{result.length}</span>
            </h2>
            <div className="controls">
              <button
                className="mobile outline"
                onClick={() => setPanel("filters")}
              >
                <SlidersHorizontal size={16} /> الفلاتر {number || ""}
              </button>
              <label className="sort">
                <span>ترتيب حسب:</span>
                <select
                  aria-label="ترتيب حسب"
                  value={f.sort}
                  onChange={(e) => update({ sort: +e.target.value })}
                >
                  {sorts.map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>
              <div className="switch">
                <button
                  aria-label="عرض شبكي"
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  aria-label="عرض قائمة"
                  aria-pressed={list}
                  onClick={() => setList(true)}
                >
                  <List size={19} />
                </button>
              </div>
            </div>
          </div>
          {(!!number || !!f.view || !!f.q) && (
            <div className="applied">
              {!!f.view && (
                <button onClick={() => browse()}>
                  جميع الأدوات <X size={14} />
                </button>
              )}
              {keys.map((k) =>
                f[k].map((v) => (
                  <button
                    key={v}
                    onClick={() => update({ [k]: toggle(f[k], v) })}
                  >
                    {v} <X size={14} />
                  </button>
                )),
              )}
              {!!f.q && (
                <button onClick={() => update({ q: "" })}>
                  {f.q} <X size={14} />
                </button>
              )}
              {!!f.budget && (
                <button onClick={() => update({ budget: "" })}>
                  حتى ${f.budget}
                  <X size={14} />
                </button>
              )}
              {!!f.exclude && (
                <button onClick={() => update({ exclude: "" })}>
                  استبعاد: {f.exclude}
                  <X size={14} />
                </button>
              )}
              {f.view === 2 && !!recent.length && (
                <button
                  onClick={() => {
                    save("amar-history", []);
                    setRecent([]);
                  }}
                >
                  مسح السجل
                </button>
              )}
            </div>
          )}
          <div className={"cards " + (list ? "list" : "")}>
            {result.slice(0, limit).map((t) => (
              <Card
                key={t.id}
                t={t}
                fav={fav.includes(t.id)}
                selected={compare.includes(t.id)}
                mark={() => mark(t.id)}
                add={() => add(t.id)}
                open={() => open(t)}
              />
            ))}
          </div>
          {limit < result.length && (
            <button
              className="more outline"
              onClick={() => setLimit(limit + 12)}
            >
              عرض المزيد <ChevronDown size={16} />
            </button>
          )}
          {!result.length && (
            <div className="empty">
              <SearchX size={36} />
              <h2>
                {f.view === 1 && !fav.length
                  ? "لم تحفظ أي أداة بعد"
                  : f.view === 2 && !recent.length
                    ? "لم تعاين أي أداة بعد"
                    : "لا توجد أدوات مطابقة"}
              </h2>
              {!!alternatives.length && (
                <>
                  <p>جرّب معاينة إحدى هذه البدائل خارج شروط البحث:</p>
                  <div className="applied">
                    {alternatives.map((t) => (
                      <button key={t.id} onClick={() => open(t)}>
                        {t.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button className="primary" onClick={() => browse()}>
                عرض جميع الأدوات
              </button>
            </div>
          )}
        </section>
      </main>
      <footer>
        <div className="wrap row">
          <Brand />
          <button onClick={() => setPanel("about")}>حول الدليل</button>
          <span>© 2026 AMAROV007-AI</span>
        </div>
      </footer>
      {!!selected.length && (
        <section className="tray">
          <div className="row">
            <strong>{compare.length} / 4</strong>
            {selected.map((t) => (
              <button
                title={`إزالة ${t.name}`}
                key={t.id}
                onClick={() => add(t.id)}
              >
                <Logo t={t} />
                <X size={13} />
              </button>
            ))}
            <button className="primary" onClick={() => setPanel("compare")}>
              <Scale size={17} />
              مقارنة
            </button>
            <button
              aria-label="مسح المقارنة"
              onClick={() => {
                setCompare([]);
                warn(false);
              }}
            >
              <X size={19} />
            </button>
          </div>
          {warning && <p>الحد الأقصى أربع أدوات. أزل أداة لإضافة أخرى.</p>}
        </section>
      )}
      {panel === "menu" && (
        <Modal title="القائمة" close={close}>
          <div className="menu">{nav}</div>
        </Modal>
      )}
      {panel === "filters" && (
        <Modal title="تصفية الأدوات" close={close}>
          {filters}
          <button className="primary sticky bottom-0 w-full" onClick={close}>
            عرض النتائج ({result.length})
          </button>
        </Modal>
      )}
      {panel === "categories" && (
        <Modal title="تصفّح التصنيفات" close={close}>
          <div className="menu">
            {categories.map((v) => (
              <button key={v} onClick={() => browse({ category: [v] })}>
                {v}
                <span>{tools.filter((t) => t.category === v).length}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {panel === "about" && (
        <Modal title="حول الدليل" close={close}>
          <Brand />
          <p className="my-5 leading-loose">
            دليل عربي مستقل لمقارنة أدوات الذكاء الاصطناعي. نعرض عيّنة من
            الاشتراكات الفردية، وليس كل عروض الشركات. الترتيب الافتراضي تحريري
            وليس إحصاءً مباشراً. دعم العربية يشمل معالجة المحتوى ولا يضمن تعريب
            الواجهة. قد تتوفر API أو MCP عبر منصة المطوّر أو تكامل منفصل. «غير
            مؤكد» لا يعني غياب الميزة. نحتفظ بالمفضلة وآخر 20 معاينة في متصفحك
            فقط.
          </p>
          <button onClick={() => browse()} className="primary">
            تصفّح الدليل
          </button>
        </Modal>
      )}
      {panel === "preview" && (
        <Modal title="معاينة سريعة" close={close}>
          <Preview
            t={tool}
            selected={compare.includes(tool.id)}
            add={() => add(tool.id)}
          />
          {warning && <p>الحد الأقصى أربع أدوات. أزل أداة أولاً.</p>}
        </Modal>
      )}
      {panel === "compare" && (
        <Modal title="مقارنة الأدوات" wide={!!compare.length} close={close}>
          {selected.length ? (
            <Comparison items={selected} remove={add} />
          ) : (
            <div className="empty">
              <Scale size={30} />
              <p>
                اختر «مقارنة» من بطاقات الأدوات لإجراء مقارنة جانبية بين أربع
                أدوات كحد أقصى.
              </p>
              <button className="primary" onClick={() => browse()}>
                اختيار الأدوات
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
