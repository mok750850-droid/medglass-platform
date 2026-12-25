"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  ArrowRight,
  ChevronRight,
  Rotate3d,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import {
  LECTURES as STATIC_LECTURES,
  SUBJECT_LIST as STATIC_SUBJECT_LIST,
} from "@/data/curriculum";
import type { Lecture, SubjectId, SubjectMeta } from "@/types/curriculum";

const BRAIN_MODEL_URL = "/models/brain.glb";
const STUDIO_HDRI_URL = "/hdri/studio.hdr";

// Exclude extra-cortical vessels, dural sinuses, cranial nerve strands & spinal cords
// from brain.glb so only pure cerebral gyri/sulci, cerebellum, and brainstem are sculpted.
const NON_CORTICAL_REGEX =
  /artery|sinus|tentorium|falx|choroid|vertebral|carotid|vein|spinal|branch|nerve|tract|fasciculus|radiation|lemniscus|peduncle/i;

interface HotspotSpec {
  id: SubjectId;
  label: string;
  regionLabel: string;
  accentHex: string;
  lightAccentHex: string;
  accentRgb: string;
  lightAccentRgb: string;
  /** Outward cortical direction vector in brainGroup space */
  direction: [number, number, number];
}

const HOTSPOT_SPECS: HotspotSpec[] = [
  {
    id: "physiology",
    label: "Physiology",
    regionLabel: "Frontal Cortex",
    accentHex: "#A78BFA",
    lightAccentHex: "#7C3AED",
    accentRgb: "167, 139, 250",
    lightAccentRgb: "124, 58, 237",
    direction: [-0.36, 0.62, 0.69],
  },
  {
    id: "anatomy",
    label: "Anatomy",
    regionLabel: "Temporal Lobe",
    accentHex: "#FF4D6D",
    lightAccentHex: "#E11D48",
    accentRgb: "255, 77, 109",
    lightAccentRgb: "225, 29, 72",
    direction: [-0.79, -0.18, 0.59],
  },
  {
    id: "biochemistry",
    label: "Biochemistry",
    regionLabel: "Parietal Ridge",
    accentHex: "#10B981",
    lightAccentHex: "#059669",
    accentRgb: "16, 185, 129",
    lightAccentRgb: "5, 150, 105",
    direction: [0.77, 0.22, 0.6],
  },
  {
    id: "histology",
    label: "Histology",
    regionLabel: "Occipital Pole",
    accentHex: "#38BDF8",
    lightAccentHex: "#0284C7",
    accentRgb: "56, 189, 248",
    lightAccentRgb: "2, 132, 199",
    direction: [0.34, 0.46, -0.82],
  },
];

const HOTSPOT_BY_ID: Record<SubjectId, HotspotSpec> = {
  physiology: HOTSPOT_SPECS[0],
  anatomy: HOTSPOT_SPECS[1],
  biochemistry: HOTSPOT_SPECS[2],
  histology: HOTSPOT_SPECS[3],
};

interface FlashFact {
  id: string;
  subjectId: SubjectId;
  subjectName: string;
  title: string;
  fact: string;
}

/**
 * 12 Authentic Module 103 High-Yield Pearls (3 per subject),
 * interleaved round-robin across Physiology, Anatomy, Biochemistry, and Histology
 * so every tap on the 3D brain surfaces a fresh discipline pearl.
 */
const MODULE_103_FLASH_FACTS: FlashFact[] = [
  {
    id: "ff-phys-1",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "5% Dextrose Trap",
    fact: "D5W is iso-osmotic in the IV bag (~278 mOsm/L), but functionally hypotonic after glucose uptake & metabolism — leaving free water that swells cells.",
  },
  {
    id: "ff-anat-1",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Femoral Nerve Exception",
    fact: "The femoral nerve lies strictly outside the femoral sheath (lateral to the femoral artery) — only the artery, vein, and femoral canal sit inside.",
  },
  {
    id: "ff-bioc-1",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "ATP ΔG Coupling",
    fact: "Endergonic reactions (+ΔG) proceed in vivo by coupling to exergonic ATP hydrolysis (ΔG°′ ≈ −7.3 kcal/mol) via shared high-energy intermediates.",
  },
  {
    id: "ff-hist-1",
    subjectId: "histology",
    subjectName: "Histology",
    title: "Hyaline Cartilage Matrix",
    fact: "Built on Type II collagen & aggrecan, cartilage is completely avascular and aneural — nourished strictly by diffusion from perichondrium or synovial fluid.",
  },
  {
    id: "ff-phys-2",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "Na⁺/K⁺-ATPase Stoichiometry",
    fact: "Electrogenic primary active pump exporting 3 Na⁺ out and importing 2 K⁺ in per ATP hydrolyzed — vital for cell volume and resting membrane potential.",
  },
  {
    id: "ff-anat-2",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Saphenous Opening",
    fact: "Lies ~4 cm inferolateral to the pubic tubercle, covered by cribriform fascia and transmitting the great saphenous vein to join the femoral vein.",
  },
  {
    id: "ff-bioc-2",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "PFK-1 Rate-Limiting Step",
    fact: "PFK-1 is the committed enzyme of glycolysis; fructose-2,6-bisphosphate is its most potent allosteric activator, overriding inhibitory ATP levels.",
  },
  {
    id: "ff-hist-2",
    subjectId: "histology",
    subjectName: "Histology",
    title: "No-Perichondrium Rule",
    fact: "Two classic exam exceptions lack perichondrium entirely: fibrocartilage (dense Type I collagen bundles) and articular hyaline cartilage of synovial joints.",
  },
  {
    id: "ff-phys-3",
    subjectId: "physiology",
    subjectName: "Physiology",
    title: "Hydrated Na⁺ vs. K⁺ Trap",
    fact: "Unhydrated Na⁺ is smaller than K⁺, yet its higher charge density attracts a thicker hydration shell — giving hydrated Na⁺ a larger effective diameter.",
  },
  {
    id: "ff-anat-3",
    subjectId: "anatomy",
    subjectName: "Anatomy",
    title: "Iliotibial (IT) Tract",
    fact: "Lateral thickening of fascia lata receiving tensor fasciae latae and the superficial ¾ of gluteus maximus, inserting onto Gerdy's tubercle of the tibia.",
  },
  {
    id: "ff-bioc-3",
    subjectId: "biochemistry",
    subjectName: "Biochemistry",
    title: "NADH vs. NADPH Roles",
    fact: "Catabolism is oxidative and yields NADH/FADH₂ for ETC ATP synthesis; anabolism is reductive and consumes NADPH for biosynthesis & glutathione defense.",
  },
  {
    id: "ff-hist-3",
    subjectId: "histology",
    subjectName: "Histology",
    title: "Osteoclasts & Volkmann Canals",
    fact: "Multinucleated monocyte-lineage osteoclasts resorb bone in Howship's lacunae; Volkmann's canals pierce transversely without concentric lamellae.",
  },
];

interface BrainShaderUniforms {
  uTime: { value: number };
  uIsDark: { value: number };
  uColorBottom: { value: THREE.Color };
  uColorMid: { value: THREE.Color };
  uColorTop: { value: THREE.Color };
  uSulcusColor: { value: THREE.Color };
  uPulseColorA: { value: THREE.Color };
  uPulseColorB: { value: THREE.Color };
  uRimColorA: { value: THREE.Color };
  uRimColorB: { value: THREE.Color };
  uTintColor: { value: THREE.Color };
  uTintStrength: { value: number };
  uClickOrigin: { value: THREE.Vector3 };
  uPulseProgress: { value: number };
  uPulseAccent: { value: THREE.Color };
}

interface LightBrainShaderUniforms {
  uTime: { value: number };
  uTintColor: { value: THREE.Color };
  uTintStrength: { value: number };
  uClickOrigin: { value: THREE.Vector3 };
  uPulseProgress: { value: number };
  uPulseAccent: { value: THREE.Color };
}

/**
 * Generates a lightweight 64x64 procedural radial glow texture for the 4 hotspot halo sprites.
 * Zero network fetches, zero post-processing overhead.
 */
function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    grad.addColorStop(0.28, "rgba(255, 255, 255, 0.65)");
    grad.addColorStop(0.62, "rgba(255, 255, 255, 0.16)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dark Mode Brain Material — Preserves original smoked sapphire-glass (#142442 -> #1E2E54)
 * with soft #60A5FA / #A78BFA rim glow and slow neural shimmer, plus GPU-light
 * subject rim tinting and click-triggered Action Potential surface wave.
 */
function createDarkModeBrainMaterial(): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: BrainShaderUniforms;
} {
  const uniforms: BrainShaderUniforms = {
    uTime: { value: 0 },
    uIsDark: { value: 1 },
    uColorBottom: { value: new THREE.Color("#142442") },
    uColorMid: { value: new THREE.Color("#19294B") },
    uColorTop: { value: new THREE.Color("#1E2E54") },
    uSulcusColor: { value: new THREE.Color("#0E1A33") },
    uPulseColorA: { value: new THREE.Color("#93C5FD") },
    uPulseColorB: { value: new THREE.Color("#C4B5FD") },
    uRimColorA: { value: new THREE.Color("#60A5FA") },
    uRimColorB: { value: new THREE.Color("#A78BFA") },
    uTintColor: { value: new THREE.Color("#60A5FA") },
    uTintStrength: { value: 0 },
    uClickOrigin: { value: new THREE.Vector3(0, 0, 1.48) },
    uPulseProgress: { value: 2.0 },
    uPulseAccent: { value: new THREE.Color("#60A5FA") },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    roughness: 0.12,
    metalness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.72,
    iridescenceIOR: 1.4,
    iridescenceThicknessRange: [180, 440],
    sheen: 0.75,
    sheenRoughness: 0.26,
    sheenColor: new THREE.Color("#60A5FA"),
    envMapIntensity: 1.75,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uIsDark = uniforms.uIsDark;
    shader.uniforms.uColorBottom = uniforms.uColorBottom;
    shader.uniforms.uColorMid = uniforms.uColorMid;
    shader.uniforms.uColorTop = uniforms.uColorTop;
    shader.uniforms.uSulcusColor = uniforms.uSulcusColor;
    shader.uniforms.uPulseColorA = uniforms.uPulseColorA;
    shader.uniforms.uPulseColorB = uniforms.uPulseColorB;
    shader.uniforms.uRimColorA = uniforms.uRimColorA;
    shader.uniforms.uRimColorB = uniforms.uRimColorB;
    shader.uniforms.uTintColor = uniforms.uTintColor;
    shader.uniforms.uTintStrength = uniforms.uTintStrength;
    shader.uniforms.uClickOrigin = uniforms.uClickOrigin;
    shader.uniforms.uPulseProgress = uniforms.uPulseProgress;
    shader.uniforms.uPulseAccent = uniforms.uPulseAccent;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vBrainLocalPos;
        varying vec3 vBrainWorldNormal;
        varying vec3 vBrainViewDir;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vBrainLocalPos = position;
        vec4 brainWp = modelMatrix * vec4(transformed, 1.0);
        vBrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vBrainViewDir = normalize(cameraPosition - brainWp.xyz);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform float uIsDark;
        uniform vec3 uColorBottom;
        uniform vec3 uColorMid;
        uniform vec3 uColorTop;
        uniform vec3 uSulcusColor;
        uniform vec3 uPulseColorA;
        uniform vec3 uPulseColorB;
        uniform vec3 uRimColorA;
        uniform vec3 uRimColorB;
        uniform vec3 uTintColor;
        uniform float uTintStrength;
        uniform vec3 uClickOrigin;
        uniform float uPulseProgress;
        uniform vec3 uPulseAccent;
        varying vec3 vBrainLocalPos;
        varying vec3 vBrainWorldNormal;
        varying vec3 vBrainViewDir;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float gradMix = clamp((vBrainLocalPos.y * 0.65 + vBrainLocalPos.x * 0.34 + vBrainLocalPos.z * 0.20 + 1.25) / 2.5, 0.0, 1.0);
        vec3 baseGrad = mix(uColorBottom, uColorMid, smoothstep(0.0, 0.55, gradMix));
        baseGrad = mix(baseGrad, uColorTop, smoothstep(0.45, 1.0, gradMix));

        float radialNorm = clamp(length(vBrainLocalPos) / 1.42, 0.0, 1.0);
        float sulcusDepth = (1.0 - smoothstep(0.56, 0.96, radialNorm)) * mix(0.28, 0.25, uIsDark);
        baseGrad = mix(baseGrad, uSulcusColor, sulcusDepth);

        diffuseColor.rgb *= baseGrad;`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float sweepA = dot(vBrainLocalPos, vec3(0.52, 0.36, 0.77)) * 2.1 - uTime * 0.68;
        float pulseA = pow(0.5 + 0.5 * sin(sweepA), 12.0);

        float sweepB = dot(vBrainLocalPos, vec3(-0.64, 0.56, 0.50)) * 2.4 - uTime * 0.52 + 2.4;
        float pulseB = pow(0.5 + 0.5 * sin(sweepB), 16.0);

        vec3 eNrm = normalize(vBrainWorldNormal);
        vec3 eView = normalize(vBrainViewDir);
        float eFresnel = pow(1.0 - max(dot(eNrm, eView), 0.0), 2.85);
        float rimBlend = clamp((vBrainLocalPos.y + 1.1) / 2.2, 0.0, 1.0);
        vec3 rimTone = mix(uRimColorB, uRimColorA, rimBlend);
        rimTone = mix(rimTone, uTintColor, uTintStrength * 0.82);

        float pulseGain = mix(0.24, 0.34, uIsDark);
        vec3 activePulseA = mix(uPulseColorA, uTintColor, uTintStrength * 0.55);
        vec3 neuralShimmer = (activePulseA * pulseA * 0.72 + uPulseColorB * pulseB * 0.52) * pulseGain;
        vec3 rimGlow = rimTone * eFresnel * (mix(0.30, 0.62, uIsDark) + uTintStrength * 0.24);

        vec3 actionPotential = vec3(0.0);
        if (uPulseProgress < 1.5) {
          float apDist = length(vBrainLocalPos - uClickOrigin);
          float apRadius = uPulseProgress * 2.55;
          float apRing = exp(-pow((apDist - apRadius) * 5.0, 2.0));
          float apTrail = smoothstep(apRadius, apRadius - 0.85, apDist) *
                          smoothstep(apRadius - 1.12, apRadius - 0.22, apDist) * 0.36;
          float apEnv = smoothstep(0.0, 0.06, uPulseProgress) *
                        (1.0 - smoothstep(0.68, 1.42, uPulseProgress));
          actionPotential = mix(uPulseAccent, vec3(1.0), 0.42) * (apRing + apTrail) * apEnv * 1.25;
        }

        totalEmissiveRadiance += neuralShimmer + rimGlow + actionPotential;`
      );
  };

  material.customProgramCacheKey = () => "medglass-pastel-crystal-brain-v3";

  return { material, uniforms };
}

/**
 * Dark Mode Studio PMREM Environment — 100% preserved.
 */
function createDarkModeStudioEnv(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  const tempGeoms: THREE.BufferGeometry[] = [];
  const tempMats: THREE.Material[] = [];

  const addPanel = (
    geo: THREE.BufferGeometry,
    color: THREE.Color,
    pos: [number, number, number],
    lookAtOrigin = true,
    backSide = false
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: backSide ? THREE.BackSide : THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (lookAtOrigin) {
      mesh.lookAt(0, 0, 0);
    }
    studioScene.add(mesh);
    tempGeoms.push(geo);
    tempMats.push(mat);
  };

  addPanel(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.Color(0x060b18),
    [0, 0, 0],
    false,
    true
  );
  addPanel(
    new THREE.PlaneGeometry(16, 10),
    new THREE.Color(5.2, 5.4, 5.8),
    [0, 11.4, 1.8]
  );
  addPanel(
    new THREE.PlaneGeometry(2.8, 13.5),
    new THREE.Color(6.8, 6.8, 7.1),
    [8.2, 3.6, 7.2]
  );
  addPanel(
    new THREE.PlaneGeometry(2.2, 10.5),
    new THREE.Color(5.2, 5.4, 5.8),
    [-8.0, 5.0, 5.4]
  );
  addPanel(
    new THREE.PlaneGeometry(8.0, 10.8),
    new THREE.Color(0x60a5fa).multiplyScalar(2.2),
    [-10.0, 0.8, 3.2]
  );
  addPanel(
    new THREE.PlaneGeometry(8.0, 10.4),
    new THREE.Color(0xa78bfa).multiplyScalar(2.0),
    [9.2, -0.8, -5.6]
  );
  addPanel(
    new THREE.PlaneGeometry(15, 13),
    new THREE.Color(0.42, 0.62, 1.02),
    [0, -11.2, 2.6]
  );

  const envRT = pmrem.fromScene(studioScene, 0.028);

  tempGeoms.forEach((g) => g.dispose());
  tempMats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envRT;
}

/**
 * Light Mode — Apple Frosted Pearl-Silver Glass Material with Custom GLSL Neural Filaments,
 * subtle interactive subject rim tinting, and crisp Action Potential surface pulse wave.
 */
function createLightModePearlCrystalMaterial(): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: LightBrainShaderUniforms;
} {
  const uniforms: LightBrainShaderUniforms = {
    uTime: { value: 0 },
    uTintColor: { value: new THREE.Color("#38BDF8") },
    uTintStrength: { value: 0 },
    uClickOrigin: { value: new THREE.Vector3(0, 0, 1.48) },
    uPulseProgress: { value: 2.0 },
    uPulseAccent: { value: new THREE.Color("#38BDF8") },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EAF1FB"),
    transmission: 0,
    transparent: false,
    metalness: 0.32,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.95,
    iridescenceIOR: 1.4,
    iridescenceThicknessRange: [180, 520],
    envMapIntensity: 1.75,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uTintColor = uniforms.uTintColor;
    shader.uniforms.uTintStrength = uniforms.uTintStrength;
    shader.uniforms.uClickOrigin = uniforms.uClickOrigin;
    shader.uniforms.uPulseProgress = uniforms.uPulseProgress;
    shader.uniforms.uPulseAccent = uniforms.uPulseAccent;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vLightLocalPos;
        varying vec3 vLightLocalNormal;
        varying vec3 vLightWorldNormal;
        varying vec3 vLightViewDir;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vLightLocalPos = position;
        vLightLocalNormal = normalize(objectNormal);
        vec4 lightWp = modelMatrix * vec4(transformed, 1.0);
        vLightWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vLightViewDir = normalize(cameraPosition - lightWp.xyz);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime;
        uniform vec3 uTintColor;
        uniform float uTintStrength;
        uniform vec3 uClickOrigin;
        uniform float uPulseProgress;
        uniform vec3 uPulseAccent;
        varying vec3 vLightLocalPos;
        varying vec3 vLightLocalNormal;
        varying vec3 vLightWorldNormal;
        varying vec3 vLightViewDir;

        float lBrainHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float lBrainNoise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(lBrainHash(i + vec3(0.0, 0.0, 0.0)), lBrainHash(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(lBrainHash(i + vec3(0.0, 1.0, 0.0)), lBrainHash(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(lBrainHash(i + vec3(0.0, 0.0, 1.0)), lBrainHash(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(lBrainHash(i + vec3(0.0, 1.0, 1.0)), lBrainHash(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }

        vec2 lBrainSinVein(vec3 p, float freq) {
          float w1 = lBrainNoise(p * 1.65) * 2.85;
          float w2 = lBrainNoise(p * 2.65 + vec3(3.7, -2.1, 4.9)) * 1.65;
          float sA = sin(p.x * freq + p.y * (freq * 0.85) + w1 + w2);
          float sB = sin(p.z * (freq * 0.92) - p.y * (freq * 0.78) + w1 * 1.15 - w2);
          float sC = sin((p.x - p.z) * (freq * 0.82) + p.y * (freq * 0.64) - w1 * 0.9 + w2 * 1.25 + 1.7);
          float core = max(
            max(pow(1.0 - abs(sA), 36.0), pow(1.0 - abs(sB), 38.0) * 0.90),
            pow(1.0 - abs(sC), 42.0) * 0.82
          );
          float halo = max(
            max(pow(1.0 - abs(sA), 12.0), pow(1.0 - abs(sB), 13.0) * 0.82),
            pow(1.0 - abs(sC), 14.0) * 0.72
          );
          return vec2(core, halo);
        }`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 radDir = normalize(vLightLocalPos + vec3(0.0001));
        float outwardAlign = max(dot(radDir, normalize(vLightLocalNormal)), 0.0);
        float valleyMask = 1.0 - smoothstep(0.26, 0.90, outwardAlign);
        float radialRecess = 1.0 - smoothstep(0.60, 0.96, length(vLightLocalPos) / 1.46);
        float sulcusMask = clamp(valleyMask * 0.76 + radialRecess * 0.52, 0.0, 1.0);

        vec3 steelSlate = vec3(0.51, 0.60, 0.74);
        vec3 pearlCrown = vec3(1.00, 1.00, 1.00);
        diffuseColor.rgb *= mix(pearlCrown, steelSlate, sulcusMask * 0.72);`
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        vec3 pRadDir = normalize(vLightLocalPos + vec3(0.0001));
        float pOutward = max(dot(pRadDir, normalize(vLightLocalNormal)), 0.0);
        float pValley = 1.0 - smoothstep(0.24, 0.90, pOutward);
        float pRecess = 1.0 - smoothstep(0.58, 0.96, length(vLightLocalPos) / 1.46);
        float pSulcus = clamp(pValley * 0.78 + pRecess * 0.56, 0.0, 1.0);

        vec2 cyanVein = lBrainSinVein(vLightLocalPos + vec3(0.35, -0.15, 0.25), 4.7);
        vec2 violetVein = lBrainSinVein(vLightLocalPos * 1.12 + vec3(2.8, 1.4, -1.9), 5.1);

        float pulseA = 0.68 + 0.32 * sin(dot(vLightLocalPos, vec3(2.2, 1.3, 2.5)) - uTime * 1.15);
        float pulseB = 0.68 + 0.32 * sin(dot(vLightLocalPos, vec3(-2.0, 1.6, 1.9)) - uTime * 0.92 + 2.3);

        float regionFocus = smoothstep(1.15, -0.25, vLightLocalPos.y) * 0.58 + 0.42;
        float foldFocus = (0.28 + 0.72 * pSulcus) * regionFocus;

        vec3 electricCyan = mix(vec3(0.000, 0.831, 1.000), uTintColor, uTintStrength * 0.45);
        vec3 orchidViolet = vec3(0.545, 0.361, 0.965);

        float cyanMask = clamp((cyanVein.x * 0.96 + cyanVein.y * 0.18) * foldFocus * pulseA, 0.0, 0.92);
        float violetMask = clamp((violetVein.x * 0.92 + violetVein.y * 0.16) * foldFocus * pulseB, 0.0, 0.88);

        gl_FragColor.rgb = mix(gl_FragColor.rgb, electricCyan, cyanMask * 0.82);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, orchidViolet, violetMask * 0.78);
        gl_FragColor.rgb += (electricCyan * cyanVein.x * pulseA + orchidViolet * violetVein.x * pulseB) * foldFocus * 0.38;

        vec3 pNrm = normalize(vLightWorldNormal);
        vec3 pView = normalize(vLightViewDir);
        float fresnelRim = pow(1.0 - abs(dot(pNrm, pView)), 2.6);

        float hueWave = fract(
          0.5 + 0.5 * sin(dot(vLightLocalPos, vec3(2.1, 2.7, 1.8)) + fresnelRim * 2.4)
        );
        vec3 rimCyan = vec3(0.220, 0.741, 0.973);
        vec3 rimViolet = vec3(0.655, 0.545, 0.980);
        vec3 rimRose = vec3(0.957, 0.447, 0.714);

        vec3 prismColor = mix(rimCyan, rimViolet, smoothstep(0.0, 0.55, hueWave));
        prismColor = mix(prismColor, rimRose, smoothstep(0.48, 1.0, hueWave));
        prismColor = mix(prismColor, uTintColor, uTintStrength * 0.76);

        float prismStrength = clamp(fresnelRim * (0.58 + 0.28 * pValley + uTintStrength * 0.18), 0.0, 0.84);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, prismColor, prismStrength * 0.68);
        gl_FragColor.rgb += prismColor * fresnelRim * (0.16 + uTintStrength * 0.10);

        if (uPulseProgress < 1.5) {
          float apDist = length(vLightLocalPos - uClickOrigin);
          float apRadius = uPulseProgress * 2.55;
          float apRing = exp(-pow((apDist - apRadius) * 5.2, 2.0));
          float apTrail = smoothstep(apRadius, apRadius - 0.85, apDist) *
                          smoothstep(apRadius - 1.1, apRadius - 0.2, apDist) * 0.34;
          float apEnv = smoothstep(0.0, 0.06, uPulseProgress) *
                        (1.0 - smoothstep(0.68, 1.42, uPulseProgress));
          float apMask = clamp((apRing * 0.88 + apTrail * (0.42 + 0.58 * pSulcus)) * apEnv, 0.0, 0.92);
          vec3 apGlowColor = mix(uPulseAccent, vec3(1.0), 0.34);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uPulseAccent, apMask * 0.58);
          gl_FragColor.rgb += apGlowColor * apRing * apEnv * 0.54;
        }`
      );
  };

  material.customProgramCacheKey = () => "medglass-light-pearl-filaments-v4";

  return { material, uniforms };
}

function prepareCleanWorldGeometry(mesh: THREE.Mesh): THREE.BufferGeometry | null {
  const src = mesh.geometry;
  if (!src || !src.getAttribute("position")) return null;

  const cloned = src.clone();
  cloned.applyMatrix4(mesh.matrixWorld);

  if (!cloned.getAttribute("normal")) {
    cloned.computeVertexNormals();
  } else {
    cloned.normalizeNormals();
  }

  const unified = cloned.index ? cloned.toNonIndexed() : cloned;
  if (unified !== cloned) {
    cloned.dispose();
  }

  for (const key of Object.keys(unified.attributes)) {
    if (key !== "position" && key !== "normal") {
      unified.deleteAttribute(key);
    }
  }

  return unified;
}

function buildSculptedBrainFromGltf(
  root: THREE.Object3D,
  material: THREE.Material
): { group: THREE.Group; mesh: THREE.Mesh | null } {
  root.updateMatrixWorld(true);

  const corticalGeoms: THREE.BufferGeometry[] = [];
  const otherGeoms: THREE.BufferGeometry[] = [];

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      const name = obj.name || obj.parent?.name || "";
      const prepared = prepareCleanWorldGeometry(obj);
      if (!prepared) return;

      if (!NON_CORTICAL_REGEX.test(name)) {
        corticalGeoms.push(prepared);
      } else {
        otherGeoms.push(prepared);
      }
    }
  });

  const chosen =
    corticalGeoms.length >= 12
      ? corticalGeoms
      : [...corticalGeoms, ...otherGeoms];
  const unused = corticalGeoms.length >= 12 ? otherGeoms : [];
  unused.forEach((g) => g.dispose());

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material?.dispose();
      }
    }
  });

  const merged = mergeGeometries(chosen, false);
  chosen.forEach((g) => g.dispose());

  const wrapper = new THREE.Group();
  if (!merged) return { group: wrapper, mesh: null };

  merged.computeBoundingBox();
  const center = new THREE.Vector3();
  if (merged.boundingBox) {
    merged.boundingBox.getCenter(center);
    merged.translate(-center.x, -center.y, -center.z);
  }
  merged.computeBoundingSphere();

  const currentRadius = merged.boundingSphere?.radius || 1;
  const scale = 1.48 / currentRadius;
  merged.scale(scale, scale, scale);
  merged.computeBoundingSphere();

  const brainMesh = new THREE.Mesh(merged, material);

  const orientedPivot = new THREE.Group();
  orientedPivot.add(brainMesh);
  orientedPivot.rotation.y = -Math.PI * 0.33;
  orientedPivot.rotation.x = 0.05;

  wrapper.add(orientedPivot);
  return { group: wrapper, mesh: brainMesh };
}

interface HotspotSceneHandle {
  spec: HotspotSpec;
  anchor: THREE.Object3D;
  coreMesh: THREE.Mesh;
  haloSprite: THREE.Sprite;
  localBrainOrigin: THREE.Vector3;
}

interface BrainApiHandle {
  focusSubject: (subjectId: SubjectId) => void;
  clearFocus: () => void;
  triggerPulseForFact: (fact: FlashFact, originLocal?: THREE.Vector3) => void;
}

interface HeroPearlGlassCenterpieceProps {
  className?: string;
  subjects?: SubjectMeta[];
  lectures?: Lecture[];
}

/**
 * Interactive 3D Sculpted Glass Brain Centerpiece:
 * 1) 4 Glowing Subject Hotspots attached directly to the cortical surface
 *    (Physiology purple, Anatomy crimson, Biochemistry emerald, Histology sky-blue).
 *    Clicking smoothly rotates/eases the brain toward that node, shifts rim/ambient tint,
 *    and opens a compact Liquid Glass preview card linking to /module-103/[subject].
 * 2) Clicking/tapping the brain surface (without dragging) fires a GPU-light luminous
 *    Action Potential neural pulse wave across the shader and cycles 12 authentic Module 103
 *    High-Yield Flash Facts in a compact Liquid Glass pill below the brain.
 */
export function HeroPearlGlassCenterpiece({
  className = "",
  subjects = STATIC_SUBJECT_LIST,
  lectures = STATIC_LECTURES,
}: HeroPearlGlassCenterpieceProps) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId | null>(
    null
  );
  const [hoveredHotspotId, setHoveredHotspotId] = useState<SubjectId | null>(
    null
  );
  const [activeFactIndex, setActiveFactIndex] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const hotspotButtonRefs = useRef<
    Partial<Record<SubjectId, HTMLButtonElement | null>>
  >({});
  const brainApiRef = useRef<BrainApiHandle | null>(null);
  const selectedSubjectRef = useRef<SubjectId | null>(null);
  const factCursorRef = useRef<number>(-1);

  selectedSubjectRef.current = selectedSubjectId;

  const subjectStats = useMemo(() => {
    const map = {} as Record<
      SubjectId,
      { meta: SubjectMeta; lectureCount: number; mcqCount: number }
    >;
    const module103Lectures = lectures.filter(
      (l) => l.moduleId === "module-103"
    );
    for (const s of subjects) {
      const count = module103Lectures.filter(
        (l) => l.subjectId === s.id
      ).length;
      map[s.id] = {
        meta: s,
        lectureCount: count,
        mcqCount: s.mcqPoolCount,
      };
    }
    return map;
  }, [subjects, lectures]);

  const activeSubjectInfo = selectedSubjectId
    ? subjectStats[selectedSubjectId]
    : null;
  const activeHotspotSpec = selectedSubjectId
    ? HOTSPOT_BY_ID[selectedSubjectId]
    : null;
  const activeFact =
    activeFactIndex !== null ? MODULE_103_FLASH_FACTS[activeFactIndex] : null;
  const activeFactSpec = activeFact ? HOTSPOT_BY_ID[activeFact.subjectId] : null;

  const handleSelectHotspot = useCallback((subjectId: SubjectId) => {
    setActiveFactIndex(null);
    setSelectedSubjectId(subjectId);
    brainApiRef.current?.focusSubject(subjectId);
  }, []);

  const handleDismissHotspot = useCallback(() => {
    setSelectedSubjectId(null);
    brainApiRef.current?.clearFocus();
  }, []);

  const handleCycleFact = useCallback(
    (originLocal?: THREE.Vector3) => {
      const nextIdx = (factCursorRef.current + 1) % MODULE_103_FLASH_FACTS.length;
      factCursorRef.current = nextIdx;
      const nextFact = MODULE_103_FLASH_FACTS[nextIdx];
      setSelectedSubjectId(null);
      setActiveFactIndex(nextIdx);
      brainApiRef.current?.triggerPulseForFact(nextFact, originLocal);
    },
    []
  );

  const handleDismissFact = useCallback(() => {
    setActiveFactIndex(null);
    brainApiRef.current?.clearFocus();
  }, []);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = true;
    let rafId: number | null = null;
    let isDark = document.documentElement.classList.contains("dark");
    let entranceScale = 0.92;
    let tapRecoil = 0;
    let brainGroup: THREE.Group | null = null;
    let brainMesh: THREE.Mesh | null = null;
    let lightHdriTexture: THREE.DataTexture | null = null;

    // Interactive camera easing & subject rim tint targets
    let cameraEaseTarget: THREE.Vector3 | null = null;
    let targetTintStrength = 0;
    let currentTintStrength = 0;
    const targetTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");
    const currentTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");
    const defaultDarkSapphire = new THREE.Color(0x60a5fa);
    const defaultLightSapphire = new THREE.Color(0x38bdf8);
    const defaultOrchid = new THREE.Color(0xa78bfa);

    let pulseElapsed = 99;
    const PULSE_DURATION = 1.05;

    const hotspotHandles: HotspotSceneHandle[] = [];
    const hotspotGeos: THREE.BufferGeometry[] = [];
    const hotspotMats: THREE.Material[] = [];
    const glowSpriteTex = createGlowSpriteTexture();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.16 : 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className =
      "block h-full w-full cursor-grab active:cursor-grabbing";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkEnvRT = createDarkModeStudioEnv(renderer);
    scene.environment = isDark ? darkEnvRT.texture : null;

    const rgbeLoader = new RGBELoader();
    rgbeLoader.load(STUDIO_HDRI_URL, (hdrTexture) => {
      if (disposed) {
        hdrTexture.dispose();
        return;
      }
      hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
      lightHdriTexture = hdrTexture;
      if (!isDark) {
        scene.environment = lightHdriTexture;
      }
    });

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.04, 5.2);
    const orbitRadius = camera.position.length();

    const hemiLight = new THREE.HemisphereLight(
      isDark ? 0x60a5fa : 0xf8faff,
      isDark ? 0x142442 : 0x7f92b0,
      isDark ? 0.54 : 0.85
    );
    const keyLight = new THREE.DirectionalLight(
      0xffffff,
      isDark ? 1.65 : 1.75
    );
    keyLight.position.set(3.8, 4.8, 4.6);

    const rimSapphire = new THREE.DirectionalLight(
      isDark ? 0x60a5fa : 0x38bdf8,
      isDark ? 1.85 : 0.9
    );
    rimSapphire.position.set(-4.8, 2.2, -3.0);

    const rimOrchid = new THREE.DirectionalLight(
      0xa78bfa,
      isDark ? 1.65 : 0.78
    );
    rimOrchid.position.set(4.6, 1.4, -3.4);

    const lowerFill = new THREE.DirectionalLight(
      isDark ? 0x60a5fa : 0xd9e2f0,
      0.55
    );
    lowerFill.position.set(0.2, -3.0, 4.2);

    scene.add(hemiLight, keyLight, rimSapphire, rimOrchid, lowerFill);

    const { material: lightPearlMaterial, uniforms: lightPearlUniforms } =
      createLightModePearlCrystalMaterial();
    const { material: darkBrainMaterial, uniforms: darkBrainUniforms } =
      createDarkModeBrainMaterial();

    const floatGroup = new THREE.Group();
    scene.add(floatGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.autoRotate = !reducedMotion;
    controls.autoRotateSpeed = 0.75;
    controls.rotateSpeed = 0.85;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.target.set(0, 0, 0);
    controls.update();

    // Never fight user manual drag
    const onControlStart = () => {
      cameraEaseTarget = null;
    };
    controls.addEventListener("start", onControlStart);

    const firePulseWave = (originLocal: THREE.Vector3, accentHex: string) => {
      pulseElapsed = 0;
      tapRecoil = 1;
      lightPearlUniforms.uClickOrigin.value.copy(originLocal);
      darkBrainUniforms.uClickOrigin.value.copy(originLocal);
      lightPearlUniforms.uPulseAccent.value.set(accentHex);
      darkBrainUniforms.uPulseAccent.value.set(accentHex);
      lightPearlUniforms.uPulseProgress.value = 0;
      darkBrainUniforms.uPulseProgress.value = 0;
    };

    // Expose imperative bridge for React hotspot/toast controls
    brainApiRef.current = {
      focusSubject: (subjectId: SubjectId) => {
        const handle = hotspotHandles.find((h) => h.spec.id === subjectId);
        const spec = HOTSPOT_BY_ID[subjectId];
        targetTintColor.set(isDark ? spec.accentHex : spec.lightAccentHex);
        targetTintStrength = 1.0;
        controls.autoRotate = false;

        if (handle) {
          const wp = new THREE.Vector3();
          handle.anchor.getWorldPosition(wp);
          if (wp.lengthSq() > 0.0001) {
            // Frame the selected hotspot slightly above center so the bottom floating card never covers it
            wp.normalize();
            wp.y = THREE.MathUtils.clamp(wp.y - 0.14, -0.78, 0.78);
            wp.normalize().multiplyScalar(orbitRadius);
            cameraEaseTarget = wp;
          }
          firePulseWave(handle.localBrainOrigin, spec.accentHex);
        }
      },
      clearFocus: () => {
        targetTintStrength = 0;
        cameraEaseTarget = null;
        controls.autoRotate = !reducedMotion;
      },
      triggerPulseForFact: (fact: FlashFact, originLocal?: THREE.Vector3) => {
        const spec = HOTSPOT_BY_ID[fact.subjectId];
        targetTintColor.set(isDark ? spec.accentHex : spec.lightAccentHex);
        targetTintStrength = 0.42;
        const origin =
          originLocal ??
          hotspotHandles.find((h) => h.spec.id === fact.subjectId)
            ?.localBrainOrigin ??
          new THREE.Vector3(0, 0.1, 1.35);
        firePulseWave(origin, spec.accentHex);
      },
    };

    const syncThemeVisuals = (dark: boolean) => {
      scene.environment = dark ? darkEnvRT.texture : lightHdriTexture;
      renderer.toneMappingExposure = dark ? 1.16 : 1.08;

      hemiLight.color.setHex(dark ? 0x60a5fa : 0xf8faff);
      hemiLight.groundColor.setHex(dark ? 0x142442 : 0x7f92b0);
      hemiLight.intensity = dark ? 0.54 : 0.85;

      keyLight.intensity = dark ? 1.65 : 1.75;
      rimSapphire.intensity = dark ? 1.85 : 0.9;
      rimOrchid.intensity = dark ? 1.65 : 0.78;
      lowerFill.color.setHex(dark ? 0x60a5fa : 0xd9e2f0);
      lowerFill.intensity = 0.55;

      if (selectedSubjectRef.current) {
        const spec = HOTSPOT_BY_ID[selectedSubjectRef.current];
        targetTintColor.set(dark ? spec.accentHex : spec.lightAccentHex);
      }

      if (brainMesh) {
        brainMesh.material = dark ? darkBrainMaterial : lightPearlMaterial;
      }
    };

    // Attach 4 lightweight glowing 3D glass nodes directly onto cortical surface via raycast
    const attachHotspotsToBrain = (
      wrapperGroup: THREE.Group,
      mesh: THREE.Mesh
    ) => {
      wrapperGroup.updateMatrixWorld(true);
      const raycaster = new THREE.Raycaster();
      const sharedSphereGeo = new THREE.SphereGeometry(0.052, 16, 16);
      hotspotGeos.push(sharedSphereGeo);

      const invMeshMatrix = new THREE.Matrix4();
      mesh.updateMatrixWorld(true);
      invMeshMatrix.copy(mesh.matrixWorld).invert();

      for (const spec of HOTSPOT_SPECS) {
        const dir = new THREE.Vector3(...spec.direction).normalize();
        const rayOrigin = dir.clone().multiplyScalar(3.2);
        const rayDir = dir.clone().negate();
        raycaster.set(rayOrigin, rayDir);

        const hits = raycaster.intersectObject(mesh, false);
        let anchorPos: THREE.Vector3;
        let localBrainOrigin: THREE.Vector3;

        if (hits.length > 0) {
          const hitWorld = hits[0].point.clone();
          localBrainOrigin = hitWorld.clone().applyMatrix4(invMeshMatrix);
          // Convert world hit into wrapperGroup local space and perch just above cortex
          anchorPos = wrapperGroup.worldToLocal(hitWorld.clone());
          anchorPos.addScaledVector(dir, 0.085);
        } else {
          anchorPos = dir.clone().multiplyScalar(1.36);
          localBrainOrigin = anchorPos.clone();
        }

        const anchor = new THREE.Group();
        anchor.position.copy(anchorPos);

        const coreMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#FFFFFF"),
          emissive: new THREE.Color(spec.accentHex),
          emissiveIntensity: 1.55,
          roughness: 0.08,
          metalness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
        });
        hotspotMats.push(coreMat);

        const coreMesh = new THREE.Mesh(sharedSphereGeo, coreMat);
        anchor.add(coreMesh);

        const spriteMat = new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: new THREE.Color(spec.accentHex),
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        hotspotMats.push(spriteMat);

        const haloSprite = new THREE.Sprite(spriteMat);
        haloSprite.scale.set(0.32, 0.32, 1);
        anchor.add(haloSprite);

        wrapperGroup.add(anchor);
        hotspotHandles.push({
          spec,
          anchor,
          coreMesh,
          haloSprite,
          localBrainOrigin,
        });
      }
    };

    // Clean click-vs-drag detection on canvas for Action Potential neural pulse
    const pointerRaycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let downTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      downX = e.clientX;
      downY = e.clientY;
      downTime = performance.now();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!brainMesh || disposed) return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const dt = performance.now() - downTime;
      if (dist > 6 || dt > 360) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      pointerRaycaster.setFromCamera(pointerNdc, camera);
      const hits = pointerRaycaster.intersectObject(brainMesh, false);
      if (hits.length > 0) {
        const invMat = new THREE.Matrix4()
          .copy(brainMesh.matrixWorld)
          .invert();
        const localHit = hits[0].point.clone().applyMatrix4(invMat);
        handleCycleFact(localHit);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      "https://www.gstatic.com/draco/versioned/decoders/1.5.7/"
    );
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      BRAIN_MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const activeMaterial = isDark ? darkBrainMaterial : lightPearlMaterial;
        const built = buildSculptedBrainFromGltf(gltf.scene, activeMaterial);
        brainGroup = built.group;
        brainMesh = built.mesh;
        entranceScale = 0.93;
        floatGroup.scale.setScalar(entranceScale);
        floatGroup.add(built.group);

        if (built.mesh) {
          attachHotspotsToBrain(built.group, built.mesh);
        }
        setIsLoading(false);
      },
      undefined,
      () => {
        if (!disposed) {
          setIsLoading(false);
        }
      }
    );

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        syncThemeVisuals(isDark);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let stageWidth = 300;
    let stageHeight = 300;
    const resize = () => {
      if (disposed) return;
      const rect = container.getBoundingClientRect();
      stageWidth = Math.max(200, Math.floor(rect.width));
      stageHeight = Math.max(200, Math.floor(rect.height));
      camera.aspect = stageWidth / stageHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(stageWidth, stageHeight, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const startLoop = () => {
      if (rafId === null && isVisible && !document.hidden && !disposed) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Pre-allocated vectors for zero per-frame GC pressure
    const tmpWorldPos = new THREE.Vector3();
    const tmpProjected = new THREE.Vector3();
    const tmpCamDir = new THREE.Vector3();
    const tmpAnchorDir = new THREE.Vector3();
    const tmpRimColor = new THREE.Color();

    const startTime = performance.now();
    let lastFrameTime = startTime;

    const animate = (now: number) => {
      if (disposed || !isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;
      const t = (now - startTime) * 0.001;

      lightPearlUniforms.uTime.value = t;
      darkBrainUniforms.uTime.value = t;

      // Advance GPU-light Action Potential pulse wave
      if (pulseElapsed < PULSE_DURATION * 1.45) {
        pulseElapsed += dt;
        const progress = pulseElapsed / PULSE_DURATION;
        lightPearlUniforms.uPulseProgress.value = progress;
        darkBrainUniforms.uPulseProgress.value = progress;
      }

      // Smooth subject rim/ambient light tint interpolation
      const tintLerp = 1 - Math.exp(-dt * 5.2);
      currentTintStrength +=
        (targetTintStrength - currentTintStrength) * tintLerp;
      currentTintColor.lerp(targetTintColor, tintLerp);

      lightPearlUniforms.uTintColor.value.copy(currentTintColor);
      lightPearlUniforms.uTintStrength.value = currentTintStrength;
      darkBrainUniforms.uTintColor.value.copy(currentTintColor);
      darkBrainUniforms.uTintStrength.value = currentTintStrength;

      const baseRim = isDark ? defaultDarkSapphire : defaultLightSapphire;
      tmpRimColor.copy(baseRim).lerp(currentTintColor, currentTintStrength * 0.85);
      rimSapphire.color.copy(tmpRimColor);
      rimOrchid.color
        .copy(defaultOrchid)
        .lerp(currentTintColor, currentTintStrength * 0.65);

      // Smooth spherical camera ease toward selected hotspot
      if (cameraEaseTarget) {
        const easeAlpha = 1 - Math.exp(-dt * 5.8);
        camera.position.lerp(cameraEaseTarget, easeAlpha);
        camera.position.normalize().multiplyScalar(orbitRadius);
        camera.lookAt(0, 0, 0);
        if (camera.position.distanceTo(cameraEaseTarget) < 0.04) {
          camera.position.copy(cameraEaseTarget);
          camera.lookAt(0, 0, 0);
          cameraEaseTarget = null;
        }
      }

      // Subtle tactile recoil spring on brain tap
      if (tapRecoil > 0.001) {
        tapRecoil *= Math.exp(-dt * 11);
      } else {
        tapRecoil = 0;
      }

      if (entranceScale < 0.999) {
        entranceScale += (1 - entranceScale) * 0.14;
      }
      const scaleWithRecoil = entranceScale * (1 - tapRecoil * 0.022);
      floatGroup.scale.setScalar(scaleWithRecoil);

      if (!reducedMotion) {
        const floatY = Math.sin(t * 1.1) * 0.05;
        floatGroup.position.y = floatY;

        if (shadowRef.current) {
          const shadowScale = 1 - floatY * 0.9;
          shadowRef.current.style.transform = `scale(${shadowScale.toFixed(3)})`;
        }
      }

      controls.update();

      // Update 3D hotspot halo breathing & project 2D clickable DOM overlays directly via refs (0 React re-renders)
      if (hotspotHandles.length > 0) {
        tmpCamDir.copy(camera.position).normalize();
        const activeId = selectedSubjectRef.current;

        for (let i = 0; i < hotspotHandles.length; i++) {
          const h = hotspotHandles[i];
          const isSelected = activeId === h.spec.id;
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.45);
          const haloSize = isSelected
            ? 0.42 + pulse * 0.08
            : 0.27 + pulse * 0.06;
          h.haloSprite.scale.set(haloSize, haloSize, 1);
          h.coreMesh.scale.setScalar(isSelected ? 1.28 : 1.0);

          h.anchor.getWorldPosition(tmpWorldPos);
          tmpAnchorDir.copy(tmpWorldPos).normalize();
          const facing = tmpAnchorDir.dot(tmpCamDir);

          tmpProjected.copy(tmpWorldPos).project(camera);
          const px = (tmpProjected.x * 0.5 + 0.5) * stageWidth;
          const py = (-tmpProjected.y * 0.5 + 0.5) * stageHeight;

          const btn = hotspotButtonRefs.current[h.spec.id];
          if (btn) {
            const frontFactor = THREE.MathUtils.smoothstep(facing, -0.35, 0.25);
            const opacity = isSelected
              ? 1
              : THREE.MathUtils.lerp(0.42, 1.0, frontFactor);
            const scale = isSelected
              ? 1.14
              : THREE.MathUtils.lerp(0.8, 1.0, frontFactor);

            btn.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
              1
            )}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
            btn.style.opacity = opacity.toFixed(3);
            btn.style.zIndex = facing > 0 ? "14" : "8";
          }
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    startLoop();

    return () => {
      disposed = true;
      brainApiRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      dracoLoader.dispose();
      darkEnvRT.dispose();
      lightHdriTexture?.dispose();
      glowSpriteTex.dispose();
      hotspotGeos.forEach((g) => g.dispose());
      hotspotMats.forEach((m) => m.dispose());

      if (brainGroup) {
        brainGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
      }
      lightPearlMaterial.dispose();
      darkBrainMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [handleCycleFact]);

  // Dynamic background radial aura tinted smoothly when a subject hotspot or flash fact is active
  const auraLightRgb =
    activeHotspotSpec?.lightAccentRgb ??
    activeFactSpec?.lightAccentRgb ??
    "147, 197, 253";
  const auraDarkRgb =
    activeHotspotSpec?.accentRgb ?? activeFactSpec?.accentRgb ?? "96, 165, 250";

  return (
    <div
      data-hero-sculpture="brain"
      className={`flex flex-col items-center ${className}`}
    >
      {/* Interactive 3D Frosted Pearl-Silver / Smoked Sapphire Brain Stage */}
      <div className="relative mx-auto aspect-square w-[240px] select-none sm:w-[356px] lg:w-[476px] xl:w-[504px]">
        {/* Dynamic subtle CSS radial-gradient aura behind canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 rounded-full transition-all duration-500 dark:hidden"
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(${auraLightRgb}, ${
              activeHotspotSpec ? 0.22 : 0.14
            }) 0%, rgba(196, 181, 253, 0.09) 36%, transparent 66%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 hidden rounded-full transition-all duration-500 dark:block"
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(${auraDarkRgb}, ${
              activeHotspotSpec ? 0.28 : 0.18
            }) 0%, rgba(167, 139, 250, 0.11) 38%, transparent 66%)`,
          }}
        />

        {/* Soft floating elliptical contact shadow underneath */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-[18%] bottom-1 left-[18%] h-7 rounded-full transition-opacity duration-300"
          style={{ opacity: isLoading ? 0 : 1 }}
        >
          <div
            className="h-full w-full rounded-full dark:hidden"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(100, 116, 139, 0.18) 0%, rgba(127, 146, 176, 0.09) 46%, transparent 72%)",
            }}
          />
          <div
            className="hidden h-full w-full rounded-full dark:block"
            style={{
              background: `radial-gradient(ellipse at center, rgba(${auraDarkRgb}, 0.20) 0%, rgba(167, 139, 250, 0.08) 48%, transparent 74%)`,
            }}
          />
        </div>

        {/* WebGL Canvas Mount */}
        <div ref={stageRef} className="relative h-full w-full" />

        {/* 4 Orbit-Synced Interactive Glowing Glass Subject Hotspots */}
        {!isLoading && (
          <div className="pointer-events-none absolute inset-0 overflow-visible">
            {HOTSPOT_SPECS.map((spot) => {
              const isSelected = selectedSubjectId === spot.id;
              const isHovered = hoveredHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  ref={(el) => {
                    hotspotButtonRefs.current[spot.id] = el;
                  }}
                  type="button"
                  aria-label={`Inspect ${spot.label} (${spot.regionLabel})`}
                  aria-pressed={isSelected}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isSelected) {
                      handleDismissHotspot();
                    } else {
                      handleSelectHotspot(spot.id);
                    }
                  }}
                  onMouseEnter={() => setHoveredHotspotId(spot.id)}
                  onMouseLeave={() =>
                    setHoveredHotspotId((prev) =>
                      prev === spot.id ? null : prev
                    )
                  }
                  style={{
                    opacity: 0,
                    transform: "translate3d(0px, 0px, 0)",
                    willChange: "transform, opacity",
                  }}
                  className="pointer-events-auto group absolute top-0 left-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:h-9 sm:w-9"
                >
                  {/* Soft pulsing outer halo ring */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-1 rounded-full transition-transform duration-300 ${
                      isSelected
                        ? "scale-125 animate-ping opacity-45"
                        : "scale-100 opacity-35 group-hover:scale-125 group-hover:opacity-60"
                    }`}
                    style={{
                      backgroundColor: `rgba(${spot.accentRgb}, 0.42)`,
                    }}
                  />

                  {/* Sleek Frosted Glass Node Capsule */}
                  <span
                    className="relative flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/85 shadow-sm transition-transform duration-200 group-hover:scale-115 sm:h-5 sm:w-5 dark:border-white/75"
                    style={{
                      background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.92) 0%, rgba(${spot.accentRgb}, 0.85) 55%, rgba(${spot.lightAccentRgb}, 0.95) 100%)`,
                      boxShadow: `0 0 14px rgba(${spot.accentRgb}, ${
                        isSelected ? 0.95 : 0.72
                      }), inset 0 1px 1px rgba(255,255,255,0.9)`,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-white/95" />
                  </span>

                  {/* Desktop Hover Micro-Label */}
                  {(isHovered || isSelected) && (
                    <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/60 bg-white/85 px-2.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-slate-900 shadow-md backdrop-blur-md sm:inline-flex dark:border-white/20 dark:bg-slate-950/85 dark:text-white">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: spot.accentHex }}
                      />
                      {spot.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Floating Liquid Glass Subject Preview Card (over bottom of stage — zero layout shift) */}
        <AnimatePresence>
          {activeSubjectInfo && activeHotspotSpec && (
            <motion.div
              key={activeSubjectInfo.meta.id}
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 440, damping: 32 }}
              onPointerDown={(e) => e.stopPropagation()}
              className="liquid-glass-strong absolute right-1/2 bottom-1.5 z-20 w-[min(92vw,296px)] translate-x-1/2 rounded-[22px] p-3 sm:bottom-3 sm:w-[316px] sm:p-3.5"
              style={{
                boxShadow: `0 16px 38px -10px rgba(${activeHotspotSpec.accentRgb}, 0.32), 0 8px 20px rgba(15, 23, 42, 0.16)`,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: activeHotspotSpec.accentHex,
                      boxShadow: `0 0 10px rgba(${activeHotspotSpec.accentRgb}, 0.85)`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-serif text-[20px] leading-none text-slate-950 dark:text-white">
                        {activeSubjectInfo.meta.name}
                      </h3>
                      <span className="rounded-full bg-slate-900/[0.06] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 dark:bg-white/[0.09] dark:text-slate-300">
                        Mod 103
                      </span>
                    </div>
                    <p className="tabular-nums mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {activeSubjectInfo.lectureCount}{" "}
                      {activeSubjectInfo.lectureCount === 1
                        ? "Lecture"
                        : "Lectures"}{" "}
                      · {activeSubjectInfo.mcqCount} Verified MCQs
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDismissHotspot}
                  aria-label="Dismiss subject preview"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white/70 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:border-white/12 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-900/8 pt-2.5 dark:border-white/10">
                <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {activeSubjectInfo.meta.examWeight}
                </span>
                <Link
                  href={`/module-103/${activeSubjectInfo.meta.id}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  style={{
                    background: `linear-gradient(135deg, ${activeHotspotSpec.lightAccentHex} 0%, ${activeHotspotSpec.accentHex} 100%)`,
                    boxShadow: `0 6px 16px -4px rgba(${activeHotspotSpec.accentRgb}, 0.55)`,
                  }}
                >
                  <span>Open Subject</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Non-blocking loading spinner while brain.glb decodes */}
        {isLoading && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-400/25 border-t-sky-500" />
          </div>
        )}
      </div>

      {/* Below-Brain Area: Compact High-Yield Flash Fact Toast OR Interactive Hint Pill */}
      <div className="mt-1.5 flex w-full max-w-[360px] justify-center sm:mt-2 sm:max-w-[430px]">
        <AnimatePresence mode="wait">
          {activeFact && activeFactSpec ? (
            <motion.div
              key={activeFact.id}
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass w-full rounded-[20px] px-3.5 py-2.5 sm:px-4 sm:py-3"
              style={{
                boxShadow: `0 12px 30px -10px rgba(${activeFactSpec.accentRgb}, 0.24)`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `rgba(${activeFactSpec.accentRgb}, 0.16)`,
                      color: activeFactSpec.accentHex,
                    }}
                  >
                    <Zap className="h-3 w-3" />
                  </span>
                  <span
                    className="text-[10.5px] font-bold tracking-wider uppercase dark:hidden"
                    style={{ color: activeFactSpec.lightAccentHex }}
                  >
                    {activeFact.subjectName}
                  </span>
                  <span
                    className="hidden text-[10.5px] font-bold tracking-wider uppercase dark:inline"
                    style={{ color: activeFactSpec.accentHex }}
                  >
                    {activeFact.subjectName}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-slate-400/60"
                  >
                    ·
                  </span>
                  <span className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                    {activeFact.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <span className="tabular-nums text-[10px] font-semibold text-slate-400 dark:text-slate-400">
                    {(activeFactIndex ?? 0) + 1}/{MODULE_103_FLASH_FACTS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCycleFact()}
                    aria-label="Next high-yield flash fact"
                    title="Next Flash Fact"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-600 transition-colors hover:bg-slate-900/12 hover:text-slate-950 dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/16 dark:hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDismissFact}
                    aria-label="Dismiss flash fact"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-500 transition-colors hover:bg-slate-900/12 hover:text-slate-950 dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/16 dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <p className="mt-1.5 text-[11.5px] leading-snug text-slate-700 sm:text-[12px] dark:text-slate-200/90">
                {activeFact.fact}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="brain-hint-pill"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="liquid-pill inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-slate-700 sm:text-[11.5px] dark:text-slate-200"
            >
              <span className="inline-flex items-center gap-1.5">
                <Rotate3d className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                <span className="tabular-nums">Drag 360°</span>
              </span>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <button
                type="button"
                onClick={() => handleCycleFact()}
                className="inline-flex items-center gap-1 font-semibold text-violet-700 transition-opacity hover:opacity-80 dark:text-violet-300"
              >
                <Sparkles className="h-3 w-3" />
                <span>Tap brain for pearl</span>
              </button>
              <span aria-hidden="true" className="hidden opacity-35 sm:inline">
                ·
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                {HOTSPOT_SPECS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectHotspot(spot.id)}
                    aria-label={`Focus ${spot.label}`}
                    title={spot.label}
                    className={`h-2.5 w-2.5 rounded-full transition-transform hover:scale-125 ${
                      selectedSubjectId === spot.id
                        ? "scale-125 ring-2 ring-slate-900/25 dark:ring-white/60"
                        : "opacity-85"
                    }`}
                    style={{ backgroundColor: spot.accentHex }}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
