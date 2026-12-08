#!/usr/bin/env node
// One-shot: appends batch 3 (I-B hardware + M-A access + M-B structures) to mcq-extra.json.
// Run: node scripts/gen-mcq-extra3.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "etcp-arena-app-data");
const filePath = join(dataDir, "mcq-extra.json");
const existing = JSON.parse(readFileSync(filePath, "utf8"));
const Q = [...existing];
let n = 3000;

function q(domain, topic, question, options, answerIndex, explanation) {
  Q.push({ id: `mcx-${n++}`, domain, topic, question, options, answerIndex, explanation });
}

// ---- I-B: Rigging attachments (grounded: E1.8 flown loudspeaker systems) ----
q("I-B", "Hardware", "Per E1.8, what is the minimum design factor for loudspeaker suspension hardware versus ultimate strength?",
  ["5:1", "4:1", "10:1", "2.5:1"], 0,
  "E1.8 Section 5 requires suspension hardware to have a minimum design factor of 5 against ultimate strength, with the enclosure itself at a minimum of 10.");
q("I-B", "Hardware", "Per E1.8, what is the minimum design factor for a flown loudspeaker enclosure itself as tested?",
  ["10 versus ultimate strength", "5", "2.5", "1.5"], 0,
  "E1.8 requires the enclosure structure to hold a minimum design factor of 10 versus ultimate strength as tested; attached hardware uses 5.");
q("I-B", "Hardware", "Per E1.8, how many suspension points are required for an overhead loudspeaker application?",
  ["No fewer than two", "Exactly one is acceptable", "Three minimum in all cases", "Four minimum"], 0,
  "E1.8 Section 5 requires no fewer than two suspension points per overhead application, so a single failure cannot drop the unit.");
q("I-B", "Hardware", "Per E1.8, how is WLL established for loudspeaker rigging components?",
  ["By destructive testing in each suspension orientation, with four repeats per configuration and variation within 10% of the mean", "By visual inspection alone", "By the manufacturer's marketing claim", "By averaging two competitors' ratings"], 0,
  "E1.8 Section 7 requires destructive testing per orientation (four repeats per configuration/orientation, variation not exceeding 10% of the mean) to determine WLL.");
q("I-B", "Hardware", "Per E1.8, what must appear on permanent product identification for flying hardware?",
  ["Manufacturer, location, product number, serial/batch, WLL, self-weight, suspension instructions, and classification", "Only the product number", "Only the price code", "Only the WLL"], 0,
  "E1.8 Section 6 requires permanent ID marking with manufacturer, location, product number, serial or batch, WLL, self-weight, suspension instructions, and classification.");
q("I-B", "Hardware", "Per E1.8, how must threaded fasteners behave in flown systems?",
  ["They must resist loosening", "They may be hand-tight", "Loctite is the only accepted method", "They must be removed between shows"], 0,

  "E1.8 Section 5 requires threaded fasteners to resist loosening, and materials to be corrosion resistant where moisture exposure occurs.");
q("I-B", "Hardware", "Per E1.8, how are load-path components made traceable?",
  ["By serialization, batch, or lot", "By colour coding only", "By the rental invoice", "By crew memory"], 0,
  "E1.8 requires all structural load-path components to be traceable by serialization, batch, or lot, enabling recall and inspection history.");
q("I-B", "Hardware", "Why must a second suspension point or safety be used on flown loudspeakers per E1.8's two-point rule?",
  ["So no single-component failure can drop the unit", "To balance stereo channels", "To satisfy electrical code", "To halve each point's load"], 0,
  "E1.8's requirement of no fewer than two suspension points per overhead application means a single failure cannot cause a drop.");
q("I-B", "Hardware", "Per E1.8, what property must materials have where moisture exposure occurs?",
  ["Corrosion resistance", "Magnetic permeability", "Thermal transparency", "Fluorescence"], 0,
  "E1.8 Section 5 requires materials to be corrosion resistant for moisture exposure, protecting long-term capacity.");
q("I-B", "Hardware", "Per E1.8 testing, what variance is allowed between destructive test repeats?",
  ["No more than 10% from the mean", "Any variance", "Exactly equal", "No more than 50% from the mean"], 0,
  "E1.8 Section 7 requires four repeats per configuration/orientation with variation not to exceed 10% from the mean, giving confidence in the rating.");
q("I-B", "Hardware", "Per E1.8, what does the enclosure's WLL assume about its suspension hardware?",
  ["Hardware with a minimum 5:1 design factor properly installed per the suspension instructions", "Any hardware available on site", "Hardware rated at half the enclosure", "No hardware requirement"], 0,
  "E1.8's enclosure rating assumes listed hardware with a 5:1 design factor installed per the marked suspension instructions.");
q("I-B", "Hardware", "What is the purpose of a load-cell check when flying a loudspeaker assembly with E1.8 hardware?",
  ["To verify that actual point loads match calculated loads within capacity", "To measure sound pressure level", "To balance electrical phases", "To weigh the crew"], 0,
  "Verified loads confirm the actual force at each point matches calculations, keeping each suspension hardware element within its WLL (E1.6-3 verified-load practice applies here).");
q("I-B", "Hardware", "Per E1.8, which document provides the required suspension instructions for a flying component?",
  ["The product's permanent identification/documentation", "The audio engineer's notes", "The venue rental agreement", "The lighting plot"], 0,
  "E1.8 Section 6 requires the suspension instructions to be part of the product ID/documentation set, so riggers follow the intended configuration.");

// ---- M-A: Personnel access (grounded: E1.1 wire rope ladders) ----
q("M-A", "Personnel access", "Per E1.1, what center load must a wire rope ladder rung withstand without permanent deformation?",
  ["1,000 lb", "310 lb", "2,480 lb", "200 lb"], 0,
  "E1.1 Section 6 requires each rung to withstand a 1,000 lb center load with no permanent deformation.");
q("M-A", "Personnel access", "Per E1.1, what ultimate load applies to wire rope ladder end fittings?",
  ["1,550 lb", "310 lb", "5,000 lb", "9,920 lb"], 0,
  "E1.1 specifies ladder end fittings at 1,550 lb ultimate, with the anchorage sling also at 1,550 lb WLL.");
q("M-A", "Personnel access", "Per E1.1, what anchorage load applies per rail when the anchorage is shared with fall protection?",
  ["2,480 lb per rail, or 9,920 lb combined", "310 lb per rail", "1,000 lb per rail", "No anchorage rating"], 0,
  "E1.1 requires anchorage of 2,480 lb per rail; when shared with fall protection anchorages, the combined requirement is 9,920 lb.");
q("M-A", "Personnel access", "Per E1.1, how many people may be on a wire rope ladder at one time?",
  ["One", "Two", "Three", "As many as fit"], 0,
  "E1.1 Section 8 limits wire rope ladders to a single climber at a time.");
q("M-A", "Personnel access", "Per E1.1, what bottom-stabilization force range applies to wire rope ladders?",
  ["133 to 222 N", "50 N", "500 N", "No stabilization is required"], 0,
  "E1.1 Section 7 specifies bottom stabilization between 133 and 222 Newtons so the ladder does not kick out at the base.");
q("M-A", "Personnel access", "Per E1.1, who trains people to use wire rope ladders?",
  ["A competent person", "A stagehand who has climbed one", "The show promoter", "No training is required"], 0,
  "E1.1 Section 9 requires users to be trained by a competent person.");
q("M-A", "Personnel access", "Per E1.1, which condition requires a wire rope ladder to be removed from service?",
  ["Broken wires, kinking, swage slippage, cracked rungs, or a missing ID tag", "Surface dust", "Paint wear on the rungs", "The tag has faded in the sun"], 0,
  "E1.1 Section 10 requires inspection prior to each installation, with removal for broken wires, kinking, swage slippage, cracked rungs, or missing ID tags.");

// ---- M-B: Materials and structures (grounded: E1.2 truss, E1.15 stands, E1.21 outdoor) ----
q("M-B", "Truss structures", "Per E1.2, who performs the regular truss inspection before each use?",
  ["A competent person", "A qualified engineer", "The sales representative", "The client"], 0,
  "E1.2 Section 6 requires regular truss inspection by a competent person before each use and annual inspection by a qualified person.");
q("M-B", "Truss structures", "Per E1.2, what truss conditions require rejection?",
  ["Twisting, racking, bending, missing elements, deformities, dents, abrasion, connection or weld defects", "Only broken welds", "Only missing ID tags", "Cosmetic scratches alone"], 0,
  "E1.2 lists rejection criteria: twisting/racking, bending, missing elements, deformities, dents, abrasion, and connection or weld defects; unrepairable modules are permanently removed.");
q("M-B", "Truss structures", "Per E1.2, what happens to a truss module during its annual inspection?",
  ["It is removed from service during the inspection", "It stays rigged during inspection", "Only the connectors are checked", "No annual inspection exists"], 0,
  "E1.2 Section 6 removes the module from service for the qualified-person annual inspection, every 12 months.");
q("M-B", "Truss structures", "Per E1.15, what portion of an assembly's weight may a single fixture represent on a lighting stand?",
  ["No more than 35% of the assembly weight", "Up to 75%", "Up to 50% for one fixture", "Any weight"], 0,
  "E1.15 allows a single fixture up to 35% of the assembly weight; multiple fixtures may total 50% evenly distributed, with design factor at least 2.5.");
q("M-B", "Truss structures", "Per E1.15, how many guy wires are required unless a qualified person approves fewer?",
  ["At least three", "One", "Two", "Six"], 0,
  "E1.15 requires at least three guy wires for supplementary stabilization unless a qualified person approves fewer.");
q("M-B", "Truss structures", "Per E1.21, what design factor applies against overturning and sliding for outdoor ground-supported structures?",
  ["1.5", "2.5", "5", "10"], 0,
  "E1.21 requires a minimum design factor of 1.5 against overturning and sliding, and also against ballast uplift and slippage.");

writeFileSync(filePath, JSON.stringify(Q, null, "\t") + "\n", "utf8");
console.log(`Appended; mcq-extra.json now has ${Q.length} questions`);
