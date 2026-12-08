#!/usr/bin/env node
// One-shot: programmatically builds mcq-extra.json with valid JSON. Run: node scripts/gen-mcq-extra.mjs
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "etcp-arena-app-data");

const Q = [];
let n = 0;
function q(domain, topic, question, options, answerIndex, explanation) {
  n++;
  Q.push({ id: `mcx-${1000 + n}`, domain, topic, question, options, answerIndex, explanation });
}

// ---- I-B: Rigging Attachments / Hardware / Slings ----
q("I-B","Slings","Which hitch configuration provides the highest rated capacity for a wire rope sling?",
  ["Basket hitch (vertical legs)","Vertical hitch","Choker hitch","All are equal"],0,
  "Basket hitch doubles the single-leg WLL when D/d and angles are adequate, followed by vertical (100%), then choker (~75%).");
q("I-B","Slings","What is the effect of a choker hitch on rated sling capacity?",
  ["Reduces capacity to ~75% of vertical hitch WLL","Increases capacity","No effect","Doubles capacity"],0,
  "The choke point creates a sharp bend at the fitting. This concentrates stress and reduces effective strength to ~75% of vertical rating.");
q("I-B","Slings","Which of the following is NOT a factor that reduces the rated capacity of a wire rope sling?",
  ["Increasing the D/d ratio above 20:1","Using the sling in a choker hitch","Sling angle shallower than 45 degrees from vertical","Kinks or crushing damage"],0,
  "A larger D/d ratio reduces bending stress and improves capacity. Choker hitches reduce capacity; shallower angles increase tension; kinks reduce strength.");
q("I-B","Slings","Per ASME B30.9, wire rope slings shall be removed from service when which condition is present?",
  ["Ten broken wires in one rope lay or five broken wires in one strand","Any single broken wire","Two broken wires per strand","Faded ID only"],0,
  "OSHA 1910.184 and B30.9 specify removal for ten random broken wires in one lay or five in one strand.");
q("I-B","Slings","Which type of damage would require immediate removal of a synthetic web sling?",
  ["Broken or melted fibres, glazing, or a hard shiny appearance","Faded colour of ID tag","Slight edge fraying","Sling still has its tag"],0,
  "Overloading synthetic slings causes broken, glazed, or melted surface fibres with a hard shiny appearance, indicating heat and overload damage.");
q("I-B","Hardware","What is the correct wire rope clip orientation when forming an eye?",
  ["All clips placed with saddle on the live (load-bearing) side of the rope","All clips placed with saddle on the dead end","Alternating saddle orientation","Does not matter"],0,
  "Wire rope clips must have the saddle bearing on the live end. Saddle on the dead end crushes the rope and reduces capacity.");
q("I-B","Hardware","Per ASME B30.26, what is the minimum design factor for shackles in rigging service?",
  ["5:1","3:1","4:1","6:1"],0,
  "ASME B30.26 requires a minimum design factor of 5:1 for shackles.");
q("I-B","Hardware","Per ASME B30.26, when is a shackle removed from service?",
  ["Wear exceeding 10% of original diameter, or nicks/gouges, or damaged pin","Used once","Finish scratched","Pin missing only"],0,
  "B30.26 requires removal for wear >10% of diameter, nicks/gouges, bent/damaged pins, and other conditions reducing safe strength.");
q("I-B","Hardware","What is the Crosby guidance for shackle removal?",
  ["Remove when shackle body diameter reduction exceeds 10%","Remove when reduction exceeds 50%","Remove when pin turns freely","No criteria specified"],0,
  "Crosby guidance: remove shackle when body diameter has worn more than 10% below original dimension.");
q("I-B","Hardware","How should a standard eyebolt be loaded?",
  ["In the plane of the eye only (along eye axis)","Perpendicular to the pin","In any direction","Twisted 45 degrees"],0,
  "Standard eyebolts are loaded in the plane of the eye. Perpendicular loads reduce capacity and may bend or break the bolt.");
q("I-B","Hardware","What is the purpose of a spreader bar?",
  ["Keep sling legs separated to reduce the inboard angle and keep sling tension within limits","Increase weight lifted","Reduce rope diameter needed","Eliminate shackles"],0,
  "A spreader bar keeps sling legs separated, reducing the horizontal tension component and keeping tension within rated capacity.");
q("I-B","Hardware","Per ASME B30.26, what must happen to a turnbuckle with worn threads or bent frame?",
  ["Removed from service","Used at reduced capacity","Used if it still turns","Used if lubricated"],0,
  "ASME B30.26 requires turnbuckle removal for excessive wear, bending, cracked/deformed parts, or other conditions affecting safety.");
q("I-B","Fleet angle","What is the maximum fleet angle for smooth-face drums per ANSI E1.4-3?",
  ["1.5 degrees","2.0 degrees","0.5 degrees","3.0 degrees"],0,
  "ANSI E1.4-3 specifies max 1.5 degrees for smooth drums. Smooth drums require tighter fleet angle than grooved.");
q("I-B","Fleet angle","What is the maximum fleet angle for grooved drums per ANSI E1.4-3?",
  ["2.0 degrees","1.0 degree","1.5 degrees","3.0 degrees"],0,
  "ANSI E1.4-3 specifies max 2 degrees for grooved drums. Grooves guide the rope, allowing a slightly wider angle.");
q("I-B","Fleet angle","What is fleet angle?",
  ["The angle between the wire rope and a line perpendicular to the drum or sheave axis", "The angle between sling legs", "The truss tilt angle", "The hoist tilt angle"],0,
  "Fleet angle is the angle between the rope and a perpendicular from the sheave/drum axis. Excessive fleet angle causes poor spooling and rope wear.");
q("I-B","Hardware","What is the effect of too-small sheave diameter relative to the rope diameter?",
  ["Increased bending stress and accelerated rope fatigue","Reduced fatigue","No effect","Increased strength"],0,
  "A small sheave tightens the bend radius as the rope passes over it, increasing cyclic bending stress and reducing rope life.");
q("I-B","Hardware","What is a turnbuckle used for in rigging?",
  ["Adjusting the tension or length of a wire rope or sling leg","Lifting loads vertically","Attaching shackles only","Connecting chain to hook only"],0,
  "A turnbuckle adjusts tension or length of wire rope or rigging assemblies, such as bridle leg lengths for trim adjustment.");

// ---- I-C: Operations / Installation Sequence ----
q("I-C","Installation sequence","What step comes immediately after floating the object in the ETCP installation sequence?",
  ["Inspect the entire system","Detach from the hoist","Paint the structure","Attach permanently"],0,
  "ETCP sequence: float the object, then inspect the entire system before proceeding.");
q("I-C","Operations","What is a bump check in the ETCP installation sequence?",
  ["A brief controlled hoist activation to verify the system moves and brakes correctly before a full lift","A collision between load and structure","A test of the E-stop only","A vibration test"],0,
  "A bump check verifies hoist engagement and brake release by briefly activating the hoist before committing to a full lift.");
q("I-C","Operations","Why are safety backups (secondary safeties) attached to the load?",
  ["To catch the load if the primary suspension fails during transport or operation","To decorate the load","To increase the load weight","To measure dimensions"],0,
  "Safety backups provide redundancy. If the primary suspension fails, the backup prevents the load from falling.");
q("I-C","Operations","What is the final ETCP installation step before releasing crew to standby?",
  ["Verify trim heights and travel path are clear","Attach the load","Inspect the floor grid","Bump-check the hoist"],0,
  "After raising/lowering and rechecking level, verify trim heights and confirm the travel path is clear.");
q("I-C","Operations","What is the difference between E-stop and LOTO?",
  ["E-stop is for immediate operational stops; LOTO isolates energy during servicing or maintenance","They are the same","E-stop for servicing, LOTO for shows","Neither used in entertainment"],0,
  "Per OSHA 1910.147, LOTO isolates energy during servicing. E-stop is for operational hazard stops. Conflating them is an exam trap.");
q("I-C","Operations","Per E1.6-5, what should be confirmed about motor phasing?",
  ["All motors connected to the same controller turn in the same direction for the same command","Each motor on separate circuits","Three-phase not required","Phasing is irrelevant"],0,
  "E1.6-5 requires all motors to rotate in the same direction for the same command. Wrong phasing is a serious hazard.");
q("I-C","Operations","What is the risk when load level is NOT periodically rechecked during multi-hoist lifts?",
  ["Load shifting can overload a single hoist before it is caught","No risk","Paint gets scratched","Protocol is skipped"],0,
  "Load shifting from truss deflection or secondary loads can overload individual hoists. Periodic rechecks catch this.");
q("I-C","Operations","What does controlled stop mean in the ETCP install sequence?",
  ["Decelerate the load smoothly using hoist controls, avoiding abrupt stops","Always pull E-stop","Cut the chain","Drop into a net"],0,
  "Controlled deceleration avoids shock loading from abrupt deceleration.");
q("I-C","Operations","Per E1.6-3, when is load monitoring recommended?",
  ["Recommended generally, highly recommended for indeterminate multi-point lifts","Never recommended","Only for permanent systems","Only for single-point"],0,
  "E1.6-3 recommends load monitoring generally, with increased emphasis for multi-point indeterminate lifts where distribution is unpredictable.");
q("I-C","Operations","Per E1.6-3, what is a verified load?",
  ["A force confirmed by a calibrated load measurement system","A force estimated by the crew","A software-calculated load only","A client-reported load"],0,
  "E1.6-3 defines verified load as confirmed by a calibrated measurement system (e.g. load cells or dynamometers).");
q("I-C","Operations","What must be done with hoist power when the operator leaves the controls per E1.6-3?",
  ["Power shall not be applied to the hoist while the operator is away","Power stays for speed","Power doubles","Power is irrelevant when away"],0,
  "E1.6-3 Section 9.1.1: no power applied to the hoist while the operator is away from operating controls.");
q("I-C","Operations","What action should be taken when a hoist is unexpectedly stopped during a lift?",
  ["Stop the lift, investigate, resolve before continuing","Continue to avoid delays","Detach safety backup","Ignore if no alarms"],0,
  "Unexpected stoppage must be investigated and resolved before continuing to lift.");

// ---- I-A: Electrical verification / NEC ----
q("I-A","Electrical verification","What is NOT an ETCP Arena electrical verification task?",
  ["Programming the lighting console","Verify voltage","Verify phasing","Verify connections"],0,
  "ETCP Arena electrical verification is limited to voltage, phasing, connections, capacity. Console programming is excluded.");
q("I-A","Electrical verification","Per E1.6-5, what must be verified before applying source power to portable hoist controls?",
  ["Supply voltage matches the controller and hoist requirement","Controller paint colour","Crew size","Weather forecast"],0,
  "E1.6-5 requires the installer to verify supply voltage matches requirements before applying power.");
q("I-A","Electrical verification","What is the primary risk of mismatched pin-out assignments between chain hoist and controller?",
  ["Unwanted operation, motor direction reversal, or electrical faults","No risk; pinouts are universal","Cosmetic damage only","Hoist speed reduction"],0,
  "Mismatched pinouts can reverse phase, causing wrong-direction motor output, shorts, or open circuits.");
q("I-A","NEC articles","Which NEC article governs wiring in theatres and performance areas?",
  ["Article 520","Article 515","Article 555","Article 690"],0,
  "NEC Article 520 covers Theaters, Audience Areas of Motion Picture and Television Studios, Performance Areas, and Similar Locations.");
q("I-A","NEC articles","Which NEC article covers carnivals, circuses, and fairs?",
  ["Article 525","Article 520","Article 530","Article 590"],0,
  "NEC Article 525 covers Carnivals, Circuses, Fairs, and Similar Events including portable wiring requirements.");
q("I-A","NEC articles","Which NEC article covers temporary installations?",
  ["Article 590","Article 520","Article 525","Article 530"],0,
  "NEC Article 590 covers Temporary Installations, relevant to touring and temporary event power.");
q("I-A","Electrical verification","Per E1.6-5, what should be done when phase reversal is discovered on a three-phase hoist system?",
  ["Correct the phase on the power circuit (not the control circuit) before continuing","Continue in reverse","Detach safety backup","Replace the hoist"],0,
  "E1.6-5 requires motor direction corrected on the power circuit (swap supply phases), not the control circuit.");
q("I-A","Electrical verification","What grounding/bonding requirement does E1.6-5 specify for portable hoist controls?",
  ["All equipment shall be bonded to a grounding lug at the power source","Only in wet locations","No bonding if rubber feet","Optional"],0,
  "E1.6-5 Section 9.7: all system equipment shall be bonded to ground at the power source. Lifting structures bonded per local AHJ.");
q("I-A","Electrical verification","Why should supply voltage capacity be verified for hoist controller FLA?",
  ["To prevent voltage drop causing unreliable hoist operation or motor stall","To verify paint","To reduce crew size","For fire code"],0,
  "Inadequate supply capacity or long cable runs cause voltage sag. This can stall hoist motors and make controls unreliable.");

// ---- M-A: Fall protection / PPE ----
q("M-A","Fall protection","What is the E1.39 anchorage requirement for PFAS on portable structures?",
  ["Minimum anchorage ultimate strength of 22.2 kN (5,000 lb) per person", "Minimum 10,000 lb","Minimum 1,000 lb","No minimum"],0,
  "E1.39 requires minimum anchorage ultimate strength of 22.2 kN (5,000 lb) per user unless certified by a qualified person.");
q("M-A","Fall protection","What is a PFAS composed of?",
  ["A full-body harness, an anchorage, and a connecting component designed to arrest a free fall","A hard hat and gloves","A rescue rope only","A fire extinguisher"],0,
  "PFAS (per ANSI/ASSP Z359 and E1.39) = full-body harness + anchorage + connecting device designed to arrest a free fall.");
q("M-A","Fall protection","Per OSHA 1910.140, at what height is fall protection required for general industry?",
  ["4 feet (1.2 m) above a lower level","6 feet","10 feet","20 feet"],0,
  "OSHA 1910.28/140 requires fall protection for general industry at 4 feet or more above a lower level.");
q("M-A","Fall protection","Per OSHA 1926.501, at what height is fall protection required for construction?",
  ["6 feet (1.8 m) above a lower level","4 feet","10 feet","20 feet"],0,
  "OSHA 1926.501 requires fall protection for construction at 6 feet or more above a lower level.");
q("M-A","Fall protection","Per E1.39, when must PFAS equipment be inspected?",
  ["Before each use by the user and by a competent person other than the user at least annually","Only when visibly damaged","Only annually","Only at purchase"],0,
  "E1.39 Section 8: PFAS inspected by user before each use and by a competent person (other than user) at least annually.");
q("M-A","Fall protection","Per E1.39, what happens to PFAS after arresting a fall?",
  ["Immediately removed from service and inspected by a competent person before any further use","Reused if looks OK","Reused forever","Discarded without inspection"],0,
  "E1.39 Section 6.1.3: PFAS components subjected to an arresting force shall be removed from service immediately and inspected.");
q("M-A","Fall protection","When PFAS anchorage is used on a portable structure suspended by hoists, what does E1.39 require?",
  ["Each hoist rated capacity >= 8.90 kN (2,000 lb), loaded <= 50% of rated capacity for PFAS anchorage","Any capacity works","No weight limit","Only 300 lb needed"],0,
  "E1.39 Section 6.1.2: hoists used as PFAS anchorages rated >= 8.90 kN and loaded to no more than 50% rated capacity.");
q("M-A","Fall protection","What standard is cited for PFAS design and testing requirements?",
  ["ANSI/ASSE Z359 Fall Protection Code","ISO 9001","NFPA 70 NEC","IBC"],0,
  "E1.39 references ANSI/ASSP Z359 Fall Protection Code for component design, testing, and requirements.");
q("M-A","Fall protection","What is an SRL (Self-Retracting Lifeline)?",
  ["A device that extends and retracts a lifeline automatically, locking when retraction speed indicates a fall","A manual winch","A fixed-length lanyard","A type of shackle"],0,
  "An SRL auto-extends the lifeline and locks (arrests fall) when retraction speed exceeds a threshold. It minimises free fall distance.");
q("M-A","Personnel access","Per E1.1, what must a wire rope ladder identification tag state?",
  ["One person only, 310 lbs (140 kg) max, plus manufacturer and date","No minimum label","Two climbers allowed","Manufacturer only"],0,
  "ANSI E1.1: ID tag with manufacturer name, date, serial, and 'one person only - 310 lbs (140 kg) max'.");
q("M-A","Personnel access","Per E1.1, what is the maximum climb for a wire rope ladder?",
  ["50 feet (15.2 m)","100 feet","25 feet","No limit"],0,
  "ANSI E1.1: maximum single climb of 50 feet (15.2 m). Longer access requires other means.");
q("M-A","PPE","Per OSHA 1910.132, what must the employer do before selecting PPE?",
  ["Perform a hazard assessment of the workplace to identify hazards requiring PPE","Check the weather","Ask employees","Wait for complaints"],0,
  "OSHA 1910.132(d): employer performs a workplace hazard assessment to determine if PPE is required.");
q("M-A","PPE","What PPE is typically required for arena rigging at height?",
  ["Hard hat, safety glasses, gloves, and fall arrest equipment when above the fall-protection trigger","Swimming goggles","Sunscreen","Sandles"],0,
  "OSHA 1910.132 requires PPE appropriate to the hazard. Rigging at height: hard hat, safety glasses, gloves, fall protection per 1910.140.");

// ---- P-A: Formulas / Forces ----
q("P-A","Dynamic load","What is a dynamic load factor?",
  ["A multiplier applied to static load to account for acceleration/deceleration effects","Always 1.0","A type of sling","A building code term"],0,
  "Dynamic load factor (impact factor) accounts for forces from acceleration or deceleration during starts and stops.");
q("P-A","Bridle forces","What happens to bridle leg tension as the angle from vertical increases?",
  ["Tension increases, approaching infinity as legs approach horizontal","Decreases","Stays constant","Becomes zero"],0,
  "T = W / (2 x cos(theta)). As theta increases, cos decreases, so T increases. At 90 degrees cos = 0 and T is infinite.");
q("P-A","Bridle forces","An 8,000 lb load is on a bridle with legs at 60 degrees from vertical. What is the tension in each leg?",
  ["8,000 lbs per leg","4,000 lbs","2,000 lbs","16,000 lbs"],0,
  "T = 8,000 / (2 x cos(60)) = 8,000 / 1.0 = 8,000 lbs per leg.");
q("P-A","Load distribution","Why is load shifting more dangerous in indeterminate structures?",
  ["Load distribution among hoists is not predictable and can shift rapidly with small deflection changes","There is no difference","Indeterminate structures are lighter","They never shift load"],0,
  "In indeterminate systems with more supports than strictly needed, small movements cause rapid unpredictable load shifting across hoists.");
q("P-A","Load types","What is a point load?",
  ["A concentrated load applied at a single location on a structural member","A distributed load","A rotating load","The load at the CG"],0,
  "A point load is a concentrated force applied at one location, creating concentrated stress there.");
q("P-A","Load types","What is a shock load?",
  ["A sudden additional load from abrupt stopping/starting or impact","A slow constant load","A distributed load","The rope's own weight"],0,
  "Shock loads from abrupt stops/impacts can dramatically exceed static load, hence dynamic factors.");
q("P-A","Truss load","A 40 ft truss has a UDL of 10 lbs/ft. What is the total distributed load?",
  ["400 lbs","40 lbs","4,000 lbs","10 lbs"],0,
  "Total = 40 ft x 10 lbs/ft = 400 lbs.");
q("P-A","Truss load","A 50 ft truss has a UDL of 5 lbs/ft. What is the total distributed load?",
  ["250 lbs","500 lbs","50 lbs","5,000 lbs"],0,
  "Total = 50 ft x 5 lbs/ft = 250 lbs.");
q("P-A","Unit conversion","1 US short ton equals how many pounds (lbs)?",
  ["2,000 lbs","1,000 lbs","907 lbs","2,240 lbs"],0,
  "1 US short ton = 2,000 lbs.");
q("P-A","Design factor","A component has breaking strength 50,000 lbs and WLL 10,000 lbs. What is the design factor?",
  ["5:1","4:1","3:1","2:1"],0,
  "Design factor = breaking strength / WLL = 50,000 / 10,000 = 5:1.");

// ---- P-C: Drawing and schedules ----
q("P-C","Hanging plots","Per E1.4-2, what datum information must rigging drawings show?",
  ["Datum and datum axis lines, coordinates from the datum, units","No datum","Datum optional","Datum only in theatre"],0,
  "E1.4-2 requires rigging drawings to show datum, axis lines, coordinates from datum, and units.");
q("P-C","Hanging plots","Per E1.4-2, what must be shown for trim height on rigging drawings?",
  ["Required hook height (trim height) for each suspension point","Trim height optional","Never shown","Only manufacturer trim"],0,
  "E1.4-2 requires the required hook height (trim height) shown for each suspension point.");
q("P-C","Hanging plots","Per E1.4-2, what electrical info must rigging drawings include?",
  ["Voltage, frequency, phase, current rating, connection method","Voltage only","Motor brand only","Nothing electrical"],0,
  "E1.4-2 requires electrical supply details on rigging drawings.");
q("P-C","Hanging plots","Per E1.4-2, what is a key plan on multi-location venue drawings?",
  ["A small overview map showing the relationship of rigging areas within the venue","A room key","Key personnel list","Shows locks"],0,
  "A key plan is a small-scale overview that orients the viewer where multiple rigging areas exist.");
q("P-C","Hanging plots","Per E1.4-2, what point-specific data must be shown?",
  ["Designation, location, static load, peak dynamic load, moving loads, total static load","Designation only","Location only","Load only"],0,
  "E1.4-2 requires comprehensive point-specific data on rigging drawings.");
q("P-C","Permits and drawings","The ETCP exam requires hanging plots to be verified against what?",
  ["Stamped engineering drawings and allowable load charts","Verbal approval from the venue manager","Client email","Marketing materials"],0,
  "ETCP Drawing and Schedules domain: verify objects against stamped engineering drawings and allowable load charts.");
q("P-C","Hanging plots","Per E1.4-2, what is a legend for on rigging drawings?",
  ["To explain the symbols used for each type of point (hoist type, capacity, etc.)","For decoration","For crew names","For the venue logo"],0,
  "The legend on rigging drawings explains the symbols used so the crew can interpret each point.");

writeFileSync(join(dataDir, "mcq-extra.json"), JSON.stringify(Q, null, "\t") + "\n", "utf8");
console.log(`Generated ${Q.length} extra MCQ questions`);
