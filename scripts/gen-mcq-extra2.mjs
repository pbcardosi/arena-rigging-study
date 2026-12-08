#!/usr/bin/env node
// One-shot: appends batch 2 (I-C + M-B + I-A) to mcq-extra.json with valid JSON.
// Run: node scripts/gen-mcq-extra2.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "etcp-arena-app-data");
const filePath = join(dataDir, "mcq-extra.json");
const existing = JSON.parse(readFileSync(filePath, "utf8"));
const Q = [...existing];
let n = 2000;

function q(domain, topic, question, options, answerIndex, explanation) {
  Q.push({ id: `mcx-${n++}`, domain, topic, question, options, answerIndex, explanation });
}

// ---- I-C: Operations / Installation sequence / Commissioning (grounded: E1.6-2/3/4/5) ----
q("I-C", "Operations", "Per E1.6-3, who must perform a risk assessment before each lift?",
  ["A designated competent person, with a qualified person consulted for complex hazards", "The venue manager", "The lighting console operator", "No risk assessment is required for chain hoists"], 0,
  "E1.6-3 requires the designated competent person to perform risk reduction before each lift, bringing in a qualified person for complex hazards.");
q("I-C", "Operations", "Per E1.6-3, the hook latch of a chain hoist may support the load?",
  ["No - the hook latch shall not be used to support the load", "Yes, up to 50% of rated capacity", "Yes, up to 100% of rated capacity", "Only with a qualified person present"], 0,
  "E1.6-3 states the hook latch shall not support the load. The latch is a safety retainer, not a load-bearing component.");
q("I-C", "Operations", "Per E1.6-3, the load chain of a chain hoist in use must be:",
  ["Not twisted, knotted, or choked, with a straight path between attachment points", "Lubricated between every lift", "Wrapped at least twice around the load", "Kept at full extension at all times"], 0,
  "E1.6-3 requires the load chain to be free of twists, knots, and chokes, and the hoist to travel in a straight path unless a qualified person approves redirection.");
q("I-C", "Operations", "Per E1.6-3, what is an anticipated load?",
  ["The static load plus dynamic factors applied to it", "Only the static weight of the load", "The load estimated by the client", "The maximum load the hoist could ever carry"], 0,
  "E1.6-3 defines anticipated load as the static load plus dynamic factors, used for hoist selection along with the calculated and design loads.");
q("I-C", "Operations", "Per E1.6-3, which party calculates the estimated and anticipated loads for a rig?",
  ["The production rigger", "The hoist owner", "The hoist operator", "The rental house"], 0,
  "E1.6-3 assigns load calculation to the production rigger; the hoist owner handles maintenance and repair, and the hoist user handles selection and use.");
q("I-C", "Operations", "Per E1.6-3, who is responsible for hoist maintenance and repair?",
  ["The hoist owner", "The hoist operator", "The production rigger", "The stagehand who notices the fault"], 0,
  "E1.6-3 assigns maintenance and repair to the hoist owner. Selection and use sit with the hoist user; calculations with the production rigger.");
q("I-C", "Operations", "Per E1.6-3, when may electrical connections be made or disconnected on a hoist system?",
  ["Only when the system is de-energized", "At any time if gloves are worn", "Whenever time is short", "Only during a show"], 0,
  "E1.6-3 operating precautions prohibit making or breaking electrical connections while energized.");
q("I-C", "Operations", "Per E1.6-3, what must be verified on three-phase hoists before putting them to work?",
  ["Direction of movement, corrected by phasing on the power circuit if needed", "Paint condition", "Chain container colour", "Loudness of the brake"], 0,
  "E1.6-3 requires verifying hoist direction on three-phase units. Direction errors are corrected on the power circuit, not the control circuit.");
q("I-C", "Operations", "Per E1.6-5, when must commissioning be performed on portable hoist control systems?",
  ["After each installation", "Only once at manufacture", "Only when the venue changes ownership", "Commissioning is optional"], 0,
  "E1.6-5 Section 9 requires commissioning after each installation, including verification that hoists have been inspected per E1.6-2.");
q("I-C", "Operations", "Per E1.6-5, what happens to power removal on a multichannel control system?",
  ["Power removal removes power to all hoists on the system", "Power removal affects only one hoist", "Power removal sounds an alarm only", "There is no power removal"], 0,
  "E1.6-5 defines multichannel systems as single GO/RUN plus a single power removal that cuts power to all hoists.");
q("I-C", "Operations", "Per E1.6-4, when should a pickle (single-channel controller) be inspected?",
  ["Before and after each period of use, and on return to storage", "Annually", "Only when visibly damaged", "Once per tour"], 0,
  "E1.6-4 Section 10 requires inspection before and after each period of use plus return to storage: cover condition, labels, cable jacket, connectors, interlock, up/down function, power removal.");
q("I-C", "Operations", "Per E1.6-4, what does a pickle inspection check?",
  ["External condition, labels, cracked parts, cable jacket, connectors, directional interlock, up/down function, and power removal", "Only battery level", "Only the fuse", "Only the label colour"], 0,
  "E1.6-4 pickle inspection covers external condition, labels, cracked parts, cable jacket, connector, directional interlock, up/down function, and power removal.");
q("I-C", "Operations", "Per E1.6-4, what colour is reserved exclusively for Stop/E-stop actuators?",
  ["Red", "Green", "Blue", "Yellow"], 0,
  "E1.6-4 reserves red for Stop/E-stop functions only. The E-stop actuator is red on a yellow background, per the standard.");
q("I-C", "Operations", "Per E1.6-4, how does a GO/RUN control behave?",
  ["It must be actively held to operate the hoist", "It toggles on with one press until pressed again", "It works by a timer", "It is a rotary switch"], 0,
  "E1.6-4 requires GO/RUN controls to be actively held (momentary), so releasing the button removes motor power.");
q("I-C", "Operations", "Per E1.6-4, an E-stop performs what category of stop?",
  ["Category 0 stop, removing power using force-guided (failsafe) contactors", "A controlled deceleration ramp", "A pause that keeps power applied", "A signal to slow down"], 0,
  "E1.6-4 specifies E-stop as a Category 0 stop with failsafe force-guided contactors, cutting motor power immediately.");
q("I-C", "Operations", "Per E1.6-5, what kind of portable cable is required for hoist control cables?",
  ["Extra hard usage portable cable", "Any cable rated for indoor use", "Speaker cable", "Cat5 data cable"], 0,
  "E1.6-5 Section 8.5 requires extra hard usage portable cable, inspected before each use, with damaged cables removed from service.");
q("I-C", "Operations", "Per E1.6-5, which pin usage is expressly prohibited in control connectors?",
  ["Using grounding pins to carry signals", "Using any pins at all", "Using more than three pins", "Using keyed connectors"], 0,
  "E1.6-5 Section 8.4 prohibits using grounding pins for signals, requires strain relief and pinout compatibility, and requires connector inspection before use.");
q("I-C", "Operations", "Per E1.6-5, how is damaged control equipment handled?",
  ["Removed from service, locked out, and labeled with date, reason, and technician", "Used at reduced capacity", "Marked with tape and kept in use", "Repaired only after the tour ends"], 0,
  "E1.6-5 Section 12 requires damaged or worn components to be removed from service, locked out, and labeled with the date, reason, and technician.");
q("I-C", "Operations", "Per E1.6-5, what documentation must be maintained for the control system?",
  ["Manuals, SOPs, risk assessment reports, lifting operation details, and service records", "Only the sales invoice", "Only the warranty card", "Nothing beyond the manual"], 0,
  "E1.6-5 Section 10 requires manuals, SOPs, RA reports, lifting operation details, and service records, retained and available to the AHJ.");
q("I-C", "Operations", "Per E1.6-5, what does the Section 7 lifting operation assessment include?",
  ["Drawings, weight calculations, building drawings, procedures, and RA/RR review", "Only the hoist model number", "Only the crew schedule", "Only the insurance certificate"], 0,
  "E1.6-5 Section 7 requires assessing drawings, weight calculations, building drawings, procedures, and a risk assessment/risk reduction review before use.");

// ---- M-B: Chain hoists, wire rope, rigging materials (grounded: E1.6-1/2, E1.6-7) ----
q("M-B", "Chain hoists", "Per E1.6-2, what is the limit on stress for any hoist component under rated load?",
  ["No component may be stressed beyond 20% of minimum ultimate strength (empirical) or 15% (calculated)", "60% of ultimate strength", "50% of yield", "40% of ultimate"], 0,
  "E1.6-2 Section 3 caps component stress at 20% of minimum ultimate strength for empirically derived values and 15% for calculated values; load-suspension parts are held to 20% of average ultimate material strength.");
q("M-B", "Chain hoists", "Per E1.6-2, chain proof testing applies what load?",
  ["At least 1.5 times the rated load to the chain parts", "1.0 times rated load", "0.5 times rated load", "3 times rated load"], 0,
  "E1.6-2 requires chain proof testing at a minimum of 1.5 times rated load applied to the chain parts.");
q("M-B", "Chain hoists", "Per E1.6-2, what are the hoist service classifications?",
  ["Severe, Normal, Standby, Rental, and Out of Service", "Light and Heavy only", "Indoor and Outdoor only", "Static and Dynamic only"], 0,
  "E1.6-2 Section 4 defines five service classes: Severe, Normal, Standby, Rental, and Out of Service, each with its own inspection intervals.");
q("M-B", "Chain hoists", "Per E1.6-2, who performs frequent inspections?",
  ["A competent person", "The stage manager", "A qualified engineer", "The manufacturer only"], 0,
  "E1.6-2 assigns frequent inspections (braking, hooks, load chain, limit switches, electrical, impact damage) to a competent person before each use.");
q("M-B", "Chain hoists", "Per E1.6-2, who performs periodic inspections?",
  ["A qualified person", "A competent person only", "The operator performing frequent checks", "Any crew member"], 0,
  "E1.6-2 assigns periodic inspections to a qualified person, adding interior items: loose bolts, worn gears, lift wheel pockets, link-by-link chain wear, brake parts, contactors, suspension components.");
q("M-B", "Chain hoists", "Per E1.6-2, how long must inspection records be retained?",
  ["36 months", "6 months", "12 months", "Indefinitely"], 0,
  "E1.6-2 requires inspection records to be retained for at least 36 months.");
q("M-B", "Chain hoists", "Per E1.6-2, what happens to a hoist that has been out of service for more than one year?",
  ["Tagged, with all frequent-inspection items checked before reintroduction", "Used immediately at reduced capacity", "Destroyed", "Only cleaned and repainted"], 0,
  "E1.6-2 requires out-of-service hoists (beyond 1 year) to be tagged and all Section 4.2.3 inspection items completed before reintroduction.");
q("M-B", "Chain hoists", "Per E1.6-2, what inspection applies to a rental hoist before each rental?",
  ["Frequent inspection before the next use or rental, and periodic inspection annually", "No inspection needed for rentals", "Only cosmetic checks", "Full teardown between every rental"], 0,
  "E1.6-2 requires rental hoists to have frequent inspection prior to the next rental and periodic inspection at least annually.");
q("M-B", "Chain hoists", "Per E1.6-2, what must happen to the brake when power is lost during a lift?",
  ["The brake stops and holds the load", "The load drifts down slowly by design", "The load is released", "The brake must be reset manually before the load is held"], 0,
  "E1.6-2 requires the brake to stop and hold the load on power loss; loss of power shall not result in loss of control or support of the load.");
q("M-B", "Chain hoists", "Per E1.6-2, which overload test uses manufacturer-specified procedures?",
  ["The overload protection device test", "The paint test", "The noise test", "The chain length test"], 0,
  "E1.6-2 Section 4.3 requires the overload protection device test to follow manufacturer-specified procedures, with dynamic load testing at 125% of WLL after load-bearing component repair.");
q("M-B", "Chain hoists", "Per E1.6-2, what information must appear on the hoist labels?",
  ["Rated capacity, serial number, electrical specs, connector info, lifting speed, standard compliance, and contact info", "Only the model name", "Only the purchase date", "Only the WLL"], 0,
  "E1.6-2 Section 6 requires full labeling: rated capacity, serial number, electrical specifications, connector information, lifting speed, standard compliance, and manufacturer contact information.");
q("M-B", "Chain hoists", "Per E1.6-1, what are the design factors for hoist power transmission components?",
  ["Yield at least 3X for shear and 1.58X for bearing; ultimate at least 4X static load", "1.5X ultimate", "10X yield everywhere", "2X ultimate"], 0,
  "E1.6-1 Section 6 requires power transmission components to meet yield minimums (3X shear, 1.58X bearing) and an ultimate strength of at least 4 times static load.");
q("M-B", "Chain hoists", "Per E1.6-1, what minimum starting torque must a fixed-speed hoist motor have?",
  ["1.5 times static load torque", "1.0 times static torque", "0.8 times static torque", "3.0 times static torque"], 0,
  "E1.6-1 requires fixed-speed hoist motors to develop at least 1.5 times the static-load starting torque; variable speed motors follow a 1.1X characteristic.");
q("M-B", "Chain hoists", "Per E1.6-1, what does the standard require for load securing devices?",
  ["At least two independent devices; one auto-engages on control release or power removal; neither needs external power; each holds 1.1X static load", "One brake is enough", "Two devices that both require external power", "Rope ties are acceptable backups"], 0,
  "E1.6-1 Section 6.2.3 requires at least two independent load securing devices, one self-engaging on control release or power removal, each able to stop and hold 1.1 times the static load.");
q("M-B", "Chain hoists", "Per E1.6-1, what load tests are required at the annual inspection?",
  ["Static load test at minimum 1X WLL and dynamic test at 1X WLL across min/max speeds, plus an E-stop test in both directions", "No testing is required", "Only an E-stop test", "Testing at 500% WLL"], 0,
  "E1.6-1 Section 11 requires annual inspections by a qualified person with static load testing at a minimum of 1X WLL, dynamic testing across speed ranges, and E-stop testing in both directions.");
q("M-B", "Chain hoists", "Per E1.67, what is the minimum factor of safety for a manual chain (lever) hoist?",
  ["4:1 versus rated load", "2:1", "8:1", "1.5:1"], 0,
  "E1.67 requires a factor of safety of at least 4:1 versus rated load, with the hand chain or lever withstanding 3 times the lift force.");
q("M-B", "Chain hoists", "Per E1.67, a manual hoist brake must:",
  ["Stop and hold the load when the actuating force is removed", "Only hold in the up direction", "Require a locking pin to hold", "Be released before the chain moves"], 0,
  "E1.67 requires the brake to stop and hold the load when the actuating force is removed, and the direction selector must prevent unintended lowering.");
q("M-B", "Chain hoists", "Per E1.67, how often is the annual inspection performed and by whom?",
  ["Every 12 months by a qualified person, with the hoist removed from service during inspection", "Every 6 months by the operator", "Annually during operation", "Only when damage is reported"], 0,
  "E1.67 requires annual inspection by a qualified person every 12 months, and the hoist is removed from service during the inspection.");
q("M-B", "Chain hoists", "Per E1.67, what happens to a manual hoist that fails inspection with questionable or visible damage?",
  ["Removed from service and marked; repairs by a qualified person; unrepairable units permanently removed", "Kept in service at 50% capacity", "Used until the next annual check", "Repaired by whoever is available"], 0,
  "E1.67 Section 4.6 requires removal from service on questionable results or visible damage, marking of damaged hoists, repairs by a qualified person, and permanent removal of unrepairable units.");

// ---- I-A: a couple more electrical questions ----
q("I-A", "Electrical verification", "Per E1.6-4, on what background colour is the red E-stop actuator mounted?",
  ["Yellow", "Red", "Green", "Black"], 0,
  "E1.6-4 specifies the E-stop actuator as red on a yellow background, per IEC/ANSI machine-control conventions.");
q("I-A", "Electrical verification", "Per E1.6-5, what must the installer verify about supply voltage before use?",
  ["Voltage matches the controller and hoist requirements, with adequate current capacity and wire gauge for voltage drop", "That it is single phase only", "That it matches the venue's old service", "Only that the plug fits"], 0,
  "E1.6-5 Section 9 requires verifying supply voltage match, power capacity, wire gauge adequacy, and voltage drop before operation.");

writeFileSync(filePath, JSON.stringify(Q, null, "\t") + "\n", "utf8");
console.log(`Appended; mcq-extra.json now has ${Q.length} questions`);
