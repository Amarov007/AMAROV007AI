import { useEffect, useRef, useState, ReactNode } from "react";
import {
  Bookmark,
  Eye,
  Plus,
  Check,
  Languages,
  X,
  Download,
  ArrowUpLeft,
  Calculator,
  Scale,
} from "lucide-react";
import { Tool, plans } from "./catalog";
export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export function Brand() {
  return (
    <span className="brand" dir="ltr">
      AMAROV007<span>-AI</span>
      <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            fill="currentColor"
            transform={`rotate(${22.5 * i} 20 20)`}
            d="M18 1h4l-1 15h-2Z"
          />
        ))}
      </svg>
    </span>
  );
}
export function Logo({ t }: { t: Tool }) {
  return (
    <img
      alt=""
      width="44"
      height="44"
      className="logo"
      src={`${base}/logos/${t.id}.svg`}
    />
  );
}
export function Identity({ t }: { t: Tool }) {
  return (
    <span className="identity">
      <Logo t={t} />
      <span>
        <b dir="ltr">{t.name}</b>
        <small>{t.category}</small>
      </span>
    </span>
  );
}
export function Card({
  t,
  fav,
  selected,
  mark,
  add,
  open,
}: {
  t: Tool;
  fav: boolean;
  selected: boolean;
  mark: () => void;
  add: () => void;
  open: () => void;
}) {
  return (
    <article>
      <div className="row">
        <button className="text-right" onClick={open}>
          <Identity t={t} />
        </button>
        <button
          className={"save " + (fav ? "active" : "")}
          aria-label={`المفضلة: ${t.name}`}
          aria-pressed={fav}
          onClick={mark}
        >
          <Bookmark fill={fav ? "currentColor" : "none"} />
        </button>
      </div>
      <p>{t.description}</p>
      <div className="tags">
        <span className={"price p" + plans.indexOf(t.plan)}>{t.plan}</span>
        {t.arabic && (
          <span>
            <Languages size={14} />
            العربية
          </span>
        )}
        {t.api && <span>API</span>}
      </div>
      <div className="cardfoot row">
        <button onClick={open}>
          <Eye size={17} />
          معاينة سريعة
        </button>
        <button
          aria-pressed={selected}
          className={selected ? "active" : ""}
          onClick={add}
        >
          {selected ? <Check size={16} /> : <Plus size={16} />}{" "}
          {selected ? "للمقارنة" : "مقارنة"}
        </button>
      </div>
    </article>
  );
}
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="row modalhead">
          <h2>{title}</h2>
          <button aria-label="إغلاق" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
const yes = (v: boolean) => (v ? "نعم" : "غير مؤكد");
const specs: Record<string, (t: Tool) => string> = {
  "نموذج الدفع": (t) => t.plan,
  "الاشتراك الشهري": (t) =>
    t.min === null
      ? "حسب الاستهلاك"
      : t.min === t.max
        ? `$${t.min}`
        : `$${t.min} – $${t.max}`,
  "السقف المجاني": (t) => t.free,
  "دعم العربية": (t) => yes(t.arabic),
  "واجهة API": (t) => yes(t.api),
  "دعم MCP": (t) => yes(t.mcp),
  "حجم السياق": (t) => t.context,
  الخصوصية: (t) => t.privacy,
  "زمن الاستجابة": (t) => t.speed,
};
function Site({ t }: { t: Tool }) {
  return (
    <a
      className="primary"
      href={t.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      زيارة الموقع <ArrowUpLeft size={18} />
    </a>
  );
}
const note = (
  <p className="note">
    أسعار إرشادية بالدولار لخطط مختارة، قبل الضرائب ودون رسوم API. السياق يخص
    النموذج المذكور، وزمن الاستجابة تقديري. راجع الموقع الرسمي قبل الاشتراك.
  </p>
);
export function Preview({
  t,
  selected,
  add,
}: {
  t: Tool;
  selected: boolean;
  add: () => void;
}) {
  const [rate, setRate] = useState(String(t.min ?? 0));
  const [months, setMonths] = useState("1");
  return (
    <>
      <Identity t={t} />
      <p className="my-4">{t.description}</p>
      <dl>
        {Object.entries(specs).map(([label, fn]) => (
          <div key={label} className="row">
            <dt>{label}</dt>
            <dd dir="auto">{fn(t)}</dd>
          </div>
        ))}
      </dl>
      <section className="calc">
        <h3>
          <Calculator size={17} />
          حاسبة التكلفة
        </h3>
        <div className="row">
          <label>
            التكلفة الشهرية ($)
            <input
              type="number"
              min="0"
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </label>
          <label>
            عدد الأشهر
            <input
              type="number"
              min="1"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
            />
          </label>
          <strong dir="ltr">
            {rate && +rate >= 0 && +months >= 1 && Number.isInteger(+months)
              ? `$${(+rate * +months).toFixed(2)}`
              : "—"}
          </strong>
        </div>
      </section>
      {note}
      <div className="row">
        <Site t={t} />
        <button className="outline" onClick={add}>
          <Scale size={17} />
          {selected ? "إزالة من المقارنة" : "إضافة للمقارنة"}
        </button>
      </div>
    </>
  );
}
function download(items: Tool[]) {
  const rows = [
    ["الأداة", "الموقع", "التصنيف", "الوصف", ...Object.keys(specs)],
    ...items.map((t) => [
      t.name,
      t.url,
      t.category,
      t.description,
      ...Object.values(specs).map((fn) => fn(t)),
    ]),
  ];
  const csv = rows
    .map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "AMAROV007-AI.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export function Comparison({
  items,
  remove,
}: {
  items: Tool[];
  remove: (id: string) => void;
}) {
  return (
    <>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>الأداة</th>
              {items.map((t) => (
                <th key={t.id}>
                  <div className="row">
                    <Logo t={t} />
                    <b dir="ltr">{t.name}</b>
                    <button
                      aria-label={"إزالة " + t.name}
                      onClick={() => remove(t.id)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(specs).map(([label, fn]) => (
              <tr key={label}>
                <th>{label}</th>
                {items.map((t) => (
                  <td key={t.id} dir="auto">
                    {fn(t)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th>الرابط</th>
              {items.map((t) => (
                <td key={t.id}>
                  <Site t={t} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {note}
      <button className="outline" onClick={() => download(items)}>
        <Download size={17} />
        تصدير CSV
      </button>
    </>
  );
}
