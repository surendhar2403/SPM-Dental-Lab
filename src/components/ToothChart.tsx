import { sortTeeth } from "@/lib/teeth";

// Outlines use a 100 x 100 box, roots up (upper arch). Lower teeth are flipped.
const ROOT = {
  incisor: "M28 60C30 40 38 12 50 8C60 12 70 40 72 60Z",
  canine: "M26 58C28 36 40 4 50 2C60 4 72 36 74 58Z",
  premolar: "M28 60C30 42 40 10 50 8C60 10 70 42 72 60Z",
  twoRoot: "M26 60C24 40 24 14 34 8C40 14 44 30 50 36C56 30 60 14 66 8C76 14 76 40 74 60Z",
  upperMolar:
    "M14 60C10 40 6 18 16 14C26 18 30 34 38 42C40 24 42 10 50 8C58 10 60 24 62 42C70 34 74 18 84 14C94 18 90 40 86 60Z",
  lowerMolar: "M14 60C10 42 10 14 24 10C36 14 34 38 50 46C66 38 64 14 76 10C90 14 90 42 86 60Z",
  wisdom: "M18 60C18 46 22 24 34 22Q42 26 50 34Q58 26 66 24C78 26 82 46 82 60Z",
};
const CROWN = {
  incisor: "M24 58C36 52 64 52 76 58C84 68 92 82 92 92Q92 96 86 96L14 96Q8 96 9 90C12 78 16 68 24 58Z",
  canine: "M24 56C36 50 64 50 76 56C88 66 96 76 90 82L54 97Q50 99 46 97L10 82C4 76 12 66 24 56Z",
  premolar: "M22 58C36 52 64 52 78 58C94 68 98 82 86 90L58 95Q50 98 42 95L14 90C2 82 6 68 22 58Z",
  molar:
    "M14 58C32 52 68 52 86 58C98 68 100 82 92 90Q82 98 70 91Q60 86 50 92Q40 97 30 91Q16 98 8 90C0 82 2 68 14 58Z",
};

type Shape = [root: keyof typeof ROOT, crown: keyof typeof CROWN, width: number, name: string];

// Index 0 is tooth 1 (central incisor). Widths follow relative crown widths.
const UPPER: Shape[] = [
  ["incisor", "incisor", 34, "central incisor"],
  ["incisor", "incisor", 26, "lateral incisor"],
  ["canine", "canine", 30, "canine"],
  ["twoRoot", "premolar", 28, "first premolar"],
  ["premolar", "premolar", 28, "second premolar"],
  ["upperMolar", "molar", 40, "first molar"],
  ["upperMolar", "molar", 36, "second molar"],
  ["wisdom", "molar", 34, "third molar"],
];
const LOWER: Shape[] = [
  ["incisor", "incisor", 22, "central incisor"],
  ["incisor", "incisor", 24, "lateral incisor"],
  ["canine", "canine", 28, "canine"],
  ["premolar", "premolar", 28, "first premolar"],
  ["premolar", "premolar", 28, "second premolar"],
  ["lowerMolar", "molar", 44, "first molar"],
  ["lowerMolar", "molar", 42, "second molar"],
  ["wisdom", "molar", 40, "third molar"],
];

// Screen order, viewed facing the patient: 1 and 2 on top, 4 and 3 below.
const QUADRANTS = [
  { section: 1, label: "Upper right", upper: true, mirrored: false },
  { section: 2, label: "Upper left", upper: true, mirrored: true },
  { section: 4, label: "Lower right", upper: false, mirrored: false },
  { section: 3, label: "Lower left", upper: false, mirrored: true },
];

interface ToothChartProps {
  selected: string[];
  onChange: (teeth: string[]) => void;
}

export default function ToothChart({ selected, onChange }: ToothChartProps) {
  function toggle(id: string) {
    onChange(
      selected.includes(id) ? selected.filter((t) => t !== id) : sortTeeth([...selected, id]),
    );
  }

  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-800">Teeth</legend>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
        {QUADRANTS.map(({ section, label, upper, mirrored }) => {
          const shapes = upper ? UPPER : LOWER;
          const order = mirrored ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
          return (
            <div key={section} className="rounded-lg bg-porcelain p-2 ring-1 ring-inset ring-ink-900/10">
              <p className="text-xs text-ink-600">
                Section {section}, {label.toLowerCase()}
              </p>
              <div className={`mt-1 flex ${upper ? "items-end" : "items-start"}`}>
                {order.map((index) => {
                  const [root, crown, width, name] = shapes[index];
                  const id = `${section},${index + 1}`;
                  const on = selected.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggle(id)}
                      aria-pressed={on}
                      aria-label={`${label} ${name} (${id})`}
                      title={`${id} ${name}`}
                      style={{ flex: `${width} 1 0%` }}
                      className={`flex min-w-0 items-center rounded px-px py-1 hover:bg-ink-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600 ${
                        upper ? "flex-col" : "flex-col-reverse"
                      }`}
                    >
                      <svg viewBox={`0 0 ${width} 100`} className="h-auto w-full overflow-visible" aria-hidden="true">
                        <g
                          transform={`translate(${mirrored ? width : 0} ${upper ? 0 : 100}) scale(${
                            ((mirrored ? -1 : 1) * width) / 100
                          } ${upper ? 1 : -1})`}
                          strokeWidth={1.2}
                          strokeLinejoin="round"
                        >
                          <path
                            d={ROOT[root]}
                            vectorEffect="non-scaling-stroke"
                            className={on ? "fill-green-400 stroke-green-800" : "fill-amber-50 stroke-ink-600"}
                          />
                          <path
                            d={CROWN[crown]}
                            vectorEffect="non-scaling-stroke"
                            className={on ? "fill-green-500 stroke-green-800" : "fill-white stroke-ink-600"}
                          />
                        </g>
                      </svg>
                      <span className={`text-[10px] ${on ? "font-bold text-green-700" : "text-ink-600"}`}>
                        {index + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-1.5 break-words text-sm text-ink-800" aria-live="polite">
        {selected.length ? `Selected: ${selected.join(" | ")}` : "Select teeth on the chart."}
      </p>
    </fieldset>
  );
}
