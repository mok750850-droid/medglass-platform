import type {
  Lecture,
  ModuleId,
  ModuleMeta,
  SubjectId,
  SubjectMeta,
} from "@/types/curriculum";

export const MODULES: ModuleMeta[] = [
  {
    id: "module-101",
    code: "MOD 101",
    label: "Module 101",
    title: "Foundations of Human Structure & Function",
    description:
      "Introductory cellular organization, anatomical terminology, and basic medical chemistry.",
    status: "coming-soon",
  },
  {
    id: "module-102",
    code: "MOD 102",
    label: "Module 102",
    title: "Blood, Immunity & Autonomic Integration",
    description:
      "Hematopoiesis, innate & adaptive immunity, and autonomic neurotransmission.",
    status: "coming-soon",
  },
  {
    id: "module-103",
    code: "MOD 103",
    label: "Module 103",
    title: "Locomotor, Membrane Biophysics & Metabolism",
    description:
      "Core preclinical integration across Physiology, Anatomy, Biochemistry, and Histology with verbatim department notes, Light & Dark PDFs, and 380 verified 5-tier MCQs.",
    status: "active",
  },
];

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  physiology: {
    id: "physiology",
    name: "Physiology",
    shortName: "Physiology",
    accentHex: "#A78BFA",
    accentRgb: "167, 139, 250",
    lightAccentHex: "#7C3AED",
    lightAccentRgb: "124, 58, 237",
    subtitle: "Membrane Transport, Tonicity & Excitable Cells",
    description:
      "Simple & facilitated diffusion, primary/secondary active transport, osmolarity vs. tonicity traps, and Na+/K+-ATPase biophysics distilled into exam-ready clarity.",
    examWeight: "High Clinical Weight",
    mcqPoolCount: 90,
    iconKey: "ecg",
  },
  anatomy: {
    id: "anatomy",
    name: "Anatomy",
    shortName: "Anatomy",
    accentHex: "#F87171",
    accentRgb: "248, 113, 113",
    lightAccentHex: "#DC2626",
    lightAccentRgb: "220, 38, 38",
    subtitle: "Lower Limb Fascia, Compartments & Neurovasculature",
    description:
      "Fascia lata, iliotibial tract, saphenous opening, femoral triangle, and thigh osteofascial compartments taught with surgical & OSPE precision.",
    examWeight: "Spotter & OSPE Essential",
    mcqPoolCount: 90,
    iconKey: "bone",
  },
  biochemistry: {
    id: "biochemistry",
    name: "Biochemistry",
    shortName: "Biochemistry",
    accentHex: "#34D399",
    accentRgb: "52, 211, 153",
    lightAccentHex: "#059669",
    lightAccentRgb: "5, 150, 105",
    subtitle: "Bioenergetics, Metabolic Pathways & Regulation",
    description:
      "Anabolic vs. catabolic logic, high-energy phosphate bonds, Gibbs free energy coupling, redox coenzymes (NADH/NADPH), and fed-fasting integration.",
    examWeight: "Mechanism-Heavy",
    mcqPoolCount: 105,
    iconKey: "molecule",
  },
  histology: {
    id: "histology",
    name: "Histology",
    shortName: "Histology",
    accentHex: "#38BDF8",
    accentRgb: "56, 189, 248",
    lightAccentHex: "#0284C7",
    lightAccentRgb: "2, 132, 199",
    subtitle: "Cartilage Microarchitecture & Connective Matrices",
    description:
      "Hyaline, elastic, and fibrocartilage ultrastructure, perichondrium rules, collagen subtype mapping, isogenous groups, and slide-identification traps.",
    examWeight: "High-Yield Slide Traps",
    mcqPoolCount: 95,
    iconKey: "microscope",
  },
};

export const SUBJECT_LIST: SubjectMeta[] = [
  SUBJECTS.physiology,
  SUBJECTS.anatomy,
  SUBJECTS.biochemistry,
  SUBJECTS.histology,
];

/**
 * Central Curriculum Registry
 * ------------------------------------------------------------------
 * Adding a new lecture takes seconds: append a new Lecture entry below
 * with its youtubeId, chapters, PDF paths, and quickQuiz questions.
 * Swap any `youtubeId` with your unlisted or public YouTube video ID.
 */
export const LECTURES: Lecture[] = [
  // ==================== PHYSIOLOGY ====================
  {
    id: "m103-phys-l1",
    moduleId: "module-103",
    subjectId: "physiology",
    lectureNumber: 1,
    title: "Cell Membrane Transport 1",
    subtitle:
      "Lipid bilayer permeability, hydrated Na+ vs. K+ selectivity, Fick's law, osmolarity vs. tonicity (5% dextrose trap), and carrier kinetics.",
    instructor: "Module 103 Faculty",
    durationLabel: "42:18",
    durationSeconds: 2538,
    youtubeId: "v7Q9BrNEYpw",
    highYieldSummary: [
      "5% Dextrose (D5W) is iso-osmotic in the IV bag (~278 mOsm/L), but functionally HYPOTONIC in vivo once glucose enters cells and is metabolized — leaving pure free water that expands ICF and causes cell swelling.",
      "Although unhydrated Na+ is smaller than K+, Na+ has a higher charge density and attracts a LARGER hydration shell, giving hydrated Na+ a larger effective diameter than hydrated K+.",
      "Facilitated diffusion uses carrier proteins down an electrochemical gradient without direct ATP hydrolysis, showing saturation (Tmax), stereospecificity, and competitive inhibition.",
    ],
    chapters: [
      {
        id: "phys-l1-c1",
        title: "Phospholipid Bilayer & Lipid-Soluble Diffusion",
        startSeconds: 0,
        timestampLabel: "00:00",
        note: "O2, CO2, N2 & steroid hormone permeability",
      },
      {
        id: "phys-l1-c2",
        title: "Fick's Law of Diffusion & Membrane Factors",
        startSeconds: 412,
        timestampLabel: "06:52",
        note: "Surface area, partition coefficient & thickness",
      },
      {
        id: "phys-l1-c3",
        title: "Ion Channels & Hydrated Na+ vs. K+ Selectivity Trap",
        startSeconds: 890,
        timestampLabel: "14:50",
        note: "Hydration shell physics & gating types",
      },
      {
        id: "phys-l1-c4",
        title: "Facilitated Diffusion: GLUT Carriers & Tmax Kinetics",
        startSeconds: 1365,
        timestampLabel: "22:45",
        note: "Saturation curve vs. linear simple diffusion",
      },
      {
        id: "phys-l1-c5",
        title: "Osmosis, Reflection Coefficient & 5% Dextrose Trap",
        startSeconds: 1840,
        timestampLabel: "30:40",
        note: "Why iso-osmotic ≠ isotonic clinically",
      },
      {
        id: "phys-l1-c6",
        title: "Written Final Patterns & High-Yield MCQ Drills",
        startSeconds: 2210,
        timestampLabel: "36:50",
        note: "Compare simple vs. facilitated diffusion table",
      },
    ],
    notesPdf: {
      title: "Physiology L1 — Cell Membrane Transport 1 Notes",
      pages: 14,
      fileSize: "2.4 MB",
      lightUrl: "/pdfs/m103-phys-l1-notes-light.pdf",
      darkUrl: "/pdfs/m103-phys-l1-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Physiology L1 — Verified MCQ Bank",
      pages: 18,
      fileSize: "1.9 MB",
      lightUrl: "/pdfs/m103-phys-l1-mcq-light.pdf",
      darkUrl: "/pdfs/m103-phys-l1-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "48 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "phys-l1-q1",
        tier: "TRAP",
        stem: "A patient receives an intravenous infusion of 5% dextrose in water (D5W, ~278 mOsm/L). Once the infused glucose is rapidly taken up by cells and metabolized, what is the net physiological effect on red blood cells?",
        options: [
          "No volume change because 5% dextrose remains strictly isotonic in vivo",
          "Cellular shrinkage (crenation) due to extracellular hyperosmolarity",
          "Cellular swelling because D5W becomes functionally hypotonic after glucose metabolism",
          "Immediate cessation of Na+/K+-ATPase pump activity",
        ],
        correctIndex: 2,
        explanation:
          "Classic Physiology trap: 5% dextrose is iso-osmotic in the IV bag, NOT permanently isotonic in the body. Glucose is rapidly transported into cells (GLUT) and metabolized to CO2 + H2O, leaving pure free water behind — making the solution functionally hypotonic and driving osmotic water influx (cell swelling).",
        clinicalPearl:
          "Never confuse iso-osmotic with isotonic: tonicity depends exclusively on NON-penetrating (effective) osmoles like Na+.",
      },
      {
        id: "phys-l1-q2",
        tier: "TRAP",
        stem: "Despite sodium (Na+) having a smaller atomic radius than potassium (K+), why does hydrated Na+ diffuse MORE slowly through water-filled pores than hydrated K+?",
        options: [
          "Na+ carries a divalent (+2) charge inside physiological saline",
          "Na+ has higher surface charge density and binds a larger shell of water molecules",
          "K+ is lipid-soluble and crosses the phospholipid core directly",
          "Na+ forms covalent bonds with membrane cholesterol",
        ],
        correctIndex: 1,
        explanation:
          "Because unhydrated Na+ is smaller, its positive charge is concentrated over a smaller surface area (higher charge density). This pulls in a thicker, tightly bound hydration shell of water dipoles, making hydrated Na+ physically bulkier than hydrated K+.",
      },
      {
        id: "phys-l1-q3",
        tier: "HIGH-YIELD",
        stem: "Which kinetic feature definitively distinguishes carrier-mediated facilitated diffusion (e.g., GLUT4) from simple diffusion across a biological membrane?",
        options: [
          "Net movement occurs down a concentration gradient",
          "Direct hydrolysis of ATP by the transport protein",
          "Approach to a transport maximum (Tmax) due to carrier saturation",
          "Linear, non-saturable increase in flux as concentration rises indefinitely",
        ],
        correctIndex: 2,
        explanation:
          "Both simple and facilitated diffusion move solutes passively down their concentration gradient without ATP, but facilitated diffusion relies on finite binding sites on carrier proteins — producing hyperbolic saturation kinetics (Tmax) and competitive inhibition.",
      },
      {
        id: "phys-l1-q4",
        tier: "WRITTEN KEY",
        stem: "According to Fick's First Law of Diffusion, which combination of membrane and solute properties MAXIMIZES the rate of simple diffusion?",
        options: [
          "Thick membrane, small surface area, high molecular weight",
          "Thin membrane, large surface area, high oil/water partition coefficient, steep concentration gradient",
          "Low temperature, low lipid solubility, narrow cross-sectional area",
          "High reflection coefficient (sigma = 1) and large hydrated ion radius",
        ],
        correctIndex: 1,
        explanation:
          "Diffusion rate J = (D × A × ΔC) / Δx. Flux increases directly with surface area (A), concentration gradient (ΔC), temperature, and lipid solubility (partition coefficient), and inversely with membrane thickness (Δx) and square root of molecular weight.",
      },
      {
        id: "phys-l1-q5",
        tier: "HIGH LEVEL",
        stem: "A solute has a Staverman reflection coefficient (σ) of 0.0 across a capillary wall. If 300 mOsm/L of this solute is added to plasma, what effective osmotic pressure does it exert at equilibrium?",
        options: [
          "Full theoretical osmotic pressure predicted by van 't Hoff's law",
          "Half of the theoretical osmotic pressure",
          "Zero effective osmotic pressure because the solute equilibrates freely across the membrane",
          "Negative osmotic pressure pulling solute out of the plasma",
        ],
        correctIndex: 2,
        explanation:
          "Effective osmotic pressure = σ · R · T · ΔC. When σ = 0 (freely permeable solute such as urea across most membranes), the solute penetrates as easily as water and exerts ZERO sustained osmotic pull (ineffective osmole).",
      },
      {
        id: "phys-l1-q6",
        tier: "CORE",
        stem: "Which group of molecules crosses the hydrophobic phospholipid bilayer fastest via unassisted simple diffusion?",
        options: [
          "Large negatively charged plasma proteins (albumin)",
          "Small uncharged lipophilic gases (O2, CO2, N2) and steroid hormones",
          "Hydrophilic glucose and amino acids",
          "Hydrated Na+ and Ca2+ ions",
        ],
        correctIndex: 1,
        explanation:
          "Small nonpolar gases (O2, CO2, N2) and lipid-soluble molecules (steroids, ethanol) dissolve directly through the hydrophobic fatty acid tail core without requiring channels or carriers.",
      },
    ],
  },
  {
    id: "m103-phys-l2",
    moduleId: "module-103",
    subjectId: "physiology",
    lectureNumber: 2,
    title: "Active Transport, Na+/K+-ATPase & Vesicular Traffic",
    subtitle:
      "Primary vs. secondary active transport (SGLT1, NCX), electrogenic 3 Na+/2 K+ stoichiometry, ouabain inhibition, and endocytosis.",
    instructor: "Module 103 Faculty",
    durationLabel: "39:40",
    durationSeconds: 2380,
    youtubeId: "v7Q9BrNEYpw",
    highYieldSummary: [
      "Na+/K+-ATPase pumps 3 Na+ out and 2 K+ in per ATP hydrolyzed — making it electrogenic and essential for cell volume stability.",
      "Cardiac glycosides (ouabain, digoxin) bind the extracellular K+ site of Na+/K+-ATPase, raising intracellular Na+ and slowing Na+/Ca2+ exchange.",
      "SGLT1 (intestinal & renal glucose uptake) is secondary active symport powered indirectly by the basolateral Na+/K+-ATPase gradient.",
    ],
    chapters: [
      {
        id: "phys-l2-c1",
        title: "Primary Active Transport & Na+/K+-ATPase Stoichiometry",
        startSeconds: 0,
        timestampLabel: "00:00",
      },
      {
        id: "phys-l2-c2",
        title: "Secondary Active Symport (SGLT1) & Antiport (NCX)",
        startSeconds: 780,
        timestampLabel: "13:00",
      },
      {
        id: "phys-l2-c3",
        title: "Receptor-Mediated Endocytosis & Exocytosis",
        startSeconds: 1620,
        timestampLabel: "27:00",
      },
    ],
    notesPdf: {
      title: "Physiology L2 — Active Transport Study Notes",
      pages: 13,
      fileSize: "2.2 MB",
      lightUrl: "/pdfs/m103-phys-l2-notes-light.pdf",
      darkUrl: "/pdfs/m103-phys-l2-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Physiology L2 — Verified MCQ Bank",
      pages: 16,
      fileSize: "1.8 MB",
      lightUrl: "/pdfs/m103-phys-l2-mcq-light.pdf",
      darkUrl: "/pdfs/m103-phys-l2-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "42 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "phys-l2-q1",
        tier: "HIGH-YIELD",
        stem: "Inhibition of the Na+/K+-ATPase pump by ouabain causes an immediate rise in intracellular Na+ and cell swelling primarily because:",
        options: [
          "The pump normally extrudes 3 Na+ for every 2 K+ imported, preventing net intracellular osmotic accumulation",
          "Ouabain directly opens aquaporin-2 water channels in all somatic cells",
          "The pump normally hydrolyzes glucose directly in the extracellular fluid",
          "Extracellular K+ drops to zero within seconds",
        ],
        correctIndex: 0,
        explanation:
          "By extruding 3 Na+ for 2 K+, the Na+/K+-ATPase counteracts the Gibbs–Donnan osmotic pull of fixed intracellular proteins. Blocking it causes Na+ and Cl- accumulation followed by osmotic water influx and cell swelling.",
      },
      {
        id: "phys-l2-q2",
        tier: "CORE",
        stem: "Intestinal epithelial glucose absorption via apical SGLT1 is classified as:",
        options: [
          "Simple diffusion",
          "Primary active transport",
          "Secondary active symport (co-transport)",
          "Receptor-mediated pinocytosis",
        ],
        correctIndex: 2,
        explanation:
          "SGLT1 harnesses the downhill inward Na+ electrochemical gradient (established by basolateral Na+/K+-ATPase) to drive uphill glucose entry in the same direction (symport).",
      },
    ],
  },

  // ==================== ANATOMY ====================
  {
    id: "m103-anat-l1",
    moduleId: "module-103",
    subjectId: "anatomy",
    lectureNumber: 1,
    title: "Fascia & Compartments of the Thigh",
    subtitle:
      "Superficial fascia, fascia lata, iliotibial tract, saphenous opening (cribriform fascia), and anterior/medial/posterior thigh compartments.",
    instructor: "Module 103 Faculty",
    durationLabel: "38:45",
    durationSeconds: 2325,
    youtubeId: "X9ZZ6tcxArI",
    highYieldSummary: [
      "The iliotibial (IT) tract is the lateral thickening of fascia lata receiving insertions of tensor fasciae latae and the superficial 3/4 of gluteus maximus, inserting onto Gerdy's tubercle of the tibia.",
      "Three intermuscular septa (lateral, medial, posterior) extend from fascia lata to the linea aspera of the femur, dividing the thigh into Anterior (Femoral n.), Medial (Obturator n.), and Posterior (Sciatic n.) compartments.",
      "The saphenous opening lies ~4 cm inferolateral to the pubic tubercle, covered by cribriform fascia and pierced by the great saphenous vein.",
    ],
    chapters: [
      {
        id: "anat-l1-c1",
        title: "Superficial Fascia, Great Saphenous Vein & Inguinal Nodes",
        startSeconds: 0,
        timestampLabel: "00:00",
        note: "Fatty vs. membranous layers & cutaneous nerves",
      },
      {
        id: "anat-l1-c2",
        title: "Fascia Lata Attachments & Iliotibial Tract Biomechanics",
        startSeconds: 390,
        timestampLabel: "06:30",
        note: "TFL + gluteus maximus onto Gerdy's tubercle",
      },
      {
        id: "anat-l1-c3",
        title: "Saphenous Opening & Cribriform Fascia Relations",
        startSeconds: 825,
        timestampLabel: "13:45",
        note: "4 cm inferolateral to pubic tubercle landmark",
      },
      {
        id: "anat-l1-c4",
        title: "Three Intermuscular Septa & Osteofascial Compartments",
        startSeconds: 1320,
        timestampLabel: "22:00",
        note: "Anterior, medial & posterior nerve/artery map",
      },
      {
        id: "anat-l1-c5",
        title: "Dual-Innervation Hybrid Muscles (Exam Traps)",
        startSeconds: 1795,
        timestampLabel: "29:55",
        note: "Pectineus, adductor magnus & biceps femoris",
      },
      {
        id: "anat-l1-c6",
        title: "OSPE Spotter Drills & Femoral Hernia Tie-In",
        startSeconds: 2060,
        timestampLabel: "34:20",
        note: "Femoral sheath vs. femoral nerve exclusion trap",
      },
    ],
    notesPdf: {
      title: "Anatomy L1 — Fascia & Compartments of the Thigh Notes",
      pages: 15,
      fileSize: "3.1 MB",
      lightUrl: "/pdfs/m103-anat-l1-notes-light.pdf",
      darkUrl: "/pdfs/m103-anat-l1-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Anatomy L1 — Verified MCQ Bank",
      pages: 18,
      fileSize: "2.2 MB",
      lightUrl: "/pdfs/m103-anat-l1-mcq-light.pdf",
      darkUrl: "/pdfs/m103-anat-l1-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "46 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "anat-l1-q1",
        tier: "TRAP",
        stem: "Which neurovascular structure lies INSIDE the femoral triangle but strictly OUTSIDE the fascial compartments of the femoral sheath?",
        options: [
          "Femoral artery",
          "Femoral vein",
          "Femoral nerve",
          "Deep inguinal lymph node of Cloquet",
        ],
        correctIndex: 2,
        explanation:
          "Classic lower-limb anatomy trap: the femoral sheath (derived from transversalis & iliacus fasciae) encloses only the femoral artery (lateral), femoral vein (intermediate), and femoral canal/lymphatics (medial). The femoral nerve lies lateral to the sheath.",
        clinicalPearl:
          "Mnemonic from lateral to medial: NAVEL — Nerve sits OUTSIDE the sheath; Artery, Vein, Empty space (canal) sit INSIDE.",
      },
      {
        id: "anat-l1-q2",
        tier: "HIGH-YIELD",
        stem: "The iliotibial tract (lateral thickening of the fascia lata) receives the combined insertions of which two muscles before attaching to Gerdy's tubercle on the anterolateral tibia?",
        options: [
          "Sartorius and rectus femoris",
          "Tensor fasciae latae and gluteus maximus (superficial 3/4)",
          "Gluteus medius and piriformis",
          "Vastus lateralis and short head of biceps femoris",
        ],
        correctIndex: 1,
        explanation:
          "Both tensor fasciae latae and three-quarters of gluteus maximus insert into the iliotibial tract, stabilizing the extended knee during standing and walking.",
      },
      {
        id: "anat-l1-q3",
        tier: "WRITTEN KEY",
        stem: "Which structure pierces the cribriform fascia covering the saphenous opening to drain into the femoral vein ~4 cm inferolateral to the pubic tubercle?",
        options: [
          "Small saphenous vein",
          "Great saphenous vein",
          "Profunda femoris artery",
          "Obturator nerve anterior division",
        ],
        correctIndex: 1,
        explanation:
          "The great saphenous vein ascends along the medial thigh, curves over the falciform margin, and pierces the cribriform fascia at the saphenous opening to empty into the femoral vein.",
      },
      {
        id: "anat-l1-q4",
        tier: "HIGH LEVEL",
        stem: "A patient sustains an isolated complete injury to the obturator nerve during pelvic surgery. Which adductor compartment muscle partially retains function because its hamstring portion is innervated by the tibial division of the sciatic nerve?",
        options: [
          "Gracilis",
          "Adductor brevis",
          "Adductor magnus",
          "Obturator externus",
        ],
        correctIndex: 2,
        explanation:
          "Adductor magnus is a classic dual-innervation hybrid muscle: its adductor part is supplied by the posterior division of the obturator nerve, whereas its ischiocondylar (hamstring) part is supplied by the tibial division of the sciatic nerve.",
      },
      {
        id: "anat-l1-q5",
        tier: "CORE",
        stem: "Which of the three intermuscular septa attaching fascia lata to the linea aspera is the strongest and separates the anterior extensor compartment from the posterior flexor compartment?",
        options: [
          "Lateral intermuscular septum",
          "Medial intermuscular septum",
          "Posterior intermuscular septum",
          "Cribriform septum",
        ],
        correctIndex: 0,
        explanation:
          "The lateral intermuscular septum is the thickest and strongest septum in the thigh, firmly separating the anterior (quadriceps) and posterior (hamstring) compartments.",
      },
      {
        id: "anat-l1-q6",
        tier: "HIGH-YIELD",
        stem: "In the standard osteofascial organization of the thigh, what is the primary motor nerve of the anterior, medial, and posterior compartments respectively?",
        options: [
          "Femoral, Sciatic, Obturator",
          "Femoral, Obturator, Sciatic",
          "Obturator, Femoral, Tibial",
          "Superior gluteal, Obturator, Common fibular",
        ],
        correctIndex: 1,
        explanation:
          "Anterior compartment (extensors of knee) = Femoral nerve; Medial compartment (adductors of hip) = Obturator nerve; Posterior compartment (hamstrings) = Sciatic nerve.",
      },
    ],
  },
  {
    id: "m103-anat-l2",
    moduleId: "module-103",
    subjectId: "anatomy",
    lectureNumber: 2,
    title: "Femoral Triangle, Adductor Canal & Femoral Vessels",
    subtitle:
      "Boundaries of Scarpa's triangle, Hunter's subsartorial canal contents, profunda femoris branches, and femoral hernia anatomy.",
    instructor: "Module 103 Faculty",
    durationLabel: "41:12",
    durationSeconds: 2472,
    youtubeId: "X9ZZ6tcxArI",
    highYieldSummary: [
      "Femoral triangle boundaries: superior = inguinal ligament, lateral = medial border of sartorius, medial = medial border of adductor longus.",
      "Adductor (Hunter's) canal transmits the femoral artery, femoral vein, saphenous nerve, and nerve to vastus medialis.",
      "Femoral hernias emerge inferior and lateral to the pubic tubercle through the femoral ring (medial to the femoral vein).",
    ],
    chapters: [
      {
        id: "anat-l2-c1",
        title: "Femoral Triangle Roof, Floor & Boundaries",
        startSeconds: 0,
        timestampLabel: "00:00",
      },
      {
        id: "anat-l2-c2",
        title: "Adductor (Hunter's) Canal & Adductor Hiatus",
        startSeconds: 810,
        timestampLabel: "13:30",
      },
      {
        id: "anat-l2-c3",
        title: "Profunda Femoris & Femoral Hernia Ring Relations",
        startSeconds: 1590,
        timestampLabel: "26:30",
      },
    ],
    notesPdf: {
      title: "Anatomy L2 — Femoral Triangle & Canal Notes",
      pages: 13,
      fileSize: "2.7 MB",
      lightUrl: "/pdfs/m103-anat-l2-notes-light.pdf",
      darkUrl: "/pdfs/m103-anat-l2-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Anatomy L2 — Verified MCQ Bank",
      pages: 16,
      fileSize: "1.8 MB",
      lightUrl: "/pdfs/m103-anat-l2-mcq-light.pdf",
      darkUrl: "/pdfs/m103-anat-l2-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "44 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "anat-l2-q1",
        tier: "HIGH-YIELD",
        stem: "Which structure forms the medial boundary of the femoral ring and is at risk of strangulating a femoral hernia?",
        options: [
          "Femoral vein",
          "Lacunar ligament",
          "Pectineal (Cooper's) ligament",
          "Iliopectineal arch",
        ],
        correctIndex: 1,
        explanation:
          "The sharp, unyielding lateral edge of the lacunar ligament forms the medial boundary of the femoral ring — explaining why femoral hernias have a high risk of strangulation.",
      },
      {
        id: "anat-l2-q2",
        tier: "TRAP",
        stem: "Which nerve enters the adductor (Hunter's) canal alongside the femoral vessels but does NOT pass through the adductor hiatus into the popliteal fossa?",
        options: [
          "Sciatic nerve",
          "Saphenous nerve",
          "Posterior division of obturator nerve",
          "Lateral femoral cutaneous nerve",
        ],
        correctIndex: 1,
        explanation:
          "The saphenous nerve travels through the adductor canal and pierces its fascial roof between sartorius and gracilis — it never passes through the adductor hiatus.",
      },
    ],
  },

  // ==================== BIOCHEMISTRY ====================
  {
    id: "m103-bioc-l1",
    moduleId: "module-103",
    subjectId: "biochemistry",
    lectureNumber: 1,
    title: "Introduction to Metabolism",
    subtitle:
      "Anabolism vs. catabolism, Gibbs free energy (ΔG) coupling, ATP & high-energy bonds, NADH vs. NADPH roles, and metabolic compartmentalization.",
    instructor: "Module 103 Faculty",
    durationLabel: "46:10",
    durationSeconds: 2770,
    youtubeId: "8KnfSh6JY2U",
    highYieldSummary: [
      "Catabolism is convergent, oxidative, and ATP-generating (producing NADH/FADH2); anabolism is divergent, reductive, and ATP-consuming (using NADPH).",
      "Endergonic reactions (+ΔG) proceed in vivo by coupling to highly exergonic ATP hydrolysis (ΔG°' ≈ -7.3 kcal/mol) via shared intermediates.",
      "High-energy compounds exceeding ATP in phosphoryl transfer potential include phosphoenolpyruvate (PEP), 1,3-bisphosphoglycerate, and creatine phosphate.",
    ],
    chapters: [
      {
        id: "bioc-l1-c1",
        title: "Catabolic vs. Anabolic & Amphibolic Pathways",
        startSeconds: 0,
        timestampLabel: "00:00",
        note: "Convergent oxidation vs. divergent biosynthesis",
      },
      {
        id: "bioc-l1-c2",
        title: "Bioenergetics: ΔG, Exergonic Coupling & Enzymes",
        startSeconds: 470,
        timestampLabel: "07:50",
        note: "Why enzymes change kinetics, never ΔG",
      },
      {
        id: "bioc-l1-c3",
        title: "ATP Structure & High-Energy Phosphoryl Hierarchy",
        startSeconds: 1020,
        timestampLabel: "17:00",
        note: "PEP, 1,3-BPG, Creatine-P > ATP > G6P",
      },
      {
        id: "bioc-l1-c4",
        title: "Redox Coenzymes: NADH vs. NADPH Exam Trap",
        startSeconds: 1580,
        timestampLabel: "26:20",
        note: "ETC ATP yield vs. reductive biosynthesis",
      },
      {
        id: "bioc-l1-c5",
        title: "Subcellular Compartmentalization Map",
        startSeconds: 2040,
        timestampLabel: "34:00",
        note: "Cytosol vs. Mitochondria vs. Dual pathways",
      },
      {
        id: "bioc-l1-c6",
        title: "Allosteric, Covalent & Transcriptional Control",
        startSeconds: 2410,
        timestampLabel: "40:10",
        note: "Seconds vs. minutes vs. hours regulation",
      },
    ],
    notesPdf: {
      title: "Biochemistry L1 — Introduction to Metabolism Notes",
      pages: 16,
      fileSize: "2.3 MB",
      lightUrl: "/pdfs/m103-bioc-l1-notes-light.pdf",
      darkUrl: "/pdfs/m103-bioc-l1-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Biochemistry L1 — Verified MCQ Bank",
      pages: 21,
      fileSize: "2.0 MB",
      lightUrl: "/pdfs/m103-bioc-l1-mcq-light.pdf",
      darkUrl: "/pdfs/m103-bioc-l1-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "55 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "bioc-l1-q1",
        tier: "TRAP",
        stem: "How does a biological enzyme accelerate an energetically favorable (exergonic) metabolic reaction?",
        options: [
          "By making the overall ΔG°' more negative to shift equilibrium toward product",
          "By lowering the activation energy (ΔG‡) barrier without altering the overall ΔG or equilibrium constant",
          "By donating an irreversible high-energy phosphate bond to every substrate",
          "By converting an endergonic reaction (+ΔG) into a spontaneous one without energy coupling",
        ],
        correctIndex: 1,
        explanation:
          "Classic bioenergetics trap: enzymes are catalysts that stabilize the transition state and lower activation energy (ΔG‡), speeding up the rate at which equilibrium is reached — they NEVER alter ΔG or the final equilibrium position.",
      },
      {
        id: "bioc-l1-q2",
        tier: "HIGH-YIELD",
        stem: "Which phosphorylated intermediate possesses a HIGHER standard free energy of hydrolysis than ATP and can therefore drive substrate-level phosphorylation of ADP to ATP?",
        options: [
          "Glucose-6-phosphate (-3.3 kcal/mol)",
          "Glycerol-3-phosphate (-2.2 kcal/mol)",
          "Phosphoenolpyruvate / PEP (-14.8 kcal/mol)",
          "AMP (-3.4 kcal/mol)",
        ],
        correctIndex: 2,
        explanation:
          "PEP (-14.8 kcal/mol), 1,3-bisphosphoglycerate (-11.8 kcal/mol), and creatine phosphate (-10.3 kcal/mol) all sit ABOVE ATP (-7.3 kcal/mol) on the phosphoryl transfer ladder, enabling direct ATP synthesis from ADP.",
      },
      {
        id: "bioc-l1-q3",
        tier: "WRITTEN KEY",
        stem: "Which statement accurately contrasts the primary physiological roles of NADH and NADPH inside mammalian cells?",
        options: [
          "NADH drives reductive fatty acid synthesis; NADPH feeds Complex I of the electron transport chain",
          "NADH carries electrons from catabolism to mitochondrial oxidative phosphorylation; NADPH supplies reducing equivalents for anabolic biosynthesis and antioxidant defense",
          "Both coenzymes are freely interchangeable at every dehydrogenase active site",
          "NADPH is synthesized exclusively inside the mitochondrial matrix",
        ],
        correctIndex: 1,
        explanation:
          "Cells keep NAD+/NADH high (oxidizing) to drive catabolism and ATP synthesis, while keeping NADPH/NADP+ high (reducing) in the cytosol to power fatty acid/cholesterol synthesis and glutathione reduction.",
      },
      {
        id: "bioc-l1-q4",
        tier: "HIGH LEVEL",
        stem: "Which trio of metabolic pathways spans BOTH the mitochondrial matrix and the cytosol (dual-compartment pathways), requiring dedicated inner-membrane shuttles?",
        options: [
          "Glycolysis, HMP shunt, and fatty acid synthesis",
          "TCA cycle, beta-oxidation, and ketogenesis",
          "Urea cycle, heme synthesis, and gluconeogenesis",
          "Glycogenesis, glycogenolysis, and pentose phosphate pathway",
        ],
        correctIndex: 2,
        explanation:
          "Remember the classic 'HUG' mnemonic for dual-compartment pathways occurring in both mitochondria and cytosol: Heme synthesis, Urea cycle, and Gluconeogenesis.",
        clinicalPearl:
          "Written exam gold: Always list 'HUG' when asked for pathways straddling mitochondria and cytosol.",
      },
      {
        id: "bioc-l1-q5",
        tier: "CORE",
        stem: "Why is the citric acid (TCA) cycle classified as an AMPHIBOLIC pathway?",
        options: [
          "It functions only during anaerobic exercise in skeletal muscle",
          "It participates simultaneously in oxidative catabolism (energy release) and supplies carbon skeletons for anabolic biosynthesis",
          "It operates identically in both prokaryotes and mature erythrocytes",
          "It requires zero regulatory enzymes",
        ],
        correctIndex: 1,
        explanation:
          "Amphibolic means dual-purpose: the TCA cycle oxidizes acetyl-CoA for ATP generation (catabolic) while providing intermediates like citrate, alpha-ketoglutarate, succinyl-CoA, and oxaloacetate for biosynthesis (anabolic).",
      },
      {
        id: "bioc-l1-q6",
        tier: "HIGH-YIELD",
        stem: "Which mechanism of metabolic enzyme regulation operates on the FASTEST timescale (milliseconds to seconds) to match instantaneous cellular energy demand?",
        options: [
          "Allosteric effector binding (e.g., AMP/ATP/citrate)",
          "Hormone-induced gene transcription and de novo protein synthesis",
          "Ubiquitin–proteasome enzyme degradation",
          "Epigenetic DNA methylation",
        ],
        correctIndex: 0,
        explanation:
          "Allosteric regulation responds instantaneously (seconds), covalent modification (phosphorylation) responds in minutes, and transcriptional enzyme induction/repression takes hours to days.",
      },
    ],
  },
  {
    id: "m103-bioc-l2",
    moduleId: "module-103",
    subjectId: "biochemistry",
    lectureNumber: 2,
    title: "Glycolysis Regulation, Rate-Limiting Enzymes & Enzymopathies",
    subtitle:
      "Hexokinase vs. glucokinase kinetics, PFK-1 allosteric control via F-2,6-BP, Rapoport–Luebering shunt, and pyruvate kinase deficiency.",
    instructor: "Module 103 Faculty",
    durationLabel: "44:30",
    durationSeconds: 2670,
    youtubeId: "8KnfSh6JY2U",
    highYieldSummary: [
      "PFK-1 is the committed, rate-limiting enzyme of glycolysis; fructose-2,6-bisphosphate is its most potent allosteric activator.",
      "Glucokinase (liver & pancreatic beta cells) has high Km, high Vmax, and is NOT inhibited by glucose-6-phosphate.",
      "Pyruvate kinase deficiency impairs RBC ATP production, causing rigid echinocytes and extravascular hemolytic anemia.",
    ],
    chapters: [
      {
        id: "bioc-l2-c1",
        title: "Hexokinase vs. Glucokinase (Km / Vmax)",
        startSeconds: 0,
        timestampLabel: "00:00",
      },
      {
        id: "bioc-l2-c2",
        title: "PFK-1 & PFK-2 / FBPase-2 Hormonal Switch",
        startSeconds: 880,
        timestampLabel: "14:40",
      },
      {
        id: "bioc-l2-c3",
        title: "Arsenate Bypass, 2,3-BPG Shunt & PK Deficiency",
        startSeconds: 1790,
        timestampLabel: "29:50",
      },
    ],
    notesPdf: {
      title: "Biochemistry L2 — Glycolysis Study Notes",
      pages: 14,
      fileSize: "2.1 MB",
      lightUrl: "/pdfs/m103-bioc-l2-notes-light.pdf",
      darkUrl: "/pdfs/m103-bioc-l2-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Biochemistry L2 — Verified MCQ Bank",
      pages: 17,
      fileSize: "1.7 MB",
      lightUrl: "/pdfs/m103-bioc-l2-mcq-light.pdf",
      darkUrl: "/pdfs/m103-bioc-l2-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "50 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "bioc-l2-q1",
        tier: "HIGH-YIELD",
        stem: "In the well-fed state, insulin activates hepatic glycolysis primarily by raising levels of which potent allosteric activator of PFK-1?",
        options: [
          "Citrate",
          "Acetyl-CoA",
          "Fructose-2,6-bisphosphate",
          "Phosphoenolpyruvate",
        ],
        correctIndex: 2,
        explanation:
          "Insulin activates PFK-2 via dephosphorylation, elevating fructose-2,6-bisphosphate — the most potent activator of PFK-1.",
      },
      {
        id: "bioc-l2-q2",
        tier: "TRAP",
        stem: "Which kinetic feature distinguishes hepatic glucokinase from muscle hexokinase I?",
        options: [
          "Lower Km and strong G6P feedback inhibition",
          "Higher Km, higher Vmax, and no direct feedback inhibition by G6P",
          "Exclusive mitochondrial localization",
          "Direct activation by glucagon",
        ],
        correctIndex: 1,
        explanation:
          "Glucokinase has high Km and high Vmax to clear postprandial glucose loads without being feedback-inhibited by G6P.",
      },
    ],
  },

  // ==================== HISTOLOGY ====================
  {
    id: "m103-hist-l1",
    moduleId: "module-103",
    subjectId: "histology",
    lectureNumber: 1,
    title: "Histology of the Cartilage",
    subtitle:
      "Hyaline, elastic & fibrocartilage architecture, Type II vs. Type I collagen, perichondrium exceptions, isogenous groups, and growth modes.",
    instructor: "Module 103 Faculty",
    durationLabel: "34:50",
    durationSeconds: 2090,
    youtubeId: "kR5C7D9N6lU",
    highYieldSummary: [
      "Cartilage is completely AVASCULAR, aneural, and alymphatic — nourished strictly by diffusion from perichondrium vessels or synovial fluid.",
      "Two classic NO-PERICHONDRIUM exceptions: Fibrocartilage and Articular (hyaline) cartilage covering synovial joints.",
      "Hyaline & elastic cartilage contain predominantly Type II collagen; Fibrocartilage uniquely contains dense bundles of Type I collagen alongside Type II.",
    ],
    chapters: [
      {
        id: "hist-l1-c1",
        title: "General Properties, Avascular Nutrition & Perichondrium",
        startSeconds: 0,
        timestampLabel: "00:00",
        note: "Outer fibrous vs. inner chondrogenic layer",
      },
      {
        id: "hist-l1-c2",
        title: "Chondroblasts, Chondrocytes & Isogenous Cell Nests",
        startSeconds: 425,
        timestampLabel: "07:05",
        note: "Lacunae, territorial vs. interterritorial matrix",
      },
      {
        id: "hist-l1-c3",
        title: "Hyaline Cartilage: Sites, Type II Collagen & Aggrecan",
        startSeconds: 910,
        timestampLabel: "15:10",
        note: "Glassy basophilic matrix & articular exception",
      },
      {
        id: "hist-l1-c4",
        title: "Elastic Cartilage: Verhoeff/Orcein Stain & Sites",
        startSeconds: 1340,
        timestampLabel: "22:20",
        note: "Pinna, epiglottis, Eustachian tube, corniculate",
      },
      {
        id: "hist-l1-c5",
        title: "Fibrocartilage: Type I Collagen Rows & No Perichondrium",
        startSeconds: 1650,
        timestampLabel: "27:30",
        note: "Intervertebral discs, pubic symphysis, menisci",
      },
      {
        id: "hist-l1-c6",
        title: "Appositional vs. Interstitial Growth & Slide Traps",
        startSeconds: 1860,
        timestampLabel: "31:00",
        note: "Why cartilage heals poorly with fibrous scars",
      },
    ],
    notesPdf: {
      title: "Histology L1 — Histology of the Cartilage Notes",
      pages: 12,
      fileSize: "3.4 MB",
      lightUrl: "/pdfs/m103-hist-l1-notes-light.pdf",
      darkUrl: "/pdfs/m103-hist-l1-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Histology L1 — Verified MCQ Bank",
      pages: 16,
      fileSize: "1.9 MB",
      lightUrl: "/pdfs/m103-hist-l1-mcq-light.pdf",
      darkUrl: "/pdfs/m103-hist-l1-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "50 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "hist-l1-q1",
        tier: "TRAP",
        stem: "Which two cartilaginous structures characteristically LACK a surrounding perichondrium?",
        options: [
          "Tracheal C-rings and nasal septum cartilage",
          "Auricle (pinna) of the ear and epiglottis",
          "Fibrocartilage and articular hyaline cartilage of synovial joints",
          "Costal cartilage and thyroid cartilage of the larynx",
        ],
        correctIndex: 2,
        explanation:
          "Classic histology exam trap: while most hyaline and all elastic cartilage possess a perichondrium, BOTH fibrocartilage (e.g., intervertebral discs, pubic symphysis) and articular hyaline cartilage completely lack a perichondrium.",
        clinicalPearl:
          "Articular cartilage is nourished by diffusion from synovial fluid rather than a perichondrium.",
      },
      {
        id: "hist-l1-q2",
        tier: "HIGH-YIELD",
        stem: "On an H&E slide of an intervertebral disc annulus fibrosus, chondrocytes lie singly or in parallel rows between thick acidophilic collagen bundles with no perichondrium. Which collagen type uniquely predominates in this tissue?",
        options: [
          "Type I collagen (alongside minor Type II)",
          "Pure Type III reticular collagen",
          "Type IV basement membrane collagen",
          "Type VII anchoring fibrils",
        ],
        correctIndex: 0,
        explanation:
          "Fibrocartilage resists extreme tensile and compressive shear by combining dense Type I collagen bundles (giving it an eosinophilic/pink H&E appearance) with chondrocyte lacunae and minor Type II collagen.",
      },
      {
        id: "hist-l1-q3",
        tier: "WRITTEN KEY",
        stem: "Why does the territorial (capsular) matrix immediately surrounding lacunae stain MORE intensely basophilic than the interterritorial matrix in hyaline cartilage?",
        options: [
          "Higher concentration of sulfated glycosaminoglycans (proteoglycans) and lower collagen density",
          "Dense accumulation of acidophilic Type I collagen fibers",
          "Presence of abundant fenestrated blood capillaries",
          "Deposition of dark melanin granules by chondrocytes",
        ],
        correctIndex: 0,
        explanation:
          "The newly secreted territorial matrix directly around isogenous groups is rich in negatively charged sulfated GAGs (chondroitin sulfate, keratan sulfate on aggrecan) and poorer in collagen — binding hematoxylin strongly (deep basophilia).",
      },
      {
        id: "hist-l1-q4",
        tier: "HIGH LEVEL",
        stem: "Isogenous groups (cell nests of 2–8 chondrocytes sharing a common territory) visible inside deep hyaline cartilage are direct histological evidence of which mode of growth?",
        options: [
          "Appositional growth from the inner chondrogenic layer of perichondrium",
          "Interstitial growth via mitosis of pre-existing chondrocytes within lacunae",
          "Intramembranous ossification by osteoprogenitor cells",
          "Endochondral resorption by osteoclasts",
        ],
        correctIndex: 1,
        explanation:
          "Interstitial growth occurs from within as chondrocytes divide mitotically inside lacunae and secrete new matrix separating daughter cells into clusters called isogenous groups. Appositional growth adds new cartilage externally from the perichondrium.",
      },
      {
        id: "hist-l1-q5",
        tier: "CORE",
        stem: "Which histological stain selectively highlights the dense branching elastic fiber network of elastic cartilage (epiglottis, external ear) dark brown-black or purple?",
        options: [
          "Verhoeff or Orcein stain",
          "Prussian blue iron stain",
          "Oil Red O lipid stain",
          "Nissl cresyl violet stain",
        ],
        correctIndex: 0,
        explanation:
          "Elastic fibers are poorly visualized on routine H&E; special elastic stains such as Orcein (brown-red) or Verhoeff–van Gieson (black) reveal the dense elastic meshwork characteristic of elastic cartilage.",
      },
      {
        id: "hist-l1-q6",
        tier: "HIGH-YIELD",
        stem: "Which anatomical site contains ELASTIC cartilage rather than hyaline or fibrocartilage?",
        options: [
          "Articular surface of the knee joint",
          "Pubic symphysis",
          "Epiglottis and auricle of the external ear",
          "Tracheal rings",
        ],
        correctIndex: 2,
        explanation:
          "Elastic cartilage sites: auricle (pinna), external auditory canal, Eustachian tube, epiglottis, and cuneiform/corniculate laryngeal cartilages. Notably, elastic cartilage rarely calcifies with age.",
      },
    ],
  },
  {
    id: "m103-hist-l2",
    moduleId: "module-103",
    subjectId: "histology",
    lectureNumber: 2,
    title: "Bone Tissue: Osteons, Cells & Endochondral Ossification",
    subtitle:
      "Osteoblasts vs. osteoclasts (Howship's lacunae), Haversian & Volkmann's canals, woven vs. lamellar bone, and epiphyseal plate zones.",
    instructor: "Module 103 Faculty",
    durationLabel: "36:20",
    durationSeconds: 2180,
    youtubeId: "kR5C7D9N6lU",
    highYieldSummary: [
      "Osteoclasts are multinucleated monocyte-lineage cells sitting in Howship's lacunae with a ruffled border secreting H+ and cathepsin K.",
      "Haversian canals run longitudinally within osteons; Volkmann's canals run transversely connecting Haversian systems without concentric lamellae.",
      "Epiphyseal plate zones in order: Resting → Proliferation → Hypertrophy → Calcification → Ossification.",
    ],
    chapters: [
      {
        id: "hist-l2-c1",
        title: "Bone Cells & Osteoid Matrix Composition",
        startSeconds: 0,
        timestampLabel: "00:00",
      },
      {
        id: "hist-l2-c2",
        title: "Compact Bone Osteons, Haversian & Volkmann Canals",
        startSeconds: 760,
        timestampLabel: "12:40",
      },
      {
        id: "hist-l2-c3",
        title: "Intramembranous vs. Endochondral Ossification Zones",
        startSeconds: 1480,
        timestampLabel: "24:40",
      },
    ],
    notesPdf: {
      title: "Histology L2 — Bone Tissue Study Notes",
      pages: 13,
      fileSize: "2.9 MB",
      lightUrl: "/pdfs/m103-hist-l2-notes-light.pdf",
      darkUrl: "/pdfs/m103-hist-l2-notes-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
    },
    mcqPdf: {
      title: "Histology L2 — Verified MCQ Bank",
      pages: 15,
      fileSize: "1.7 MB",
      lightUrl: "/pdfs/m103-hist-l2-mcq-light.pdf",
      darkUrl: "/pdfs/m103-hist-l2-mcq-dark.pdf",
      updatedAt: "Module 103 · Ed. 2026",
      itemCountLabel: "45 Verified MCQs",
    },
    quickQuiz: [
      {
        id: "hist-l2-q1",
        tier: "HIGH-YIELD",
        stem: "Which bone cell originates from fused blood monocytes (hematopoietic stem cells) rather than osteoprogenitor mesenchymal cells?",
        options: ["Osteoblast", "Osteocyte", "Osteoclast", "Bone-lining cell"],
        correctIndex: 2,
        explanation:
          "Osteoclasts derive from the monocyte–macrophage hematopoietic lineage (RANK/RANKL signaling), whereas osteoprogenitor cells, osteoblasts, and osteocytes are mesenchymal.",
      },
      {
        id: "hist-l2-q2",
        tier: "CORE",
        stem: "Volkmann's perforating canals are distinguished microscopically from Haversian canals because Volkmann's canals:",
        options: [
          "Are NOT surrounded by concentric bone lamellae and run transversely/obliquely",
          "Contain only adipose tissue and no capillaries",
          "Occur exclusively in hyaline cartilage",
          "Are lined by ciliated columnar epithelium",
        ],
        correctIndex: 0,
        explanation:
          "Volkmann's canals pierce bone obliquely/transversely to link periosteum, endosteum, and adjacent Haversian canals, and lack concentric lamellae.",
      },
    ],
  },
];

// ==================== HELPER SELECTORS ====================

export function isValidSubjectId(value: string): value is SubjectId {
  return value in SUBJECTS;
}

export function getSubjectById(id: SubjectId): SubjectMeta {
  return SUBJECTS[id];
}

export function getLecturesBySubject(
  subjectId: SubjectId,
  moduleId?: ModuleId
): Lecture[] {
  return LECTURES.filter(
    (lec) =>
      lec.subjectId === subjectId &&
      (moduleId ? lec.moduleId === moduleId : true)
  ).sort((a, b) => a.lectureNumber - b.lectureNumber);
}

export function getLectureById(id: string): Lecture | undefined {
  return LECTURES.find((lec) => lec.id === id);
}

export function getModuleById(id: ModuleId): ModuleMeta | undefined {
  return MODULES.find((mod) => mod.id === id);
}

export function getFeaturedModule103Lectures(): Lecture[] {
  return SUBJECT_LIST.map((subject) =>
    LECTURES.find(
      (l) =>
        l.moduleId === "module-103" &&
        l.subjectId === subject.id &&
        l.lectureNumber === 1
    )
  ).filter((lec): lec is Lecture => Boolean(lec));
}

export function searchCurriculum(query: string): {
  subjects: SubjectMeta[];
  lectures: Lecture[];
} {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      subjects: SUBJECT_LIST,
      lectures: LECTURES.filter((l) => l.lectureNumber === 1),
    };
  }

  const subjects = SUBJECT_LIST.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.subtitle.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q)
  );

  const lectures = LECTURES.filter(
    (l) =>
      l.title.toLowerCase().includes(q) ||
      l.subtitle.toLowerCase().includes(q) ||
      l.subjectId.toLowerCase().includes(q) ||
      l.chapters.some((c) => c.title.toLowerCase().includes(q)) ||
      l.highYieldSummary.some((h) => h.toLowerCase().includes(q))
  );

  return { subjects, lectures };
}
