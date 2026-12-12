import { SERVICES } from "./services";
import { short } from "./ui";

// Editorial "often needed together" pairs. Each pairing has a plain reason.
// No usage percentages: we have no real co-purchase data, so none are shown.
const R: Record<string, [string, string][]> = {
  "01": [["07", "Both are seasonal appliance checks"], ["24", "Fans work alongside the AC to cool a room"], ["12", "Power points get stressed when the AC runs hard"]],
  "02": [["04", "Another big appliance worth a check"], ["10", "Water inlets and taps sit close to the machine"]],
  "03": [["10", "Water-line work often covers both"], ["32", "Compare with a new native purifier"]],
  "04": [["05", "Kitchen appliances are often checked together"], ["25", "Kitchens attract pests after a fridge move or clean"]],
  "05": [["04", "Kitchen appliances are often checked together"], ["25", "Pest control for kitchens"]],
  "07": [["08", "Servicing keeps a geyser running longer"], ["13", "Pipe or valve issues can show up with geyser jobs"]],
  "08": [["07", "A check-up helps catch issues early"], ["13", "Pipe or valve issues can show up with geyser jobs"]],
  "09": [["15", "Installation needs correct wiring and a safe socket"], ["13", "Plumbing connections for the new unit"]],
  "10": [["13", "A plumber can check other taps and pipes"], ["31", "Leaks can damage tile grout nearby"]],
  "11": [["14", "Fixing and hanging jobs overlap with carpentry"], ["16", "Wall panels are the next step after hanging fixtures"]],
  "12": [["15", "An electrician can check other points in the room"], ["11", "Fittings and drilling often happen together"]],
  "13": [["10", "Tap work often goes with plumbing fixes"], ["29", "Pipe seepage can leave damp walls that need treating"]],
  "14": [["17", "Furniture assembly is closely related"], ["11", "Drilling is needed for mounting"]],
  "15": [["12", "Switches and points are common electrician tasks"], ["01", "Check the AC point when wiring is looked at"]],
  "16": [["27", "Fresh paint pairs with new wall panels"], ["15", "Lighting and points for the panelled wall"]],
  "17": [["14", "Carpenter for any fitting adjustments"], ["21", "Clean the room once the assembly is done"]],
  "18": [["23", "Sofas are often cleaned along with a deep clean"], ["25", "Pest control is often done after a deep clean"], ["24", "Fans collect dust and are part of a full clean"]],
  "19": [["23", "Sofas are often cleaned along with a deep clean"], ["25", "Pest control is often done after a deep clean"], ["24", "Fans collect dust and are part of a full clean"]],
  "20": [["23", "Sofas are often cleaned along with a deep clean"], ["25", "Pest control is often done after a deep clean"]],
  "21": [["22", "Bathrooms need a more intense clean"], ["24", "Fans collect dust and are part of a full clean"]],
  "22": [["31", "Grout and tile care for bathrooms"], ["25", "Bathroom pest control"]],
  "23": [["21", "Clean the room while the sofa dries"], ["25", "Pest control is a common add-on"]],
  "24": [["01", "Check the AC before the hot months"], ["21", "Dust settles after fan cleaning, so clean the room"]],
  "25": [["21", "Clean surfaces after pest control"], ["22", "Bathrooms are a common pest entry point"]],
  "26": [["23", "Fabric cleaning for seats and the sofa at home"]],
  "27": [["29", "Treat damp walls before painting"], ["21", "Clean the room after painting"]],
  "28": [["30", "Waterproof the terrace with exterior work"], ["29", "Treat damp walls before painting"]],
  "29": [["27", "Repaint once the wall is treated"], ["13", "Check pipes if the damp is near a bathroom"]],
  "30": [["28", "Exterior painting after waterproofing"], ["29", "Check walls below for damp"]],
  "31": [["22", "Bathrooms and tiles are often cleaned together"], ["13", "Check for leaks causing the grout damage"]],
  "32": [["03", "Servicing and installation for water purifiers"]],
  "33": [["12", "Switch and fitting work near the door"]],
  "34": [["01", "Regular AC servicing"], ["15", "Wiring and point check for the new AC"]],
  "36": [["37", "Wellness pairs with a salon visit"]],
  "37": [["36", "Salon pairs with a wellness visit"]],
  "38": [["37", "Wellness pairs with grooming"]],
};

export function relatedFor(ids: string[], limit = 3) {
  const have = new Set(ids);
  const out: { id: string; name: string; why: string }[] = [];
  for (const id of ids) {
    for (const [rid, why] of R[id.replace("svc_", "")] ?? []) {
      const full = "svc_" + rid;
      if (have.has(full) || out.some((o) => o.id === full)) continue;
      const s = SERVICES.find((x) => x.id === full);
      if (s) out.push({ id: full, name: short(s.name), why });
    }
  }
  return out.slice(0, limit);
}

// One optional follow-up reminder per anchor service, always inside the 90-day window.
// Timing is editorial judgement (typical upkeep), not UC booking data.
const REMIND: Record<string, [string, number]> = {
  "01": ["24", 60], "02": ["04", 75], "03": ["10", 60], "04": ["02", 75], "07": ["13", 60], "08": ["13", 60],
  "10": ["13", 45], "13": ["10", 45], "18": ["25", 45], "19": ["25", 45], "20": ["25", 45], "21": ["22", 30], "22": ["31", 45],
  "23": ["24", 45], "24": ["01", 60], "25": ["21", 30], "27": ["21", 30], "29": ["27", 30], "36": ["37", 45], "38": ["37", 45],
};
export function reminderFor(ids: string[]) {
  for (const id of ids) {
    const key = id.replace("svc_", "");
    let to = REMIND[key]?.[0], day = REMIND[key]?.[1] ?? 60;
    let why = "";
    if (!to) { const r = relatedFor([id], 1)[0]; if (!r) continue; to = r.id.replace("svc_", ""); why = r.why; }
    else why = (R[key] ?? []).find(([x]) => x === to)?.[1] ?? "A common follow-up";
    const s = SERVICES.find((x) => x.id === "svc_" + to);
    if (s) return { id: s.id, name: short(s.name), day, why };
  }
  return null;
}

export const MOVE_IN = [
  { day: 7, id: "svc_15", label: "Electrician check", why: "Make sure switches, sockets and lights work" },
  { day: 15, id: "svc_18", label: "Home deep cleaning", why: "Start fresh in a home others have lived in" },
  { day: 30, id: "svc_25", label: "Pest control", why: "Kitchens and bathrooms are the usual entry points" },
  { day: 45, id: "svc_23", label: "Sofa and fan cleaning", why: "Dust settles in fabric and fans over time" },
  { day: 60, id: "svc_01", label: "AC check-up", why: "Good to check before heavy use, if you have an AC" },
];
