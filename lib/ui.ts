export const short = (n: string) => /^Kitchen\/Bathroom pest/i.test(n) ? "Pest control" : n.split("/")[0].replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+-\s+/g, " ").trim();
export const catShort = (c: string) => c.replace(/\(.*\)/, "").replace(/essentials.*/i, "Cleaning").replace(/Rooms\/walls Painting/i, "Painting & waterproofing").trim();
export const glyphFor = (name: string): string => {
  const n = name.toLowerCase();
  const m: [string, string][] = [["ac ", "ac"], ["air cond", "ac"], ["washing", "washer"], ["purifier", "filter"], ["refrigerator", "fridge"], ["stove", "stove"], ["laptop", "laptop"], ["geyser", "drop"], ["tap", "drop"], ["plumb", "drop"], ["drill", "hammer"], ["switch", "bulb"], ["electric", "bulb"], ["carpent", "hammer"], ["bed assembly", "hammer"], ["wall panel", "wall"], ["waterproof", "drop"], ["grout", "wall"], ["paint", "roller"], ["sofa", "sofa"], ["fan", "broom"], ["pest", "bug"], ["car cleaning", "car"], ["clean", "broom"], ["lock", "lock"], ["haircut", "scissors"], ["hair", "scissors"], ["massage", "spa"], ["spa", "spa"], ["insta", "bolt"]];
  for (const [k, g] of m) if (n.includes(k)) return g;
  return "wrench";
};
const TINTS = ["bg-accent-sky text-sky-deep", "bg-eta-mint text-eta-emerald", "bg-amber-50 text-amber-700", "bg-rose-50 text-rose-700", "bg-violet-50 text-violet-700"];
export const tint = (s: string) => TINTS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
export const TABS = [
  { id: "repairs", label: "Repairs", title: "Home Repairs & Fixes", sub: "Browse what Urban Company lists on its public pages", cats: ["AC & Appliance Repair", "Electrician, Plumber & Carpenter (Home repairs & upgrades)", "Rooms/walls Painting"] },
  { id: "clean", label: "Deep Clean", title: "Cleaning & Pest Control", sub: "Home, sofa, fan, bathroom and pest cleaning", cats: ["Cleaning essentials / Full Home/ By Room Cleaning"] },
  { id: "beauty", label: "Beauty & Wellness", title: "Beauty & Wellness at home", sub: "Salon and spa services listed publicly", cats: ["Salon for women", "Salon for men", "Spa / Massage"] },
] as const;
export const PROBLEMS: Record<string, string[]> = {
  repairs: ["My AC is not cooling", "The tap keeps dripping", "A switch is loose", "Paint is peeling near a damp patch"],
  clean: ["Cockroaches in the kitchen", "My sofa smells musty", "I need a deep clean before guests"],
  beauty: ["What does Urban Company offer for men's grooming?", "Does Urban Company offer massage at home?"],
};
