/** Teeth are stored as "section,tooth" (section 1-4, tooth 1-8 from the midline). */
export function sortTeeth(teeth: string[]): string[] {
  const key = (id: string) => {
    const [section, tooth] = id.split(",").map(Number);
    return section * 10 + tooth;
  };
  return [...teeth].sort((a, b) => key(a) - key(b));
}
