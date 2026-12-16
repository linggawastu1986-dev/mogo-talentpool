const DISPLAY_ACRONYMS = new Set(["AI","HR","IT","UI","UX","CEO","COO","CFO","CTO","VP","SEO","SEM","B2B","B2C","PR","QA","R&D","DKI","ID","MOGO"]);
export function formatDisplayText(value: string | null | undefined): string {
  if (!value) return "";
  return value.trim().split(/\\s+/).map(word =>
    word.split(/([\\-/–—])/g).map(part => {
      if (/^[\\-/–—]$/.test(part)) return part;
      if (DISPLAY_ACRONYMS.has(part.toUpperCase())) return part.toUpperCase();
      return part ? part.charAt(0).toLocaleUpperCase("id-ID") + part.slice(1).toLocaleLowerCase("id-ID") : part;
    }).join("")
  ).join(" ");
}
export function shortDisplayName(value: string): string {
  return formatDisplayText(value).split(/\\s+/).slice(0, 2).join(" ");
}
