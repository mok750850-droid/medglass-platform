import type { SubjectId } from "@/types/curriculum";

export interface SubjectAccentStyle {
  id: SubjectId;
  label: string;
  accentHex: string;
  lightAccentHex: string;
  accentRgb: string;
  lightAccentRgb: string;
}

export const SUBJECT_ACCENTS: Record<SubjectId, SubjectAccentStyle> = {
  physiology: {
    id: "physiology",
    label: "Physiology",
    accentHex: "#A78BFA",
    lightAccentHex: "#7C3AED",
    accentRgb: "167, 139, 250",
    lightAccentRgb: "124, 58, 237",
  },
  anatomy: {
    id: "anatomy",
    label: "Anatomy",
    accentHex: "#FF4D6D",
    lightAccentHex: "#E11D48",
    accentRgb: "255, 77, 109",
    lightAccentRgb: "225, 29, 72",
  },
  biochemistry: {
    id: "biochemistry",
    label: "Biochemistry",
    accentHex: "#10B981",
    lightAccentHex: "#059669",
    accentRgb: "16, 185, 129",
    lightAccentRgb: "5, 150, 105",
  },
  histology: {
    id: "histology",
    label: "Histology",
    accentHex: "#38BDF8",
    lightAccentHex: "#0284C7",
    accentRgb: "56, 189, 248",
    lightAccentRgb: "2, 132, 199",
  },
};

export interface NeuralSpotlightMcq {
  stem: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface NeuralSpotlightPearl {
  id: string;
  subjectId: SubjectId;
  subjectName: string;
  title: string;
  pearl: string;
  twistLabel: string;
  mcq: NeuralSpotlightMcq;
}

/**
 * 12 Authentic Module 103 High-Yield Pearls (3 per discipline: Physiology,
 * Anatomy, Biochemistry, Histology) interleaved round-robin.
 *
 * Each pearl is paired with a 2nd-order / reverse-logic / clinical-application
 * MCQ that NEVER directly recites the pearl's wording.
 */
export const NEURAL_SPOTLIGHT_PEARLS: NeuralSpotlightPearl[] = [
  {
    id: "ns-phys-1",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "5% Dextrose Trap",
    pearl:
      "D5W is iso-osmotic in the IV bag (~278 mOsm/L), but functionally hypotonic in vivo once insulin-mediated glucose uptake & metabolism leave behind free water that swells cells.",
    twistLabel: "Pathology Reversal",
    mcq: {
      stem: "A patient in severe DKA (absolute insulin deficiency) is inadvertently given D5W before insulin therapy. Why does this fail to act like hypotonic free water across insulin-dependent tissues initially?",
      options: [
        "Ketone bodies covalently bind glucose in plasma, blocking water movement",
        "Without insulin, glucose stays extracellular as an effective osmole, pulling water out of cells",
        "D5W has an in-bag osmolarity above 600 mOsm/L, matching 3% hypertonic NaCl",
        "Metabolic acidosis reverses Na⁺/K⁺-ATPase so water is actively pumped out of cells",
      ],
      correctIndex: 1,
      explanation:
        "Glucose only loses tonicity after entering cells via GLUT4 and being metabolized. In severe insulin deficiency, unabsorbed ECF glucose remains an effective osmole — worsening hypertonic cellular dehydration instead of swelling cells.",
    },
  },
  {
    id: "ns-anat-1",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Femoral Nerve Exception",
    pearl:
      "The femoral nerve lies strictly outside the femoral sheath (lateral to the femoral artery) — only the femoral artery, femoral vein, and femoral canal sit inside.",
    twistLabel: "Reverse-Logic Lesion",
    mcq: {
      stem: "A focal vascular injury produces a tense hematoma strictly confined within the fascial walls of the femoral sheath. Which clinical deficit is LEAST likely to result directly from compression inside the sheath?",
      options: [
        "Diminished dorsalis pedis pulse from femoral artery compression",
        "Lower-limb venous congestion from femoral vein collapse",
        "Absent patellar tendon reflex with weak knee extension",
        "Compression of Cloquet's deep inguinal lymph node inside the femoral canal",
      ],
      correctIndex: 2,
      explanation:
        "Because the femoral nerve travels outside the femoral sheath beneath fascia iliaca, a bleed strictly inside the sheath spares quadriceps motor fibers and the patellar reflex. The artery, vein, and femoral canal contents suffer first.",
    },
  },
  {
    id: "ns-bioc-1",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "ATP ΔG Coupling",
    pearl:
      "Endergonic reactions (+ΔG) proceed in vivo by coupling to exergonic ATP hydrolysis (ΔG°′ ≈ −7.3 kcal/mol) through shared high-energy phosphorylated intermediates.",
    twistLabel: "Thermodynamic Trap",
    mcq: {
      stem: "Reaction X (ΔG°′ = +4.0 kcal/mol) normally proceeds when coupled to ATP → ADP + Pi (−7.3 kcal/mol). If an uncoupler forces ATP hydrolysis in a separate site without a shared intermediate, what happens to Reaction X?",
      options: [
        "It still proceeds at ΔG°′ = −3.3 kcal/mol because cellular ATP dropped",
        "It accelerates because elevated inorganic phosphate lowers activation energy",
        "It reverses spontaneously solely from rising cytosolic ADP",
        "It stalls — heat from uncoupled ATP hydrolysis cannot drive an endergonic reaction",
      ],
      correctIndex: 3,
      explanation:
        "Energy coupling requires a common mechanistic intermediate (such as a phosphorylated substrate) so the two ΔG values actually add. Hydrolyzing ATP separately merely dissipates −7.3 kcal/mol as heat while Reaction X remains blocked.",
    },
  },
  {
    id: "ns-hist-1",
    subjectId: "histology",
    subjectName: "Histology",
    title: "Hyaline Cartilage Matrix",
    pearl:
      "Built on Type II collagen and aggrecan proteoglycans, hyaline cartilage is completely avascular and aneural — nourished strictly by diffusion from perichondrium or synovial fluid.",
    twistLabel: "Clinical Consequence",
    mcq: {
      stem: "After 8 weeks in a rigid non-weight-bearing knee cast, deep articular cartilage begins to degenerate despite intact subchondral vessels. What is the primary mechanism?",
      options: [
        "Loss of cyclic joint compression halts synovial fluid pumping and nutrient diffusion through the matrix",
        "Thrombosis of Haversian capillaries cuts off direct arterial inflow into chondrocytes",
        "Absence of pain-fiber firing eliminates neurotrophic support to the matrix",
        "Immobilization forces aggrecan to polymerize into brittle Type I collagen",
      ],
      correctIndex: 0,
      explanation:
        "Because articular cartilage has no blood vessels or nerves, deep chondrocytes depend on cyclic loading to pump synovial nutrients across hydrated aggrecan. Prolonged unloading starves the matrix silently before pain arises.",
    },
  },
  {
    id: "ns-phys-2",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "Na⁺/K⁺-ATPase Stoichiometry",
    pearl:
      "An electrogenic primary active pump exporting 3 Na⁺ out and importing 2 K⁺ in per ATP hydrolyzed — vital for cell volume regulation and resting membrane potential.",
    twistLabel: "2nd-Order Pharmacology",
    mcq: {
      stem: "Ouabain selectively blocks the Na⁺/K⁺-ATPase in cardiomyocytes. Beyond slight membrane depolarization, why does sustained pump inhibition cause both cellular swelling and a rise in intracellular Ca²⁺?",
      options: [
        "Spared ATP directly opens aquaporin channels and releases mitochondrial Ca²⁺",
        "Intracellular Na⁺ drops sharply, reversing Na⁺/Ca²⁺ exchange to export Na⁺",
        "Accumulated intracellular Na⁺ draws water in osmotically and weakens the Na⁺ gradient driving Na⁺/Ca²⁺ extrusion",
        "Extracellular K⁺ accumulation drags free water inward and blocks sarcoplasmic pumps",
      ],
      correctIndex: 2,
      explanation:
        "Halting 3 Na⁺ export raises intracellular Na⁺, increasing cytosolic osmolarity (swelling) while collapsing the inward Na⁺ gradient needed by the secondary-active Na⁺/Ca²⁺ exchanger (NCX) to extrude Ca²⁺.",
    },
  },
  {
    id: "ns-anat-2",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Saphenous Opening",
    pearl:
      "Lies ~4 cm inferolateral to the pubic tubercle, covered by cribriform fascia and transmitting the great saphenous vein to pierce fascia lata and join the femoral vein.",
    twistLabel: "Bedside Differential",
    mcq: {
      stem: "A patient has a tender groin bulge located strictly INFERIOR and LATERAL to the pubic tubercle that expands on coughing. Which anatomical pathway defines this herniation?",
      options: [
        "Superficial inguinal ring — indirect inguinal hernia above the inguinal ligament",
        "Femoral canal & saphenous opening — femoral hernia emerging below the inguinal ligament",
        "Obturator canal — compressing the posterior division of the obturator nerve",
        "Adductor hiatus — herniating beside the descending genicular vessels",
      ],
      correctIndex: 1,
      explanation:
        "Inguinal hernias emerge superomedial to the pubic tubercle, whereas femoral hernias descend through the femoral canal and protrude via the saphenous opening inferolateral to the tubercle — carrying a high risk of strangulation.",
    },
  },
  {
    id: "ns-bioc-2",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "PFK-1 Rate-Limiting Step",
    pearl:
      "PFK-1 is the committed enzyme of glycolysis; fructose-2,6-bisphosphate (F-2,6-BP) is its most potent allosteric activator, overriding inhibitory ATP levels.",
    twistLabel: "Fasting Reversal",
    mcq: {
      stem: "During an overnight fast, glucagon activates PKA in hepatocytes, phosphorylating the bifunctional PFK-2/FBPase-2 complex. How does this shift hepatic glucose flux?",
      options: [
        "F-2,6-BP surges, forcing the liver to burn blood glucose via glycolysis",
        "PKA directly phosphorylates PFK-1 into an irreversibly active state",
        "High hepatic ATP overrides glucagon to lock PFK-1 maximally open",
        "F-2,6-BP drops, silencing PFK-1 and releasing FBPase-1 to favor hepatic gluconeogenesis",
      ],
      correctIndex: 3,
      explanation:
        "Glucagon-driven PKA phosphorylation activates FBPase-2 and inhibits PFK-2, depleting F-2,6-BP. Losing F-2,6-BP shuts down hepatic PFK-1 while disinhibiting FBPase-1 — sparing and exporting glucose for the brain.",
    },
  },
  {
    id: "ns-hist-2",
    subjectId: "histology",
    subjectName: "Histology",
    title: "No-Perichondrium Rule",
    pearl:
      "Two classic exam exceptions lack perichondrium entirely: fibrocartilage (dense Type I collagen bundles) and articular hyaline cartilage of synovial joints.",
    twistLabel: "Regeneration Trap",
    mcq: {
      stem: "An athlete sustains a focal partial-thickness tear confined to knee articular cartilage without breaching subchondral bone. Why does it heal far worse than a rib-cartilage nick?",
      options: [
        "Without perichondrium, there is no chondrogenic progenitor layer to mount appositional repair",
        "Articular chondrocytes undergo programmed death immediately after skeletal maturity",
        "Synovial fluid contains collagenases that dissolve all newly synthesized Type II collagen",
        "Articular cartilage lacks the interstitial water required for matrix synthesis",
      ],
      correctIndex: 0,
      explanation:
        "Perichondrium supplies both vascular diffusion and chondrogenic stem cells for appositional repair. Lacking perichondrium and vessels, superficial articular defects cannot recruit progenitors unless subchondral marrow is breached.",
    },
  },
  {
    id: "ns-phys-3",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "Hydrated Na⁺ vs. K⁺ Trap",
    pearl:
      "Unhydrated Na⁺ is smaller than K⁺, yet its higher charge density attracts a thicker hydration shell — giving hydrated Na⁺ a larger effective diameter.",
    twistLabel: "Biophysics Paradox",
    mcq: {
      stem: "Voltage-gated K⁺ channels exclude the SMALLER unhydrated Na⁺ ion by >1000:1, even though a narrow selectivity pore might seem wide enough for bare Na⁺. Why is Na⁺ rejected?",
      options: [
        "Na⁺ carries a greater positive valence that is electrostatically repelled by the pore",
        "Bare Na⁺ has a wider atomic diameter than the entire K⁺ selectivity filter",
        "K⁺ pores only open after hydrated Na⁺ binds an inhibitory extracellular site",
        "Filter carbonyls match bare K⁺ spacing to repay dehydration cost, but cannot stabilize smaller bare Na⁺",
      ],
      correctIndex: 3,
      explanation:
        "Ions must shed their hydration shells to traverse the narrow filter. Backbone carbonyls sit at the exact distance to coordinate bare K⁺, whereas smaller bare Na⁺ sits too far away to offset its steeper dehydration energy.",
    },
  },
  {
    id: "ns-anat-3",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Iliotibial (IT) Tract",
    pearl:
      "Lateral thickening of fascia lata receiving tensor fasciae latae and the superficial ¾ of gluteus maximus, inserting onto Gerdy's tubercle of the lateral tibia.",
    twistLabel: "Integrated Lesion",
    mcq: {
      stem: "A runner develops sharp lateral knee pain at ~30° of flexion alongside weak hip abduction from injury to the nerve supplying tensor fasciae latae. Which nerve and friction site are involved?",
      options: [
        "Inferior gluteal nerve; friction over the head of the fibula",
        "Femoral nerve; avulsion from the anterior tibial tuberosity",
        "Superior gluteal nerve; friction of the taut IT band across the lateral femoral epicondyle",
        "Common fibular nerve; entrapment beneath the patellar retinaculum",
      ],
      correctIndex: 2,
      explanation:
        "Tensor fasciae latae is innervated by the superior gluteal nerve (not inferior gluteal, which supplies gluteus maximus), and near 30° flexion the taut IT tract rubs directly across the lateral femoral epicondyle proximal to Gerdy's tubercle.",
    },
  },
  {
    id: "ns-bioc-3",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "NADH vs. NADPH Roles",
    pearl:
      "Catabolism is oxidative and yields NADH/FADH₂ for ETC ATP synthesis; anabolism is reductive and consumes NADPH for biosynthesis and glutathione antioxidant defense.",
    twistLabel: "Clinical Enzymology",
    mcq: {
      stem: "A patient with G6PD deficiency develops acute hemolytic anemia with Heinz bodies after primaquine exposure, even though RBC glycolysis still produces ample NADH. Why can't NADH prevent hemolysis?",
      options: [
        "Glutathione reductase strictly requires NADPH (from the HMP shunt), not NADH, to regenerate reduced glutathione",
        "RBC mitochondria consume all available NADH in Complex I before it reaches hemoglobin",
        "Primaquine blocks hexokinase simultaneously, halting glycolytic NADH generation",
        "Cytosolic NADH directly oxidizes Fe²⁺ heme into precipitated methemoglobin",
      ],
      correctIndex: 0,
      explanation:
        "The 2′-phosphate on NADPH reserves it for reductive enzymes like glutathione reductase. Mature RBCs lack mitochondria and rely solely on G6PD in the HMP shunt for NADPH to detoxify ROS — glycolytic NADH cannot substitute.",
    },
  },
  {
    id: "ns-hist-3",
    subjectId: "histology",
    subjectName: "Histology",
    title: "Osteoclasts & Volkmann Canals",
    pearl:
      "Multinucleated monocyte-lineage osteoclasts resorb bone in Howship's lacunae; Volkmann's canals pierce transversely without concentric lamellae.",
    twistLabel: "Pathology Paradox",
    mcq: {
      stem: "In osteopetrosis caused by loss-of-function of osteoclast carbonic anhydrase II, patients paradoxically develop dense yet brittle bones AND pancytopenia. Which mechanism explains both?",
      options: [
        "Hyperactive osteoblasts fill Volkmann canals with avascular fibrocartilage",
        "Failure to acidify Howship's lacunae halts bone resorption, preventing microfracture remodeling while crowding out the marrow cavity",
        "Excess H⁺ secretion dissolves periosteal collagen and causes spontaneous fractures",
        "Osteoclasts transdifferentiate into adipocytes that replace hematopoietic stem cells",
      ],
      correctIndex: 1,
      explanation:
        "Osteoclasts require carbonic anhydrase II to pump H⁺ across their ruffled border into Howship's lacunae. Without acid resorption, unremodeled dense bone becomes chalk-like/brittle and obliterates the bone marrow space (pancytopenia).",
    },
  },
];
