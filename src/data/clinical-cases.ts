import type { SubjectId } from "@/types/curriculum";

export interface ClinicalCaseStep {
  id: string;
  stepTitle: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  rationale: string;
  takeaway: string;
}

export interface ClinicalCase {
  id: string;
  subjectId: SubjectId;
  subjectLabel: string;
  accentRgb: string;
  accentHex: string;
  lightAccentHex: string;
  caseCode: string;
  title: string;
  patientLine: string;
  vignette: string;
  vitals: Array<{ label: string; value: string }>;
  lectureId: string;
  lectureTitle: string;
  steps: ClinicalCaseStep[];
}

export const MODULE_103_CLINICAL_CASES: ClinicalCase[] = [
  {
    id: "case-phys-d5w",
    subjectId: "physiology",
    subjectLabel: "Physiology",
    accentRgb: "167, 139, 250",
    accentHex: "#A78BFA",
    lightAccentHex: "#7C3AED",
    caseCode: "CASE 01 · PHYS",
    title: "IV 5% Dextrose & Acute RBC Swelling",
    patientLine: "24-year-old male · Post-appendectomy ward",
    vignette:
      "A 24-year-old male receives rapid maintenance IV infusion of 5% Dextrose in Water (D5W, ~278 mOsm/L in the bag) over 4 hours. He develops headache and nausea; repeat labs show acute hyponatremia (Na+ 129 mEq/L) and elevated mean corpuscular volume (MCV) on peripheral smear.",
    vitals: [
      { label: "Infusate", value: "D5W (278 mOsm/L)" },
      { label: "Serum Na+", value: "129 mEq/L ↓" },
      { label: "RBC MCV", value: "Elevated ↑" },
    ],
    lectureId: "m103-phys-l1",
    lectureTitle: "Cell Membrane Transport 1",
    steps: [
      {
        id: "case-phys-s1",
        stepTitle: "Osmolarity vs. In Vivo Tonicity",
        prompt:
          "D5W has an osmolarity (~278 mOsm/L) nearly identical to normal plasma before infusion. Once glucose enters cells via GLUT transporters and is metabolized to CO2 + H2O, what is the functional tonicity of D5W in vivo?",
        options: [
          "Strictly isotonic — glucose remains trapped in the ECF",
          "Functionally hypotonic — leaving pure free water in the ECF",
          "Functionally hypertonic — generating excess extracellular Na+",
          "Isotonic only inside red blood cells but hypertonic in neurons",
        ],
        correctIndex: 1,
        rationale:
          "Glucose is a penetrating, metabolizable solute. Once cells take up and oxidize dextrose, only free water remains in the extracellular space — diluting ECF osmolarity and making D5W functionally hypotonic.",
        takeaway:
          "Iso-osmotic in the bag ≠ isotonic in the body. Only non-penetrating effective osmoles determine tonicity.",
      },
      {
        id: "case-phys-s2",
        stepTitle: "Osmotic Water Shift & Cellular Morphology",
        prompt:
          "Because the effective reflection coefficient (σ) of metabolized glucose approaches 0, which net fluid shift explains both his elevated RBC MCV and acute headache?",
        options: [
          "Water shifts out of cells into plasma, causing RBC crenation",
          "Zero net water movement across aquaporin channels",
          "Net osmotic water influx from ECF into ICF, causing RBC and neuronal swelling",
          "Active Na+/K+-ATPase reversal pumping water outward",
        ],
        correctIndex: 2,
        rationale:
          "With diluted extracellular fluid, water moves down its water-potential gradient from the hypotonic ECF into the relatively hypertonic ICF — swelling red blood cells (↑ MCV, hemolysis risk) and brain cells (headache / cerebral edema).",
        takeaway:
          "Hypotonic ECF expands intracellular fluid (ICF) volume across all water-permeable membranes.",
      },
      {
        id: "case-phys-s3",
        stepTitle: "Correcting Fluid Selection",
        prompt:
          "Which IV crystalloid maintains true in vivo isotonicity without swelling RBCs because its primary solute acts as a non-penetrating effective osmole?",
        options: [
          "0.9% Normal Saline (NaCl) — Na+ stays extracellular via Na+/K+-ATPase",
          "Sterile distilled water (0 mOsm/L)",
          "5% Urea solution (σ ≈ 0 across cell membranes)",
          "0.45% Half-normal saline",
        ],
        correctIndex: 0,
        rationale:
          "0.9% NaCl (~308 mOsm/L) supplies Na+, which is continuously extruded by Na+/K+-ATPase and therefore behaves as an effective non-penetrating osmole — keeping cell volume unchanged.",
        takeaway:
          "Use 0.9% NaCl (isotonic) to expand ECF without triggering intracellular osmotic swelling.",
      },
    ],
  },
  {
    id: "case-anat-femoral",
    subjectId: "anatomy",
    subjectLabel: "Anatomy",
    accentRgb: "255, 77, 109",
    accentHex: "#FF4D6D",
    lightAccentHex: "#E11D48",
    caseCode: "CASE 02 · ANAT",
    title: "Femoral Triangle Neurovascular Injury",
    patientLine: "31-year-old motorcyclist · Emergency trauma bay",
    vignette:
      "A 31-year-old motorcyclist sustains a deep laceration 3 cm inferior to the mid-inguinal point inside Scarpa's femoral triangle. Pulsatile arterial bleeding is controlled by direct pressure. Neurological exam shows inability to extend the knee against gravity and an absent patellar tendon reflex.",
    vitals: [
      { label: "Site", value: "Femoral Triangle" },
      { label: "Motor", value: "Knee Extension 1/5" },
      { label: "Reflex", value: "Patellar Absent" },
    ],
    lectureId: "m103-anat-l2",
    lectureTitle: "Femoral Triangle, Adductor Canal & Femoral Vessels",
    steps: [
      {
        id: "case-anat-s1",
        stepTitle: "Femoral Sheath & NAVEL Localization",
        prompt:
          "Considering the lateral-to-medial NAVEL arrangement in the femoral triangle, which injured structure lies strictly OUTSIDE the fascial femoral sheath yet explains his lost knee extension and patellar reflex?",
        options: [
          "Femoral vein (intermediate sheath compartment)",
          "Femoral nerve (lateral to and outside the femoral sheath)",
          "Deep inguinal lymph node of Cloquet (femoral canal)",
          "Great saphenous vein piercing cribriform fascia",
        ],
        correctIndex: 1,
        rationale:
          "The femoral sheath (formed by transversalis and iliacus fasciae) encloses only the femoral artery (lateral), femoral vein (intermediate), and femoral canal (medial). The femoral nerve lies lateral to the sheath and supplies quadriceps femoris.",
        takeaway:
          "NAVEL (lateral → medial): Nerve is OUTSIDE the femoral sheath; Artery, Vein, and Empty canal are INSIDE.",
      },
      {
        id: "case-anat-s2",
        stepTitle: "Osteofascial Compartment Correlation",
        prompt:
          "Which osteofascial compartment of the thigh (separated from the posterior flexors by the thick lateral intermuscular septum) is primarily denervated by this lesion?",
        options: [
          "Anterior (extensor) compartment of the thigh",
          "Medial (adductor) compartment supplied by the obturator nerve",
          "Posterior (hamstring) compartment supplied by the sciatic nerve",
          "Gluteal compartment supplied by the superior gluteal nerve",
        ],
        correctIndex: 0,
        rationale:
          "Three intermuscular septa divide the thigh into Anterior (Femoral n., knee extensors), Medial (Obturator n., hip adductors), and Posterior (Sciatic n., hamstrings). Femoral nerve trauma paralyzes the anterior compartment.",
        takeaway:
          "Anterior = Femoral n. · Medial = Obturator n. · Posterior = Sciatic n.",
      },
      {
        id: "case-anat-s3",
        stepTitle: "Adductor Canal & Cutaneous Sensory Loss",
        prompt:
          "If the injury also disrupts the purely sensory branch of the femoral nerve that travels through the adductor (Hunter's) canal without passing through the adductor hiatus, where will numbness appear?",
        options: [
          "Lateral aspect of the thigh (lateral femoral cutaneous nerve)",
          "Medial leg and medial border of the foot (saphenous nerve)",
          "Sole of the foot (tibial nerve)",
          "First dorsal web space (deep fibular nerve)",
        ],
        correctIndex: 1,
        rationale:
          "The saphenous nerve enters the adductor canal alongside the femoral vessels, then pierces the subsartorial fascia between sartorius and gracilis (never traversing the adductor hiatus) to supply skin of the medial leg and medial foot.",
        takeaway:
          "The saphenous nerve exits the roof of Hunter's canal — it does NOT pass through the adductor hiatus.",
      },
    ],
  },
  {
    id: "case-bioc-atp",
    subjectId: "biochemistry",
    subjectLabel: "Biochemistry",
    accentRgb: "16, 185, 129",
    accentHex: "#10B981",
    lightAccentHex: "#059669",
    caseCode: "CASE 03 · BIOC",
    title: "ATP Collapse & Bioenergetic Metabolic Block",
    patientLine: "42-year-old lab chemist · Acute toxicology consult",
    vignette:
      "A 42-year-old chemist exposed to an acute mitochondrial oxidative phosphorylation blocker presents with profound muscle weakness, tachycardia, and severe lactic acidosis. Biopsy telemetry shows a collapsed ATP/ADP ratio and a sharp surge in intracellular AMP.",
    vitals: [
      { label: "ATP / ADP", value: "Severely Low ↓" },
      { label: "Intracellular AMP", value: "Markedly High ↑" },
      { label: "Serum Lactate", value: "8.4 mmol/L ↑↑" },
    ],
    lectureId: "m103-bioc-l1",
    lectureTitle: "Introduction to Metabolism",
    steps: [
      {
        id: "case-bioc-s1",
        stepTitle: "Gibbs Free Energy & Thermodynamic Coupling",
        prompt:
          "Even though biosynthetic and ion-pump enzymes remain structurally intact inside the patient's cells, why do endergonic (+ΔG) pathways abruptly arrest when ATP collapses?",
        options: [
          "Enzymes only lower activation energy (ΔG‡) and cannot drive +ΔG reactions without exergonic ATP hydrolysis coupling",
          "Enzymes require ATP solely to synthesize their own peptide bonds every second",
          "Loss of ATP converts all cellular enzymes into irreversible competitive inhibitors",
          "Enzymes normally make ΔG°' negative only in the presence of oxygen",
        ],
        correctIndex: 0,
        rationale:
          "Catalysts accelerate reaction rate by lowering ΔG‡ but never alter overall ΔG. Endergonic cellular reactions (+ΔG) can only proceed when thermodynamically coupled to exergonic ATP hydrolysis (ΔG°' ≈ -7.3 kcal/mol).",
        takeaway:
          "Enzymes change kinetics (ΔG‡), never thermodynamics (ΔG) — ATP coupling makes +ΔG pathways net negative.",
      },
      {
        id: "case-bioc-s2",
        stepTitle: "High-Energy Phosphoryl Transfer Rescue",
        prompt:
          "With mitochondrial ATP synthase blocked, cells depend on cytosolic substrate-level phosphorylation. Which glycolytic intermediate has a HIGHER phosphoryl transfer potential than ATP (-7.3 kcal/mol) to directly generate ATP from ADP?",
        options: [
          "Glucose-6-phosphate (-3.3 kcal/mol)",
          "Glycerol-3-phosphate (-2.2 kcal/mol)",
          "Phosphoenolpyruvate / PEP (-14.8 kcal/mol)",
          "Adenosine monophosphate / AMP (-3.4 kcal/mol)",
        ],
        correctIndex: 2,
        rationale:
          "PEP (-14.8 kcal/mol) and 1,3-bisphosphoglycerate (-11.8 kcal/mol) sit above ATP (-7.3 kcal/mol) on the phosphoryl transfer ladder, directly donating phosphate to ADP via pyruvate kinase and phosphoglycerate kinase.",
        takeaway:
          "Super-high-energy donors above ATP: PEP (-14.8) > 1,3-BPG (-11.8) > Creatine-P (-10.3) > ATP (-7.3 kcal/mol).",
      },
      {
        id: "case-bioc-s3",
        stepTitle: "Fastest Metabolic Regulation & Redox Coenzymes",
        prompt:
          "Surging AMP immediately accelerates glycolysis (PFK-1) within seconds, while lactate builds up to re-oxidize a specific catabolic coenzyme. Which mechanism and coenzyme pair apply?",
        options: [
          "Transcriptional gene induction (hours) + NADPH oxidation",
          "Allosteric activation (seconds) + NADH re-oxidation to NAD+",
          "Ubiquitin-proteasome degradation + FADH2 synthesis",
          "Epigenetic methylation + cytosolic NADPH generation",
        ],
        correctIndex: 1,
        rationale:
          "Allosteric regulation (AMP activating PFK-1) operates on the fastest timescale (milliseconds to seconds). Meanwhile, anaerobic glycolysis reduces pyruvate to lactate strictly to regenerate NAD+ from NADH so GAPDH can continue producing ATP.",
        takeaway:
          "Allosteric control = fastest (seconds); NADH serves catabolic ATP production while NADPH drives reductive biosynthesis.",
      },
    ],
  },
  {
    id: "case-hist-cartilage",
    subjectId: "histology",
    subjectLabel: "Histology",
    accentRgb: "56, 189, 248",
    accentHex: "#38BDF8",
    lightAccentHex: "#0284C7",
    caseCode: "CASE 04 · HIST",
    title: "Articular Hyaline Cartilage Tear & Healing",
    patientLine: "22-year-old university footballer · Orthopedics follow-up",
    vignette:
      "A 22-year-old footballer suffers a deep focal chondral tear of the articular hyaline cartilage over the medial femoral condyle. Six months post-arthroscopy, biopsy shows the defect filled with dense pink fibrous scar tissue instead of native glassy blue-purple hyaline cartilage.",
    vitals: [
      { label: "Tissue", value: "Articular Hyaline" },
      { label: "Vascularity", value: "Completely Avascular" },
      { label: "Repair", value: "Fibrous Scar Tissue" },
    ],
    lectureId: "m103-hist-l1",
    lectureTitle: "Histology of the Cartilage",
    steps: [
      {
        id: "case-hist-s1",
        stepTitle: "Perichondrium Exception & Nutrition",
        prompt:
          "Unlike costal or tracheal hyaline cartilage, why can articular hyaline cartilage NOT recruit chondroblasts from a surface covering membrane for appositional repair?",
        options: [
          "Articular hyaline cartilage completely lacks a perichondrium and is nourished solely by synovial fluid diffusion",
          "Its perichondrium is replaced by calcified osteons in young adults",
          "Articular cartilage contains dense capillary beds that trigger immediate necrosis",
          "It is composed exclusively of elastic fibers that block mitosis",
        ],
        correctIndex: 0,
        rationale:
          "Two classic tissues lack a perichondrium: articular hyaline cartilage and fibrocartilage. Because articular cartilage is both avascular and perichondrium-free, it relies on diffusion from synovial fluid and has minimal intrinsic regenerative capacity.",
        takeaway:
          "No-Perichondrium Rule: Articular hyaline cartilage & Fibrocartilage.",
      },
      {
        id: "case-hist-s2",
        stepTitle: "Healthy Hyaline Microarchitecture",
        prompt:
          "On H&E microscopy of the intact rim adjacent to the tear, clusters of 2–6 chondrocytes occupy lacunae ringed by deeply basophilic territorial matrix. What do these cell nests signify, and which collagen dominates native hyaline matrix?",
        options: [
          "Appositional osteoid seams · Type I collagen",
          "Isogenous groups (interstitial mitotic growth) · Type II collagen",
          "Howship's lacunae (resorption bays) · Type III reticular collagen",
          "Elastic lamellae · Type IV basement membrane collagen",
        ],
        correctIndex: 1,
        rationale:
          "Isogenous groups form when chondrocytes divide mitotically inside lacunae (interstitial growth). Newly secreted territorial matrix is enriched in sulfated GAGs (intense basophilia), and native hyaline cartilage relies on fine Type II collagen fibrils.",
        takeaway:
          "Hyaline cartilage = glassy matrix + Type II collagen + basophilic territorial halos around isogenous groups.",
      },
      {
        id: "case-hist-s3",
        stepTitle: "Collagen Shift in Scar Repair",
        prompt:
          "Deep chondral injuries breaching subchondral marrow heal via fibrocartilage / dense fibrous scar tissue (staining pink/acidophilic on H&E). Which collagen subtype predominates in that repair scar?",
        options: [
          "Dense bundles of Type I collagen (inferior glide & wear resistance)",
          "Pure Type IV collagen sheets",
          "Orcein-positive elastic fiber sheets",
          "Type II collagen at double normal hydration",
        ],
        correctIndex: 0,
        rationale:
          "Repair tissue derived from marrow mesenchymal/fibroblastic cells lays down dense acidophilic Type I collagen (fibrocartilage / fibrous scar), which lacks the frictionless compressive resilience of native Type II collagen–aggrecan hyaline cartilage.",
        takeaway:
          "Native articular cartilage = Type II collagen; Fibrocartilage / repair scar = thick acidophilic Type I collagen.",
      },
    ],
  },
];
