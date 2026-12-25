"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Rotate3d,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  NEURAL_SPOTLIGHT_PEARLS,
  SUBJECT_ACCENTS,
  type NeuralSpotlightPearl,
} from "@/data/neural-spotlight";

const BRAIN_MODEL_URL = "/models/brain.glb";
const BRAIN_MOBILE_MODEL_URL = "/models/brain-mobile.glb";
const STUDIO_HDRI_URL = "/hdri/studio.hdr";
const BRAIN_POSTER_LIGHT_URL = "/images/brain-poster-light.webp";
const BRAIN_POSTER_DARK_URL = "/images/brain-poster-dark.webp";

type PerformanceTier = "high" | "fast";

const LOW_MID_MOBILE_GPU_REGEX =
  /Adreno \(TM\) [345]\d\d|Adreno \(TM\) 6[0-4]\d|Adreno \(TM\) 70\d|Mali-G[3456]\d|Mali-G7[12]|Mali-T\d|PowerVR|IMG B|Vivante/i;

function detectInitialPerformanceTier(
  gl?: WebGLRenderingContext | WebGL2RenderingContext | null
): PerformanceTier {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return "high";
  }

  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  const isMobileUa =
    isAndroid ||
    /iPhone|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isCoarseSmallScreen =
    (window.matchMedia?.("(pointer: coarse)").matches ?? false) &&
    window.innerWidth < 768;
  const isMobileDevice = isMobileUa || isCoarseSmallScreen;

  // Desktop & flagship laptops always start in Full High-Fidelity Mode
  // (the 1.2s live FPS monitor still auto-switches if < 35fps).
  if (!isMobileDevice) {
    return "high";
  }

  const cores = navigator.hardwareConcurrency ?? 8;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;

  // Low/mid mobile RAM or CPU check
  if (deviceMemory !== undefined && deviceMemory <= 4) {
    return "fast";
  }
  if (isAndroid && cores <= 6) {
    return "fast";
  }
  if (!isAndroid && cores <= 4) {
    return "fast";
  }

  // Known budget/mid-range mobile GPU check via unmasked WebGL renderer
  if (gl) {
    try {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        const rendererStr = String(
          gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ""
        );
        if (LOW_MID_MOBILE_GPU_REGEX.test(rendererStr)) {
          return "fast";
        }
      }
    } catch {
      // Ignore restricted WebGL debug extension environments
    }
  }

  return "high";
}

// Iconic front-3/4 camera spherical angles (combined with orientedPivot.rotation.y = -0.33π)
const SPOTLIGHT_CAM_THETA = 0.14;
const SPOTLIGHT_CAM_PHI = Math.PI * 0.475;
const FLIP_CLOSE_DURATION_MS = 430;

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

interface SpotlightGeometry {
  heroLeft: number;
  heroTop: number;
  heroSize: number;
  dx: number;
  dy: number;
  scale: number;
  spotlightSize: number;
  spotlightTop: number;
}

type FocusPhase = "idle" | "open" | "closing";

interface BrainApiHandle {
  enterSpotlight: (
    pearl: NeuralSpotlightPearl,
    originLocal?: THREE.Vector3
  ) => void;
  pulseForPearl: (
    pearl: NeuralSpotlightPearl,
    originLocal?: THREE.Vector3
  ) => void;
  exitSpotlight: () => void;
}

/**
 * Dark Mode Brain Material — Preserves smoked sapphire-glass (#142442 -> #1E2E54)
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
        varying vec3 vBrainLocalNormal;
        varying vec3 vBrainWorldNormal;
        varying vec3 vBrainViewDir;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vBrainLocalPos = position;
        vBrainLocalNormal = normalize(objectNormal);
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
        varying vec3 vBrainLocalNormal;
        varying vec3 vBrainWorldNormal;
        varying vec3 vBrainViewDir;

        float dBrainHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float dBrainNoise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(dBrainHash(i + vec3(0.0, 0.0, 0.0)), dBrainHash(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(dBrainHash(i + vec3(0.0, 1.0, 0.0)), dBrainHash(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(dBrainHash(i + vec3(0.0, 0.0, 1.0)), dBrainHash(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(dBrainHash(i + vec3(0.0, 1.0, 1.0)), dBrainHash(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }

        vec2 dBrainFiberPair(float sA, float sB, float coreExp, float haloExp) {
          float rA = max(1.0 - abs(sA), 0.0);
          float rB = max(1.0 - abs(sB), 0.0);
          float core = max(
            pow(rA, coreExp),
            pow(rB, coreExp + 4.0) * 0.78
          );
          float halo = max(
            pow(rA, haloExp),
            pow(rB, haloExp + 2.0) * 0.74
          );
          return vec2(core, halo);
        }`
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

        // Dark Mode: Harmonious, noticeably glowing yet refined 4-subject neural fibers inside sulci
        // Shared 2-lookup organic warp keeps mobile GPU cost minimal (locked 60fps).
        vec3 dRadDir = normalize(vBrainLocalPos + vec3(0.0001));
        float dOutward = max(dot(dRadDir, normalize(vBrainLocalNormal)), 0.0);
        float dValley = 1.0 - smoothstep(0.22, 0.88, dOutward);
        float dRecess = 1.0 - smoothstep(0.56, 0.96, length(vBrainLocalPos) / 1.46);
        float dSulcus = clamp(dValley * 0.78 + dRecess * 0.56, 0.0, 1.0);
        float dFoldFocus = 0.24 + 0.76 * dSulcus;

        float dW1 = dBrainNoise(vBrainLocalPos * 1.60 + vec3(0.4, -0.2, 0.3)) * 2.85;
        float dW2 = dBrainNoise(vBrainLocalPos * 2.55 + vec3(3.9, 1.6, -2.8)) * 1.60;

        // Balanced frequencies (4.35 - 4.75) with delicate secondary threads — richer than before, calmer than Light Mode
        vec2 dVeinP = dBrainFiberPair(
          sin(vBrainLocalPos.x * 4.55 + vBrainLocalPos.y * 3.85 + dW1 + dW2 * 0.85),
          sin((vBrainLocalPos.z - vBrainLocalPos.x) * 4.25 + vBrainLocalPos.y * 3.15 + dW1 * 0.80 - dW2 * 0.85 + 1.2),
          50.0,
          15.0
        );
        vec2 dVeinA = dBrainFiberPair(
          sin(vBrainLocalPos.z * 4.45 - vBrainLocalPos.y * 3.70 + dW1 * 0.92 - dW2 + 1.35),
          sin((vBrainLocalPos.x + vBrainLocalPos.y) * 4.30 - vBrainLocalPos.z * 3.10 - dW1 * 0.75 + dW2 * 1.05 + 2.5),
          52.0,
          15.0
        );
        vec2 dVeinB = dBrainFiberPair(
          sin((vBrainLocalPos.x - vBrainLocalPos.z) * 4.40 + vBrainLocalPos.y * 3.25 - dW1 * 0.85 + dW2 * 1.15 + 2.65),
          sin(vBrainLocalPos.y * 4.60 + vBrainLocalPos.z * 3.55 + dW1 * 0.78 + dW2 * 0.80 + 3.8),
          50.0,
          15.0
        );
        vec2 dVeinH = dBrainFiberPair(
          sin((vBrainLocalPos.x + vBrainLocalPos.z) * 4.65 - vBrainLocalPos.y * 3.40 + dW1 * 1.05 + dW2 * 0.68 + 4.10),
          sin(vBrainLocalPos.x * 4.15 - vBrainLocalPos.y * 3.85 - dW1 * 0.95 - dW2 * 0.78 + 4.9),
          50.0,
          15.0
        );

        float dGateP = 0.38 + 0.62 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(vBrainLocalPos.z * 2.1 - vBrainLocalPos.x * 1.4 + dW2));
        float dGateA = 0.38 + 0.62 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(vBrainLocalPos.x * 2.2 + vBrainLocalPos.y * 1.5 - dW1));
        float dGateB = 0.42 + 0.58 * smoothstep(0.12, 0.76, 0.5 + 0.5 * sin(vBrainLocalPos.y * 2.0 + vBrainLocalPos.z * 1.7 + dW1 * 0.8));
        float dGateH = 0.38 + 0.62 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(-vBrainLocalPos.x * 1.9 + vBrainLocalPos.z * 1.8 - dW2 * 0.9));

        float dPulseP = 0.68 + 0.32 * sin(dot(vBrainLocalPos, vec3(2.1, 1.3, 1.9)) - uTime * 0.95);
        float dPulseA = 0.68 + 0.32 * sin(dot(vBrainLocalPos, vec3(-1.8, 1.5, 2.2)) - uTime * 0.84 + 1.6);
        float dPulseB = 0.68 + 0.32 * sin(dot(vBrainLocalPos, vec3(1.6, -2.0, 1.7)) - uTime * 0.90 + 3.2);
        float dPulseH = 0.68 + 0.32 * sin(dot(vBrainLocalPos, vec3(-2.1, -1.2, -1.9)) - uTime * 1.02 + 4.8);

        float dCoreP = dVeinP.x * dGateP * dPulseP;
        float dCoreA = dVeinA.x * dGateA * dPulseA;
        float dCoreB = dVeinB.x * dGateB * dPulseB;
        float dCoreH = dVeinH.x * dGateH * dPulseH;

        float dHaloP = dVeinP.y * dGateP * dPulseP;
        float dHaloA = dVeinA.y * dGateA * dPulseA;
        float dHaloB = dVeinB.y * dGateB * dPulseB;
        float dHaloH = dVeinH.y * dGateH * dPulseH;

        float dMaskP = (dCoreP + dHaloP * 0.18) * dFoldFocus;
        float dMaskA = (dCoreA + dHaloA * 0.18) * dFoldFocus;
        float dMaskB = (dCoreB + dHaloB * 0.19) * dFoldFocus;
        float dMaskH = (dCoreH + dHaloH * 0.18) * dFoldFocus;

        // Perceptually balanced linear-space 4 subject colors under ACESFilmic tone mapping
        vec3 dColPhys = vec3(0.340, 0.145, 1.060); // Physiology #8B5CF6
        vec3 dColAnat = vec3(1.060, 0.082, 0.095); // Anatomy    #EF4444
        vec3 dColBioc = vec3(0.018, 0.780, 0.350); // Biochem    #10B981
        vec3 dColHist = vec3(0.025, 0.560, 1.060); // Histology  #0EA5E9

        // Dominant-fiber weighting prevents muddy color mixing where filaments cross
        vec4 dW = vec4(dMaskP, dMaskA, dMaskB, dMaskH);
        vec4 dSharp = dW * dW * dW;
        float dWSum = dSharp.x + dSharp.y + dSharp.z + dSharp.w + 0.0001;
        vec3 dVeinColor = (dColPhys * dSharp.x + dColAnat * dSharp.y + dColBioc * dSharp.z + dColHist * dSharp.w) / dWSum;

        float dMaxCore = max(max(dCoreP, dCoreA), max(dCoreB, dCoreH)) * dFoldFocus;
        float dMaxHalo = max(max(dHaloP, dHaloA), max(dHaloB, dHaloH)) * dFoldFocus;
        vec3 darkSubjectVeins = dVeinColor * (dMaxCore * 1.32 + dMaxHalo * 0.20);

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

        totalEmissiveRadiance += neuralShimmer + rimGlow + darkSubjectVeins + actionPotential;`
      );
  };

  material.customProgramCacheKey = () => "medglass-pastel-crystal-brain-v5";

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
 * Light Mode Zero-Network Inline Procedural Studio PMREM Environment:
 * Eliminates the 1.58 MB external/network .hdr download waterfall so frosted
 * pearl-silver glass renders crisply on Frame 1 with zero stall.
 */
function createLightModeStudioEnv(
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

  // Bright luminous pearl-studio cyclorama enclosure
  addPanel(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.Color(0xcbd7e8),
    [0, 0, 0],
    false,
    true
  );
  // Wide overhead Apple-studio softbox for glassy crown sheen
  addPanel(
    new THREE.PlaneGeometry(18, 12),
    new THREE.Color(3.1, 3.2, 3.45),
    [0, 11.4, 2.2]
  );
  // Crisp front-right vertical specular strip
  addPanel(
    new THREE.PlaneGeometry(3.2, 13.5),
    new THREE.Color(4.2, 4.35, 4.65),
    [8.2, 3.8, 7.0]
  );
  // Secondary front-left specular strip
  addPanel(
    new THREE.PlaneGeometry(2.6, 11.0),
    new THREE.Color(3.4, 3.6, 3.95),
    [-8.0, 4.8, 5.6]
  );
  // Soft cool-sky studio bounce on left
  addPanel(
    new THREE.PlaneGeometry(9.0, 10.5),
    new THREE.Color(0xbae6fd).multiplyScalar(1.35),
    [-10.2, 0.8, 2.8]
  );
  // Soft pearlescent lavender bounce on back-right
  addPanel(
    new THREE.PlaneGeometry(9.0, 10.5),
    new THREE.Color(0xddd6fe).multiplyScalar(1.25),
    [9.4, -0.6, -5.2]
  );
  // Subtle cool-slate horizon accent cards for crisp glass contrast inside sulci
  addPanel(
    new THREE.PlaneGeometry(14.0, 3.6),
    new THREE.Color(0x7c8fa8),
    [0, -1.6, -10.8]
  );
  // Luminous silver-white lower bounce card
  addPanel(
    new THREE.PlaneGeometry(16, 14),
    new THREE.Color(1.45, 1.56, 1.72),
    [0, -11.2, 2.6]
  );

  const envRT = pmrem.fromScene(studioScene, 0.032);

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

        vec2 lBrainFiberPair(float sA, float sB, float coreExp, float haloExp) {
          float rA = max(1.0 - abs(sA), 0.0);
          float rB = max(1.0 - abs(sB), 0.0);
          float core = max(
            pow(rA, coreExp),
            pow(rB, coreExp + 4.0) * 0.88
          );
          float halo = max(
            pow(rA, haloExp),
            pow(rB, haloExp + 2.0) * 0.82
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

        // Light Mode: Richer, delicate 4-subject glass-fiber pathways weaving through sulci & folds.
        // Shared 2-lookup organic domain warp keeps mobile GPU faster than the old 2-color shader.
        float lW1 = lBrainNoise(vLightLocalPos * 1.65 + vec3(0.35, -0.15, 0.25)) * 2.95;
        float lW2 = lBrainNoise(vLightLocalPos * 2.65 + vec3(3.7, -2.1, 4.9)) * 1.70;

        // 4 distinct pairs of delicate warped strands (8 harmonic pathways across all 4 disciplines)
        // Physiology Purple (#8B5CF6)
        vec2 physVein = lBrainFiberPair(
          sin(vLightLocalPos.x * 5.6 + vLightLocalPos.y * 4.8 + lW1 + lW2),
          sin((vLightLocalPos.z - vLightLocalPos.x) * 5.1 + vLightLocalPos.y * 3.8 + lW1 * 0.85 - lW2 * 0.9 + 1.1),
          44.0,
          14.0
        );
        // Anatomy Crimson (#EF4444)
        vec2 anatVein = lBrainFiberPair(
          sin(vLightLocalPos.z * 5.4 - vLightLocalPos.y * 4.5 + lW1 * 1.12 - lW2 + 0.85),
          sin((vLightLocalPos.x + vLightLocalPos.y) * 5.2 - vLightLocalPos.z * 3.6 - lW1 * 0.80 + lW2 * 1.15 + 2.4),
          46.0,
          15.0
        );
        // Biochemistry Emerald (#059669 / #10B981) — balanced in equal harmony with purple, crimson, and sky-blue
        vec2 biocVein = lBrainFiberPair(
          sin((vLightLocalPos.x - vLightLocalPos.z) * 5.65 + vLightLocalPos.y * 4.35 - lW1 * 0.92 + lW2 * 1.22 + 1.9),
          sin(vLightLocalPos.y * 5.75 + vLightLocalPos.z * 4.55 + lW1 * 0.78 + lW2 * 0.85 + 3.7),
          42.0,
          14.0
        );
        // Histology Sky Blue (#0EA5E9)
        vec2 histVein = lBrainFiberPair(
          sin((vLightLocalPos.x + vLightLocalPos.z) * 5.5 - vLightLocalPos.y * 4.2 + lW1 * 1.05 + lW2 * 0.75 + 2.95),
          sin(vLightLocalPos.x * 4.9 - vLightLocalPos.y * 4.7 - lW1 * 1.08 - lW2 * 0.80 + 4.4),
          44.0,
          14.0
        );

        float pulseP = 0.72 + 0.28 * sin(dot(vLightLocalPos, vec3(2.2, 1.4, 2.3)) - uTime * 1.08);
        float pulseA = 0.72 + 0.28 * sin(dot(vLightLocalPos, vec3(-2.1, 1.5, 2.0)) - uTime * 0.96 + 1.55);
        float pulseB = 0.72 + 0.28 * sin(dot(vLightLocalPos, vec3(1.8, -1.9, 2.1)) - uTime * 1.02 + 3.15);
        float pulseH = 0.72 + 0.28 * sin(dot(vLightLocalPos, vec3(-1.9, -1.4, -2.2)) - uTime * 1.14 + 4.75);

        float regionFocus = smoothstep(1.38, -0.35, vLightLocalPos.y) * 0.42 + 0.58;
        float foldFocus = (0.30 + 0.70 * pSulcus) * regionFocus;
        float biocFoldFocus = (0.31 + 0.69 * pSulcus) * regionFocus;

        // Jewel-saturated sRGB subject colors balanced across all 4 disciplines on bright pearl glass
        vec3 colPhys = vec3(0.545, 0.361, 0.965); // Physiology #8B5CF6
        vec3 colAnat = vec3(0.937, 0.267, 0.267); // Anatomy    #EF4444
        vec3 colBioc = vec3(0.032, 0.635, 0.435); // Biochem    #059669 / #10B981 balanced emerald
        vec3 colHist = vec3(0.055, 0.647, 0.914); // Histology  #0EA5E9

        float maskP = clamp((physVein.x * 0.96 + physVein.y * 0.16) * foldFocus * pulseP, 0.0, 0.94);
        float maskA = clamp((anatVein.x * 0.96 + anatVein.y * 0.15) * foldFocus * pulseA, 0.0, 0.92);
        float maskB = clamp((biocVein.x * 0.92 + biocVein.y * 0.15) * biocFoldFocus * pulseB, 0.0, 0.88);
        float maskH = clamp((histVein.x * 0.96 + histVein.y * 0.17) * foldFocus * pulseH, 0.0, 0.94);

        // Dominant-fiber weighting keeps every strand jewel-crisp with zero muddy color mixing
        vec4 lW = vec4(maskP, maskA, maskB, maskH);
        vec4 lSharp = lW * lW * lW;
        float lWSum = lSharp.x + lSharp.y + lSharp.z + lSharp.w + 0.0001;
        float biocDom = lSharp.z / lWSum;
        vec3 lVeinColor = (colPhys * lSharp.x + colAnat * lSharp.y + colBioc * lSharp.z + colHist * lSharp.w) / lWSum;
        lVeinColor = mix(lVeinColor, uTintColor, uTintStrength * 0.32);

        float lTotalMask = clamp(max(max(maskP, maskA), max(maskB, maskH)) * 1.04, 0.0, 0.98);
        float lTotalCore = max(
          max(physVein.x * pulseP * foldFocus, anatVein.x * pulseA * foldFocus),
          max(biocVein.x * pulseB * biocFoldFocus, histVein.x * pulseH * foldFocus)
        );

        // Toned-down opacity & restrained glow on emerald keeps all 4 subject veins in equal visual balance
        float veinOpacity = mix(0.85, 0.78, biocDom);
        float veinGlowBoost = mix(0.34, 0.16, biocDom);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, lVeinColor, lTotalMask * veinOpacity);
        gl_FragColor.rgb += lVeinColor * lTotalCore * veinGlowBoost;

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

  material.customProgramCacheKey = () => "medglass-light-pearl-filaments-v7";

  return { material, uniforms };
}

/**
 * Single-Pass Fast Glass Mode (Light) for low/mid-tier mobile GPUs:
 * Zero transmission pass (transmission: 0, thickness: 0), glossy translucent PBR
 * with clearcoat + Fresnel rim highlight, and lightweight analytic 4-color neural veins
 * (zero 3D value-noise lookups) for locked 60fps on budget Android GPUs.
 */
function createFastLightGlassMaterial(
  uniforms: LightBrainShaderUniforms
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EDF3FC"),
    transmission: 0,
    thickness: 0,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.84,
    depthWrite: true,
    envMapIntensity: 1.65,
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
        varying vec3 vFastLocalPos;
        varying vec3 vFastWorldNormal;
        varying vec3 vFastViewDir;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vFastLocalPos = position;
        vec4 fastWp = modelMatrix * vec4(transformed, 1.0);
        vFastWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vFastViewDir = normalize(cameraPosition - fastWp.xyz);`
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
        varying vec3 vFastLocalPos;
        varying vec3 vFastWorldNormal;
        varying vec3 vFastViewDir;`
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        // Zero-noise single-pass analytic 4-color neural veins (lightweight mobile ALU)
        float fw = sin(vFastLocalPos.x * 2.1 + vFastLocalPos.z * 1.9) * 1.15
                 + cos(vFastLocalPos.y * 2.3 - vFastLocalPos.x * 1.5) * 0.85;

        float vP = pow(max(1.0 - abs(sin(vFastLocalPos.x * 4.6 + vFastLocalPos.y * 3.9 + fw)), 0.0), 26.0);
        float vA = pow(max(1.0 - abs(sin(vFastLocalPos.z * 4.5 - vFastLocalPos.y * 3.7 - fw + 0.9)), 0.0), 28.0);
        float vB = pow(max(1.0 - abs(sin((vFastLocalPos.x - vFastLocalPos.z) * 4.6 + vFastLocalPos.y * 3.6 + fw * 0.8 + 1.9)), 0.0), 28.0);
        float vH = pow(max(1.0 - abs(sin((vFastLocalPos.x + vFastLocalPos.z) * 4.5 - vFastLocalPos.y * 3.5 - fw * 0.8 + 2.9)), 0.0), 26.0);

        float pulse = 0.78 + 0.22 * sin(vFastLocalPos.x * 1.8 + vFastLocalPos.z * 1.8 - uTime * 1.0);
        float mP = vP * 0.82 * pulse;
        float mA = vA * 0.80 * pulse;
        float mB = vB * 0.72 * pulse;
        float mH = vH * 0.82 * pulse;

        vec4 w = vec4(mP, mA, mB, mH);
        vec4 ws = w * w;
        float wSum = ws.x + ws.y + ws.z + ws.w + 0.0001;
        vec3 veinCol = (
          vec3(0.545, 0.361, 0.965) * ws.x +
          vec3(0.937, 0.267, 0.267) * ws.y +
          vec3(0.032, 0.635, 0.435) * ws.z +
          vec3(0.055, 0.647, 0.914) * ws.w
        ) / wSum;
        veinCol = mix(veinCol, uTintColor, uTintStrength * 0.30);

        float veinMask = clamp(max(max(mP, mA), max(mB, mH)), 0.0, 0.86);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, veinCol, veinMask * 0.78);

        // Glossy Fresnel rim highlight
        float fresnel = pow(1.0 - abs(dot(normalize(vFastWorldNormal), normalize(vFastViewDir))), 2.5);
        vec3 rimCol = mix(vec3(0.42, 0.76, 0.98), vec3(0.76, 0.64, 0.98), clamp(vFastLocalPos.y * 0.4 + 0.5, 0.0, 1.0));
        rimCol = mix(rimCol, uTintColor, uTintStrength * 0.72);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, rimCol, fresnel * 0.48);
        gl_FragColor.rgb += rimCol * fresnel * 0.14;

        if (uPulseProgress < 1.5) {
          float apDist = length(vFastLocalPos - uClickOrigin);
          float apRing = exp(-pow((apDist - uPulseProgress * 2.55) * 4.8, 2.0));
          float apEnv = smoothstep(0.0, 0.06, uPulseProgress) * (1.0 - smoothstep(0.68, 1.42, uPulseProgress));
          gl_FragColor.rgb += mix(uPulseAccent, vec3(1.0), 0.35) * apRing * apEnv * 0.55;
        }`
      );
  };

  material.customProgramCacheKey = () => "medglass-fast-light-glass-v1";
  return material;
}

/**
 * Single-Pass Fast Glass Mode (Dark) for low/mid-tier mobile GPUs:
 * Smoked sapphire single-pass PBR glass (transmission: 0, thickness: 0, clearcoat: 1)
 * with lightweight analytic 4-color glowing neural veins and subtle Fresnel rim highlight.
 */
function createFastDarkGlassMaterial(
  uniforms: BrainShaderUniforms
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    transmission: 0,
    thickness: 0,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.85,
    depthWrite: true,
    envMapIntensity: 1.55,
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
        varying vec3 vFastDarkPos;
        varying vec3 vFastDarkNormal;
        varying vec3 vFastDarkView;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vFastDarkPos = position;
        vec4 fastDWp = modelMatrix * vec4(transformed, 1.0);
        vFastDarkNormal = normalize(mat3(modelMatrix) * objectNormal);
        vFastDarkView = normalize(cameraPosition - fastDWp.xyz);`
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
        varying vec3 vFastDarkPos;
        varying vec3 vFastDarkNormal;
        varying vec3 vFastDarkView;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float gMix = clamp((vFastDarkPos.y * 0.6 + vFastDarkPos.x * 0.3 + 1.2) / 2.4, 0.0, 1.0);
        diffuseColor.rgb *= mix(vec3(0.08, 0.14, 0.26), vec3(0.12, 0.19, 0.34), gMix);`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float fw = sin(vFastDarkPos.x * 2.0 + vFastDarkPos.z * 1.8) * 1.1
                 + cos(vFastDarkPos.y * 2.2 - vFastDarkPos.x * 1.4) * 0.8;

        float vP = pow(max(1.0 - abs(sin(vFastDarkPos.x * 4.4 + vFastDarkPos.y * 3.7 + fw)), 0.0), 30.0);
        float vA = pow(max(1.0 - abs(sin(vFastDarkPos.z * 4.3 - vFastDarkPos.y * 3.6 - fw + 1.2)), 0.0), 32.0);
        float vB = pow(max(1.0 - abs(sin((vFastDarkPos.x - vFastDarkPos.z) * 4.4 + vFastDarkPos.y * 3.4 + fw * 0.8 + 2.5)), 0.0), 30.0);
        float vH = pow(max(1.0 - abs(sin((vFastDarkPos.x + vFastDarkPos.z) * 4.5 - vFastDarkPos.y * 3.3 - fw * 0.8 + 3.9)), 0.0), 30.0);

        float pulse = 0.74 + 0.26 * sin(vFastDarkPos.x * 1.9 + vFastDarkPos.z * 1.7 - uTime * 0.95);
        vec4 w = vec4(vP, vA, vB, vH) * pulse;
        vec4 ws = w * w;
        float wSum = ws.x + ws.y + ws.z + ws.w + 0.0001;
        vec3 veinCol = (
          vec3(0.34, 0.15, 1.06) * ws.x +
          vec3(1.06, 0.08, 0.10) * ws.y +
          vec3(0.02, 0.78, 0.35) * ws.z +
          vec3(0.03, 0.56, 1.06) * ws.w
        ) / wSum;
        float maxVein = max(max(w.x, w.y), max(w.z, w.w));

        float fresnel = pow(1.0 - max(dot(normalize(vFastDarkNormal), normalize(vFastDarkView)), 0.0), 2.7);
        vec3 rimTone = mix(vec3(0.65, 0.55, 0.98), vec3(0.38, 0.65, 0.98), clamp((vFastDarkPos.y + 1.1) / 2.2, 0.0, 1.0));
        rimTone = mix(rimTone, uTintColor, uTintStrength * 0.8);

        vec3 apGlow = vec3(0.0);
        if (uPulseProgress < 1.5) {
          float apDist = length(vFastDarkPos - uClickOrigin);
          float apRing = exp(-pow((apDist - uPulseProgress * 2.55) * 4.8, 2.0));
          float apEnv = smoothstep(0.0, 0.06, uPulseProgress) * (1.0 - smoothstep(0.68, 1.42, uPulseProgress));
          apGlow = mix(uPulseAccent, vec3(1.0), 0.42) * apRing * apEnv * 1.15;
        }

        totalEmissiveRadiance += rimTone * fresnel * (0.56 + uTintStrength * 0.22) + veinCol * maxVein * 1.18 + apGlow;`
      );
  };

  material.customProgramCacheKey = () => "medglass-fast-dark-glass-v1";
  return material;
}

function buildSculptedBrainFromGltf(
  root: THREE.Object3D,
  material: THREE.Material
): { group: THREE.Group; mesh: THREE.Mesh | null } {
  root.updateMatrixWorld(true);

  let sourceMesh: THREE.Mesh | null = null;
  root.traverse((obj) => {
    if (!sourceMesh && obj instanceof THREE.Mesh && obj.geometry) {
      sourceMesh = obj;
    }
  });

  const wrapper = new THREE.Group();
  if (!sourceMesh) return { group: wrapper, mesh: null };

  const foundMesh = sourceMesh as THREE.Mesh;
  const geom = foundMesh.geometry;

  // KHR_mesh_quantization stores normalized Int16 positions in [-1, 1] and places
  // the 1.398x world scale on the glTF node. Materialize Float32 world-space
  // positions once (~2ms) so the mesh renders at its full commanding radius-1.48
  // scale and shaders receive exact [-1.48, 1.48] coordinates with zero clamping.
  const posAttr = geom.getAttribute("position");
  if (posAttr) {
    const count = posAttr.count;
    const f32 = new Float32Array(count * 3);
    const mat = foundMesh.matrixWorld;
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(posAttr, i).applyMatrix4(mat);
      f32[i * 3] = v.x;
      f32[i * 3 + 1] = v.y;
      f32[i * 3 + 2] = v.z;
    }
    geom.setAttribute("position", new THREE.BufferAttribute(f32, 3));
  }

  if (!geom.getAttribute("normal")) {
    geom.computeVertexNormals();
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();

  // Dispose unused default GLB material before swapping to our custom glass shader material
  if (Array.isArray(foundMesh.material)) {
    foundMesh.material.forEach((m) => m.dispose());
  } else {
    foundMesh.material?.dispose();
  }

  const brainMesh = new THREE.Mesh(geom, material);

  const orientedPivot = new THREE.Group();
  orientedPivot.add(brainMesh);
  orientedPivot.rotation.y = -Math.PI * 0.33;
  orientedPivot.rotation.x = 0.05;

  wrapper.add(orientedPivot);
  return { group: wrapper, mesh: brainMesh };
}

function computeSpotlightGeometry(
  placeholderEl: HTMLDivElement
): SpotlightGeometry {
  const rect = placeholderEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isMobile = vw < 640;

  const spotlightSize = isMobile
    ? Math.min(194, Math.max(148, Math.round(vh * 0.235)))
    : Math.min(268, Math.max(204, Math.round(vh * 0.3)));

  const spotlightTop = isMobile
    ? Math.max(8, Math.round(vh * 0.012))
    : Math.max(12, Math.min(26, Math.round((vh - spotlightSize - 500) * 0.38)));

  const heroCenterX = rect.left + rect.width / 2;
  const heroCenterY = rect.top + rect.height / 2;
  const targetCenterX = vw / 2;
  const targetCenterY = spotlightTop + spotlightSize / 2;

  return {
    heroLeft: rect.left,
    heroTop: rect.top,
    heroSize: rect.width,
    dx: targetCenterX - heroCenterX,
    dy: targetCenterY - heroCenterY,
    scale: spotlightSize / Math.max(1, rect.width),
    spotlightSize,
    spotlightTop,
  };
}

interface HeroPearlGlassCenterpieceProps {
  className?: string;
}

/**
 * Clean, Unobstructed 3D Sculpted Glass Brain with "Neural Spotlight" Focus Mode:
 * - Zero floating hotspot dots — pure sculptural glass brain with 360° drag-to-rotate.
 * - Tapping/clicking directly on the 3D brain (ignoring drags) smoothly elevates & centers
 *   the live WebGL brain via GPU-composited FLIP transforms above a full-screen 18px frosted
 *   blurred backdrop, auto-straightens the brain to an iconic front-3/4 angle with a luminous
 *   neural pulse ripple, and reveals a Liquid Glass Spotlight Card with 12 Module 103
 *   High-Yield Pearls paired with tricky 2nd-order Clinical Twist MCQs.
 */
export function HeroPearlGlassCenterpiece({
  className = "",
}: HeroPearlGlassCenterpieceProps) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const [focusPhase, setFocusPhase] = useState<FocusPhase>("idle");
  const [elevatedActive, setElevatedActive] = useState<boolean>(false);
  const [spotlightGeo, setSpotlightGeo] = useState<SpotlightGeometry | null>(
    null
  );
  const [pearlIndex, setPearlIndex] = useState<number>(0);
  const [answersByPearlId, setAnswersByPearlId] = useState<
    Record<string, number>
  >({});

  const placeholderRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const brainApiRef = useRef<BrainApiHandle | null>(null);
  const focusPhaseRef = useRef<FocusPhase>("idle");
  const pearlIndexRef = useRef<number>(0);
  const hasOpenedOnceRef = useRef<boolean>(false);
  const closeTimerRef = useRef<number | null>(null);
  const openRafARef = useRef<number | null>(null);
  const openRafBRef = useRef<number | null>(null);

  focusPhaseRef.current = focusPhase;
  pearlIndexRef.current = pearlIndex;

  useEffect(() => {
    setMounted(true);
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (openRafARef.current !== null) {
        cancelAnimationFrame(openRafARef.current);
      }
      if (openRafBRef.current !== null) {
        cancelAnimationFrame(openRafBRef.current);
      }
    };
  }, []);

  const activePearl = NEURAL_SPOTLIGHT_PEARLS[pearlIndex];
  const activeAccent = SUBJECT_ACCENTS[activePearl.subjectId];
  const selectedOption = answersByPearlId[activePearl.id] ?? null;
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === activePearl.mcq.correctIndex;
  const isSpotlightVisible = focusPhase === "open";
  const isElevated = focusPhase !== "idle" && spotlightGeo !== null;

  const openSpotlight = useCallback((originLocal?: THREE.Vector3) => {
    const placeholder = placeholderRef.current;
    if (!placeholder) return;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openRafARef.current !== null) {
      cancelAnimationFrame(openRafARef.current);
      openRafARef.current = null;
    }
    if (openRafBRef.current !== null) {
      cancelAnimationFrame(openRafBRef.current);
      openRafBRef.current = null;
    }

    const wasIdle = focusPhaseRef.current === "idle";
    const nextIdx = hasOpenedOnceRef.current
      ? (pearlIndexRef.current + 1) % NEURAL_SPOTLIGHT_PEARLS.length
      : 0;
    hasOpenedOnceRef.current = true;
    pearlIndexRef.current = nextIdx;
    setPearlIndex(nextIdx);

    const geo = computeSpotlightGeometry(placeholder);
    setSpotlightGeo(geo);
    setFocusPhase("open");

    const nextPearl = NEURAL_SPOTLIGHT_PEARLS[nextIdx];
    brainApiRef.current?.enterSpotlight(nextPearl, originLocal);

    if (wasIdle) {
      setElevatedActive(false);
      openRafARef.current = requestAnimationFrame(() => {
        openRafBRef.current = requestAnimationFrame(() => {
          setElevatedActive(true);
        });
      });
    } else {
      setElevatedActive(true);
    }
  }, []);

  const closeSpotlight = useCallback(() => {
    if (focusPhaseRef.current !== "open") return;

    if (openRafARef.current !== null) {
      cancelAnimationFrame(openRafARef.current);
      openRafARef.current = null;
    }
    if (openRafBRef.current !== null) {
      cancelAnimationFrame(openRafBRef.current);
      openRafBRef.current = null;
    }

    const placeholder = placeholderRef.current;
    if (placeholder) {
      setSpotlightGeo(computeSpotlightGeometry(placeholder));
    }

    setFocusPhase("closing");
    setElevatedActive(false);
    brainApiRef.current?.exitSpotlight();

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setFocusPhase("idle");
      setSpotlightGeo(null);
    }, FLIP_CLOSE_DURATION_MS);
  }, []);

  const stepPearl = useCallback(
    (delta: number, originLocal?: THREE.Vector3) => {
      const total = NEURAL_SPOTLIGHT_PEARLS.length;
      const nextIdx = (pearlIndexRef.current + delta + total) % total;
      pearlIndexRef.current = nextIdx;
      setPearlIndex(nextIdx);
      brainApiRef.current?.pulseForPearl(
        NEURAL_SPOTLIGHT_PEARLS[nextIdx],
        originLocal
      );
    },
    []
  );

  const jumpToPearl = useCallback((idx: number) => {
    if (idx === pearlIndexRef.current) return;
    pearlIndexRef.current = idx;
    setPearlIndex(idx);
    brainApiRef.current?.pulseForPearl(NEURAL_SPOTLIGHT_PEARLS[idx]);
  }, []);

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      const pearl = NEURAL_SPOTLIGHT_PEARLS[pearlIndexRef.current];
      setAnswersByPearlId((prev) => ({
        ...prev,
        [pearl.id]: optionIdx,
      }));
    },
    []
  );

  const handleResetCurrentMcq = useCallback(() => {
    const pearl = NEURAL_SPOTLIGHT_PEARLS[pearlIndexRef.current];
    setAnswersByPearlId((prev) => {
      const next = { ...prev };
      delete next[pearl.id];
      return next;
    });
  }, []);

  // Lock page scroll (with scrollbar width compensation to prevent background shift)
  useEffect(() => {
    if (focusPhase === "idle") return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [focusPhase]);

  // Keep spotlight geometry aligned on viewport resize while open/closing
  useEffect(() => {
    if (focusPhase === "idle") return;
    const onResize = () => {
      if (placeholderRef.current) {
        setSpotlightGeo(computeSpotlightGeometry(placeholderRef.current));
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [focusPhase]);

  // Keyboard navigation: Escape dismisses, Left/Right arrows cycle pearls
  useEffect(() => {
    if (focusPhase !== "open") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSpotlight();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepPearl(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPearl(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusPhase, closeSpotlight, stepPearl]);

  // Three.js WebGL Sculpted Glass Brain scene (zero hotspots, locked 60fps)
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = true;
    let rafId: number | null = null;
    let isDark = document.documentElement.classList.contains("dark");
    let hasPaintedFirstBrainFrame = false;
    let isModelReady = false;
    let isLightEnvReady = false;
    let tapRecoil = 0;
    let brainGroup: THREE.Group | null = null;
    let brainMesh: THREE.Mesh | null = null;
    let lightHdriTexture: THREE.DataTexture | null = null;
    let mobileMeshSwapStarted = false;

    // Lightweight 1.2s live FPS monitor (auto-downshifts high -> fast if < 35fps)
    let fpsMonitorDone = false;
    let fpsFrameCount = 0;
    let fpsAccumMs = 0;

    // Shortest-path spherical camera straightening & subject rim tint targets
    let isStraighteningCamera = false;
    let targetTintStrength = 0;
    let currentTintStrength = 0;
    const targetTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");
    const currentTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");
    const defaultDarkSapphire = new THREE.Color(0x60a5fa);
    const defaultLightSapphire = new THREE.Color(0x38bdf8);
    const defaultOrchid = new THREE.Color(0xa78bfa);

    let pulseElapsed = 99;
    const PULSE_DURATION = 1.05;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    // Adaptive GPU/hardware tier: low/mid mobile starts in Single-Pass Fast Glass Mode;
    // Desktop & flagship devices start in Full High-Fidelity Mode (protected by 1.2s FPS monitor).
    let performanceTier: PerformanceTier = detectInitialPerformanceTier(
      renderer.getContext()
    );

    const getTargetDpr = () => {
      const rawDpr = window.devicePixelRatio || 1;
      if (performanceTier === "fast") {
        return Math.min(rawDpr, 1.25);
      }
      const isMobile =
        window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches;
      return Math.min(rawDpr, isMobile ? 2 : 2.5);
    };

    renderer.setPixelRatio(getTargetDpr());
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.16 : 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className =
      "block h-full w-full cursor-pointer active:cursor-grabbing";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkEnvRT = createDarkModeStudioEnv(renderer);
    let lightFallbackEnvRT: THREE.WebGLRenderTarget | null =
      performanceTier === "fast" ? createLightModeStudioEnv(renderer) : null;
    if (performanceTier === "fast") {
      isLightEnvReady = true;
    }

    const getLightEnvTexture = (): THREE.Texture | null => {
      if (performanceTier === "high" && lightHdriTexture) {
        return lightHdriTexture;
      }
      if (!lightFallbackEnvRT) {
        lightFallbackEnvRT = createLightModeStudioEnv(renderer);
      }
      return lightFallbackEnvRT.texture;
    };

    const getEnvTexture = (dark: boolean): THREE.Texture | null =>
      dark ? darkEnvRT.texture : getLightEnvTexture();

    scene.environment = getEnvTexture(isDark);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.04, 5.1);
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

    // Lazily instantiated Single-Pass Fast Glass materials (share uniforms for seamless live tier switch)
    let fastLightMaterial: THREE.MeshPhysicalMaterial | null = null;
    let fastDarkMaterial: THREE.MeshPhysicalMaterial | null = null;

    const getActiveMaterial = (dark: boolean): THREE.MeshPhysicalMaterial => {
      if (performanceTier === "fast") {
        if (dark) {
          if (!fastDarkMaterial) {
            fastDarkMaterial = createFastDarkGlassMaterial(darkBrainUniforms);
          }
          return fastDarkMaterial;
        }
        if (!fastLightMaterial) {
          fastLightMaterial = createFastLightGlassMaterial(lightPearlUniforms);
        }
        return fastLightMaterial;
      }
      return dark ? darkBrainMaterial : lightPearlMaterial;
    };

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
      isStraighteningCamera = false;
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

    const defaultPulseOrigin = new THREE.Vector3(0.25, 0.18, 1.32);

    // Imperative bridge for Focus Mode & Pearl cycling
    brainApiRef.current = {
      enterSpotlight: (
        pearl: NeuralSpotlightPearl,
        originLocal?: THREE.Vector3
      ) => {
        const accent = SUBJECT_ACCENTS[pearl.subjectId];
        targetTintColor.set(isDark ? accent.accentHex : accent.lightAccentHex);
        targetTintStrength = 0.62;
        controls.autoRotate = false;
        isStraighteningCamera = true;
        firePulseWave(originLocal ?? defaultPulseOrigin, accent.accentHex);
        startLoop();
      },
      pulseForPearl: (
        pearl: NeuralSpotlightPearl,
        originLocal?: THREE.Vector3
      ) => {
        const accent = SUBJECT_ACCENTS[pearl.subjectId];
        targetTintColor.set(isDark ? accent.accentHex : accent.lightAccentHex);
        targetTintStrength = 0.62;
        firePulseWave(originLocal ?? defaultPulseOrigin, accent.accentHex);
      },
      exitSpotlight: () => {
        targetTintStrength = 0;
        isStraighteningCamera = false;
        controls.autoRotate = !reducedMotion;
      },
    };

    const syncThemeVisuals = (dark: boolean) => {
      scene.environment = getEnvTexture(dark);
      renderer.toneMappingExposure = dark ? 1.16 : 1.08;

      hemiLight.color.setHex(dark ? 0x60a5fa : 0xf8faff);
      hemiLight.groundColor.setHex(dark ? 0x142442 : 0x7f92b0);
      hemiLight.intensity = dark ? 0.54 : 0.85;

      keyLight.intensity = dark ? 1.65 : 1.75;
      rimSapphire.intensity = dark ? 1.85 : 0.9;
      rimOrchid.intensity = dark ? 1.65 : 0.78;
      lowerFill.color.setHex(dark ? 0x60a5fa : 0xd9e2f0);
      lowerFill.intensity = 0.55;

      if (focusPhaseRef.current === "open") {
        const currentPearl = NEURAL_SPOTLIGHT_PEARLS[pearlIndexRef.current];
        const accent = SUBJECT_ACCENTS[currentPearl.subjectId];
        targetTintColor.set(dark ? accent.accentHex : accent.lightAccentHex);
      }

      if (brainMesh) {
        brainMesh.material = getActiveMaterial(dark);
      }
    };

    // Clean click-vs-drag detection on canvas:
    // Dragging rotates 360° smoothly; tapping directly on the brain opens Focus Mode
    // (or pulses & advances pearl when already inside Focus Mode).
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
      if (dist > 7 || dt > 380) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      pointerRaycaster.setFromCamera(pointerNdc, camera);
      const hits = pointerRaycaster.intersectObject(brainMesh, false);

      if (hits.length > 0) {
        const invMat = new THREE.Matrix4()
          .copy(brainMesh.matrixWorld)
          .invert();
        const localHit = hits[0].point.clone().applyMatrix4(invMat);

        if (focusPhaseRef.current === "open") {
          stepPearl(1, localHit);
        } else {
          openSpotlight(localHit);
        }
      } else if (focusPhaseRef.current === "open") {
        // Clicking the transparent corner around the elevated brain dismisses Focus Mode
        closeSpotlight();
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const maybeRevealFirstFrame = () => {
      if (disposed || hasPaintedFirstBrainFrame || !isModelReady) return;
      // In Light Mode, wait for the preloaded local studio.hdr so the very first
      // revealed WebGL frame has 100% rich original studio glass reflections (zero flash).
      if (!isDark && !isLightEnvReady) return;
      controls.update();
      renderer.render(scene, camera);
      hasPaintedFirstBrainFrame = true;
      setIsLoading(false);
      startLoop();
    };

    const rgbeLoader = new RGBELoader();
    if (performanceTier === "high") {
      rgbeLoader.load(
        STUDIO_HDRI_URL,
        (hdrTexture) => {
          if (disposed) {
            hdrTexture.dispose();
            return;
          }
          hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
          lightHdriTexture = hdrTexture;
          isLightEnvReady = true;
          if (!isDark && performanceTier === "high") {
            scene.environment = lightHdriTexture;
          }
          maybeRevealFirstFrame();
        },
        undefined,
        () => {
          if (disposed) return;
          if (!lightFallbackEnvRT) {
            lightFallbackEnvRT = createLightModeStudioEnv(renderer);
          }
          isLightEnvReady = true;
          if (!isDark) {
            scene.environment = lightFallbackEnvRT.texture;
          }
          maybeRevealFirstFrame();
        }
      );
    }

    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);

    const initialModelUrl =
      performanceTier === "fast" ? BRAIN_MOBILE_MODEL_URL : BRAIN_MODEL_URL;

    gltfLoader.load(
      initialModelUrl,
      (gltf) => {
        if (disposed) return;
        const activeMaterial = getActiveMaterial(isDark);
        const built = buildSculptedBrainFromGltf(gltf.scene, activeMaterial);
        brainGroup = built.group;
        brainMesh = built.mesh;
        floatGroup.scale.setScalar(1);
        floatGroup.add(built.group);
        isModelReady = true;
        maybeRevealFirstFrame();
      },
      undefined,
      () => {
        // Keep the crisp static poster visible if WebGL model load ever fails
      }
    );

    const downgradeToFastGlassMode = () => {
      if (disposed || performanceTier === "fast") return;
      performanceTier = "fast";
      fpsMonitorDone = true;

      // Immediately cap DPR to 1.25 and swap to Single-Pass Fast Glass shader
      renderer.setPixelRatio(getTargetDpr());
      if (focusPhaseRef.current === "idle") {
        resize();
      }
      if (!isDark) {
        scene.environment = getLightEnvTexture();
      }
      if (brainMesh) {
        brainMesh.material = getActiveMaterial(isDark);
      }

      // Hot-swap geometry in-place to the lightweight 56k-tri mobile mesh for locked 60fps
      if (!mobileMeshSwapStarted && brainMesh) {
        mobileMeshSwapStarted = true;
        gltfLoader.load(
          BRAIN_MOBILE_MODEL_URL,
          (gltf) => {
            if (disposed || !brainMesh) return;
            const built = buildSculptedBrainFromGltf(
              gltf.scene,
              getActiveMaterial(isDark)
            );
            if (built.mesh?.geometry) {
              const oldGeom = brainMesh.geometry;
              brainMesh.geometry = built.mesh.geometry;
              oldGeom?.dispose();
            }
          },
          undefined,
          () => {
            // Fast shader + 1.25 DPR already active even if swap fails
          }
        );
      }
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        syncThemeVisuals(isDark);
        maybeRevealFirstFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    function resize() {
      if (disposed) return;
      // Avoid resizing the WebGL backing buffer while GPU-transform FLIP is active
      if (focusPhaseRef.current !== "idle") return;
      const rect = container!.getBoundingClientRect();
      const stageWidth = Math.max(200, Math.floor(rect.width));
      const stageHeight = Math.max(200, Math.floor(rect.height));
      camera.aspect = stageWidth / stageHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getTargetDpr());
      renderer.setSize(stageWidth, stageHeight, false);
    }
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startLoop() {
      if (
        rafId === null &&
        (isVisible || focusPhaseRef.current !== "idle") &&
        !document.hidden &&
        !disposed
      ) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    }

    // Completely pause WebGL animation/rendering whenever scrolled offscreen,
    // freeing 100% of mobile GPU while browsing the rest of the page.
    const observedHeroEl = placeholderRef.current ?? container;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else if (focusPhaseRef.current === "idle") {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(observedHeroEl);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Pre-allocated helpers for zero per-frame GC pressure
    const tmpRimColor = new THREE.Color();
    const tmpSpherical = new THREE.Spherical();

    const startTime = performance.now();
    let lastFrameTime = startTime;

    const animate = (now: number) => {
      if (
        disposed ||
        (!isVisible && focusPhaseRef.current === "idle") ||
        document.hidden
      ) {
        rafId = null;
        return;
      }

      const rawDtMs = now - lastFrameTime;
      const dt = Math.min(rawDtMs * 0.001, 0.05);
      lastFrameTime = now;
      const t = (now - startTime) * 0.001;

      // Lightweight 1.2s live FPS monitor: auto-switches to Fast Glass Mode if FPS < 35fps
      if (
        performanceTier === "high" &&
        !fpsMonitorDone &&
        hasPaintedFirstBrainFrame &&
        rawDtMs > 0 &&
        rawDtMs < 250
      ) {
        fpsFrameCount += 1;
        fpsAccumMs += rawDtMs;
        if (fpsAccumMs >= 1200) {
          fpsMonitorDone = true;
          const avgFps = (fpsFrameCount * 1000) / fpsAccumMs;
          if (avgFps < 35) {
            downgradeToFastGlassMode();
          }
        }
      }

      lightPearlUniforms.uTime.value = t;
      darkBrainUniforms.uTime.value = t;

      // Advance GPU-light Action Potential neural pulse ripple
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
      tmpRimColor
        .copy(baseRim)
        .lerp(currentTintColor, currentTintStrength * 0.85);
      rimSapphire.color.copy(tmpRimColor);
      rimOrchid.color
        .copy(defaultOrchid)
        .lerp(currentTintColor, currentTintStrength * 0.65);

      // Shortest-path spherical auto-straightening to clean iconic front-3/4 angle
      if (isStraighteningCamera) {
        tmpSpherical.setFromVector3(camera.position);
        const deltaTheta = Math.atan2(
          Math.sin(SPOTLIGHT_CAM_THETA - tmpSpherical.theta),
          Math.cos(SPOTLIGHT_CAM_THETA - tmpSpherical.theta)
        );
        const deltaPhi = SPOTLIGHT_CAM_PHI - tmpSpherical.phi;
        const alpha = 1 - Math.exp(-dt * 6.4);

        tmpSpherical.theta += deltaTheta * alpha;
        tmpSpherical.phi = THREE.MathUtils.clamp(
          tmpSpherical.phi + deltaPhi * alpha,
          0.12,
          Math.PI - 0.12
        );
        tmpSpherical.radius = orbitRadius;
        camera.position.setFromSpherical(tmpSpherical);
        camera.lookAt(0, 0, 0);

        if (Math.abs(deltaTheta) < 0.008 && Math.abs(deltaPhi) < 0.008) {
          tmpSpherical.set(orbitRadius, SPOTLIGHT_CAM_PHI, SPOTLIGHT_CAM_THETA);
          camera.position.setFromSpherical(tmpSpherical);
          camera.lookAt(0, 0, 0);
          isStraighteningCamera = false;
        }
      }

      // Subtle tactile recoil spring on brain tap
      if (tapRecoil > 0.001) {
        tapRecoil *= Math.exp(-dt * 11);
      } else {
        tapRecoil = 0;
      }

      const scaleWithRecoil = 1 - tapRecoil * 0.025;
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
      renderer.render(scene, camera);
      if (brainMesh && !hasPaintedFirstBrainFrame) {
        hasPaintedFirstBrainFrame = true;
        setIsLoading(false);
      }
      rafId = requestAnimationFrame(animate);
    };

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
      darkEnvRT.dispose();
      lightFallbackEnvRT?.dispose();
      lightHdriTexture?.dispose();

      if (brainGroup) {
        brainGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
      }
      lightPearlMaterial.dispose();
      darkBrainMaterial.dispose();
      fastLightMaterial?.dispose();
      fastDarkMaterial?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [openSpotlight, closeSpotlight, stepPearl]);

  // Dynamic background aura tinted smoothly with active pearl's discipline when focused
  const auraLightRgb = isSpotlightVisible
    ? activeAccent.lightAccentRgb
    : "147, 197, 253";
  const auraDarkRgb = isSpotlightVisible ? activeAccent.accentRgb : "96, 165, 250";

  // GPU-composited FLIP style for elevating the live WebGL brain without resizing
  const elevatedWrapperStyle: React.CSSProperties | undefined =
    isElevated && spotlightGeo
      ? {
          position: "fixed",
          left: `${spotlightGeo.heroLeft}px`,
          top: `${spotlightGeo.heroTop}px`,
          width: `${spotlightGeo.heroSize}px`,
          height: `${spotlightGeo.heroSize}px`,
          zIndex: 70,
          transformOrigin: "center center",
          transform: elevatedActive
            ? `translate3d(${spotlightGeo.dx.toFixed(1)}px, ${spotlightGeo.dy.toFixed(1)}px, 0) scale(${spotlightGeo.scale.toFixed(4)})`
            : "translate3d(0px, 0px, 0) scale(1)",
          transition: "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }
      : undefined;

  const cardTopOffset = spotlightGeo
    ? spotlightGeo.spotlightTop + spotlightGeo.spotlightSize + 4
    : 256;

  return (
    <div
      data-hero-sculpture="brain"
      className={`flex flex-col items-center ${className}`}
    >
      {/* Fixed-footprint Hero Placeholder (prevents any layout shift when Brain elevates) */}
      <div
        ref={placeholderRef}
        className="relative mx-auto aspect-square w-[240px] select-none sm:w-[356px] lg:w-[476px] xl:w-[504px]"
      >
        {/* Live 3D Brain Stage — stays in Hero flow when idle, GPU-elevates above spotlight backdrop when focused */}
        <div
          style={elevatedWrapperStyle}
          className="relative h-full w-full select-none"
        >
          {/* Dynamic subtle CSS radial-gradient aura behind canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 rounded-full transition-all duration-500 dark:hidden"
            style={{
              background: `radial-gradient(circle at 50% 48%, rgba(${auraLightRgb}, ${
                isSpotlightVisible ? 0.24 : 0.14
              }) 0%, rgba(196, 181, 253, 0.09) 36%, transparent 66%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 hidden rounded-full transition-all duration-500 dark:block"
            style={{
              background: `radial-gradient(circle at 50% 48%, rgba(${auraDarkRgb}, ${
                isSpotlightVisible ? 0.30 : 0.18
              }) 0%, rgba(167, 139, 250, 0.11) 38%, transparent 66%)`,
            }}
          />

          {/* Soft floating elliptical contact shadow underneath (visible immediately at 0ms) */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[18%] bottom-1 left-[18%] h-7 rounded-full transition-opacity duration-300"
            style={{ opacity: isSpotlightVisible ? 0.35 : 1 }}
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
                background: `radial-gradient(ellipse at center, rgba(${auraDarkRgb}, 0.22) 0%, rgba(167, 139, 250, 0.08) 48%, transparent 74%)`,
              }}
            />
          </div>

          {/* Zero-Delay Instant Poster (Apple.com Technique): visible on First Paint, fades out smoothly over 250ms once first WebGL frame paints */}
          <div
            aria-hidden={!isLoading}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-[250ms] ease-out ${
              isLoading ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={BRAIN_POSTER_LIGHT_URL}
              alt="Interactive 3D Liquid Glass Brain"
              fill
              priority
              fetchPriority="high"
              unoptimized
              sizes="(max-width: 640px) 240px, (max-width: 1024px) 356px, 504px"
              className="h-full w-full object-contain select-none dark:hidden"
            />
            <Image
              src={BRAIN_POSTER_DARK_URL}
              alt="Interactive 3D Liquid Glass Brain"
              fill
              priority
              fetchPriority="high"
              unoptimized
              sizes="(max-width: 640px) 240px, (max-width: 1024px) 356px, 504px"
              className="hidden h-full w-full object-contain select-none dark:block"
            />
          </div>

          {/* WebGL Canvas Mount — crossfades in cleanly over 250ms the instant the first frame renders */}
          <div
            ref={stageRef}
            className={`relative h-full w-full transition-opacity duration-[250ms] ease-out ${
              isLoading ? "opacity-0" : "opacity-100"
            }`}
          />
        </div>
      </div>

      {/* Clean Interactive Hint Pill below the Hero Brain (zero colored hotspot dots) */}
      <div className="mt-1.5 flex w-full max-w-[360px] justify-center sm:mt-2 sm:max-w-[430px]">
        <div
          className={`liquid-pill inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-slate-700 transition-opacity duration-200 sm:text-[11.5px] dark:text-slate-200 ${
            isSpotlightVisible ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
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
            disabled={isLoading}
            onClick={() => openSpotlight()}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-violet-700 transition-opacity hover:opacity-80 disabled:opacity-50 dark:text-violet-300"
          >
            <Sparkles className="h-3 w-3" />
            <span>Tap brain for Neural Spotlight</span>
          </button>
        </div>
      </div>

      {/* ==================== CINEMATIC NEURAL SPOTLIGHT FOCUS OVERLAY (PORTAL) ==================== */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isSpotlightVisible && (
              <motion.div
                key="neural-spotlight-overlay"
                role="dialog"
                aria-modal="true"
                aria-label={`Neural Spotlight: ${activePearl.title}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                onClick={closeSpotlight}
                className="fixed inset-0 z-[60] flex flex-col items-center px-3.5 pb-4 sm:px-6 sm:pb-6"
                style={{
                  WebkitBackdropFilter: "blur(18px) saturate(165%)",
                  backdropFilter: "blur(18px) saturate(165%)",
                }}
              >
                {/* Light & Dark Soft Frosted Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-slate-100/66 dark:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden bg-[#050914]/76 dark:block"
                />

                {/* Subtle Spotlight Halo behind the elevated 3D brain */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[520px] -translate-x-1/2 rounded-full transition-colors duration-500 dark:hidden"
                  style={{
                    background: `radial-gradient(ellipse at 50% 34%, rgba(${activeAccent.lightAccentRgb}, 0.22) 0%, transparent 70%)`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-1/2 hidden h-[340px] w-[520px] -translate-x-1/2 rounded-full transition-colors duration-500 dark:block"
                  style={{
                    background: `radial-gradient(ellipse at 50% 34%, rgba(${activeAccent.accentRgb}, 0.24) 0%, transparent 70%)`,
                  }}
                />

                {/* Spotlight Card Slot positioned cleanly beneath the elevated 3D brain */}
                <div
                  className="relative z-[65] flex w-full max-w-[580px] flex-1 flex-col items-center"
                  style={{
                    paddingTop: `${cardTopOffset}px`,
                    minHeight: 0,
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 22, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 14, scale: 0.97 }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                      delay: 0.06,
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      maxHeight: `calc(100dvh - ${cardTopOffset + 16}px)`,
                      boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 24px 60px -16px rgba(${activeAccent.accentRgb}, 0.28), 0 12px 32px rgba(15, 23, 42, 0.16)`,
                    }}
                    className="glass-scroll flex w-full flex-col overflow-y-auto overscroll-contain rounded-[28px] border border-white/65 bg-white/84 p-4 sm:p-5 dark:border-white/14 dark:bg-[#0B1222]/86"
                  >
                    {/* Card Header: Subject Pill, Title, Prev/Next & Clean Close X */}
                    <div className="flex items-start justify-between gap-2.5 border-b border-slate-900/8 pb-3 dark:border-white/10">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase dark:hidden"
                            style={{
                              backgroundColor: `rgba(${activeAccent.lightAccentRgb}, 0.12)`,
                              color: activeAccent.lightAccentHex,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor: activeAccent.lightAccentHex,
                              }}
                            />
                            {activePearl.subjectName}
                          </span>
                          <span
                            className="hidden items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase dark:inline-flex"
                            style={{
                              backgroundColor: `rgba(${activeAccent.accentRgb}, 0.16)`,
                              color: activeAccent.accentHex,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor: activeAccent.accentHex,
                              }}
                            />
                            {activePearl.subjectName}
                          </span>
                          <span className="tabular-nums text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Pearl {pearlIndex + 1} /{" "}
                            {NEURAL_SPOTLIGHT_PEARLS.length}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-serif text-[23px] leading-tight tracking-tight text-slate-950 sm:text-[26px] dark:text-white">
                          {activePearl.title}
                        </h2>
                      </div>

                      {/* Navigation + Close Controls */}
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stepPearl(-1)}
                          aria-label="Previous Module 103 pearl"
                          title="Previous Pearl (←)"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/80 text-slate-700 transition-colors hover:bg-white hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white/[0.15] dark:hover:text-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepPearl(1)}
                          aria-label="Next Module 103 pearl"
                          title="Next Pearl (→)"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-white/80 text-slate-700 transition-colors hover:bg-white hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white/[0.15] dark:hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={closeSpotlight}
                          aria-label="Close Neural Spotlight"
                          title="Close (Esc)"
                          className="ml-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-900/10 bg-slate-900/[0.06] text-slate-600 transition-colors hover:bg-slate-900/12 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.09] dark:text-slate-300 dark:hover:bg-white/[0.18] dark:hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Animated Pearl + Tricky MCQ Body */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePearl.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-3.5 space-y-3.5"
                      >
                        {/* 1. High-Yield Pearl Callout */}
                        <div
                          className="rounded-2xl border p-3 sm:p-3.5"
                          style={{
                            borderColor: `rgba(${activeAccent.accentRgb}, 0.28)`,
                            backgroundColor: `rgba(${activeAccent.accentRgb}, 0.08)`,
                          }}
                        >
                          <div className="flex items-center gap-1.5">
                            <Zap
                              className="h-3.5 w-3.5 shrink-0 dark:hidden"
                              style={{ color: activeAccent.lightAccentHex }}
                            />
                            <Zap
                              className="hidden h-3.5 w-3.5 shrink-0 dark:block"
                              style={{ color: activeAccent.accentHex }}
                            />
                            <span
                              className="text-[10.5px] font-bold tracking-wider uppercase dark:hidden"
                              style={{ color: activeAccent.lightAccentHex }}
                            >
                              High-Yield Pearl
                            </span>
                            <span
                              className="hidden text-[10.5px] font-bold tracking-wider uppercase dark:inline"
                              style={{ color: activeAccent.accentHex }}
                            >
                              High-Yield Pearl
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-slate-800 sm:text-[13.5px] dark:text-slate-100">
                            {activePearl.pearl}
                          </p>
                        </div>

                        {/* 2. Tricky 2nd-Order Clinical Twist MCQ */}
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/12 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-rose-700 uppercase dark:text-rose-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                Tricky Clinical Twist
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {activePearl.twistLabel}
                              </span>
                            </div>

                            {hasAnswered && (
                              <button
                                type="button"
                                onClick={handleResetCurrentMcq}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-900/10 bg-white/75 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300 dark:hover:text-white"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Retry
                              </button>
                            )}
                          </div>

                          <p className="mt-2 text-[13.5px] leading-relaxed font-semibold text-slate-950 sm:text-[14px] dark:text-white">
                            {activePearl.mcq.stem}
                          </p>

                          {/* 4 Interactive Options (A-D) — zero nested backdrop-filter */}
                          <div className="mt-2.5 space-y-1.5">
                            {activePearl.mcq.options.map((option, idx) => {
                              const letter = String.fromCharCode(65 + idx);
                              const isSelectedOpt = selectedOption === idx;
                              const isCorrectOpt =
                                idx === activePearl.mcq.correctIndex;

                              let optionClass =
                                "border-slate-900/10 bg-white/78 text-slate-800 hover:border-slate-900/22 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-white/22 dark:hover:bg-white/[0.10]";

                              if (hasAnswered) {
                                if (isCorrectOpt) {
                                  optionClass =
                                    "border-emerald-500/50 bg-emerald-500/14 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/16 dark:text-emerald-100";
                                } else if (isSelectedOpt && !isCorrectOpt) {
                                  optionClass =
                                    "border-rose-500/50 bg-rose-500/14 text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/16 dark:text-rose-100";
                                } else {
                                  optionClass =
                                    "border-slate-900/6 bg-white/45 text-slate-500 opacity-65 dark:border-white/6 dark:bg-white/[0.025] dark:text-slate-400";
                                }
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleSelectOption(idx)}
                                  className={`flex min-h-[44px] w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[12.5px] leading-snug transition-colors sm:text-[13px] ${optionClass}`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ${
                                      hasAnswered && isCorrectOpt
                                        ? "bg-emerald-500 text-white"
                                        : hasAnswered &&
                                            isSelectedOpt &&
                                            !isCorrectOpt
                                          ? "bg-rose-500 text-white"
                                          : "bg-slate-900/8 text-slate-700 dark:bg-white/10 dark:text-slate-200"
                                    }`}
                                  >
                                    {letter}
                                  </span>
                                  <span className="flex-1">{option}</span>
                                  {hasAnswered && isCorrectOpt && (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                  )}
                                  {hasAnswered &&
                                    isSelectedOpt &&
                                    !isCorrectOpt && (
                                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Instant 2-Line Twist Explanation */}
                          <AnimatePresence initial={false}>
                            {hasAnswered && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div
                                  className={`mt-3 rounded-xl border p-3 text-[12px] leading-relaxed ${
                                    isCorrect
                                      ? "border-emerald-500/30 bg-emerald-500/[0.09] text-slate-800 dark:border-emerald-400/25 dark:bg-emerald-500/[0.11] dark:text-slate-100"
                                      : "border-rose-500/30 bg-rose-500/[0.08] text-slate-800 dark:border-rose-400/25 dark:bg-rose-500/[0.10] dark:text-slate-100"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`text-[11px] font-bold tracking-wide uppercase ${
                                        isCorrect
                                          ? "text-emerald-700 dark:text-emerald-300"
                                          : "text-rose-700 dark:text-rose-300"
                                      }`}
                                    >
                                      {isCorrect
                                        ? "Twist Mastered · Key "
                                        : "Caught by the Twist · Key "}
                                      {String.fromCharCode(
                                        65 + activePearl.mcq.correctIndex
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => stepPearl(1)}
                                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300"
                                    >
                                      <span>Next Pearl</span>
                                      <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <p className="mt-1">
                                    {activePearl.mcq.explanation}
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Footer: 12 Pearl Progress Dots + Keyboard Hint */}
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-900/8 pt-3 dark:border-white/10">
                      <div
                        aria-label="Select pearl"
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        {NEURAL_SPOTLIGHT_PEARLS.map((item, idx) => {
                          const accent = SUBJECT_ACCENTS[item.subjectId];
                          const isCurrent = idx === pearlIndex;
                          const answeredIdx = answersByPearlId[item.id];
                          const solvedCorrect =
                            answeredIdx === item.mcq.correctIndex;
                          const solvedWrong =
                            answeredIdx !== undefined && !solvedCorrect;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => jumpToPearl(idx)}
                              aria-label={`Pearl ${idx + 1}: ${item.title}`}
                              aria-current={isCurrent ? "true" : undefined}
                              title={`${idx + 1}. ${item.subjectName} — ${item.title}`}
                              className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                                isCurrent
                                  ? "w-5"
                                  : "w-2 opacity-60 hover:opacity-100"
                              }`}
                              style={{
                                backgroundColor: isCurrent
                                  ? accent.accentHex
                                  : solvedCorrect
                                    ? "#10B981"
                                    : solvedWrong
                                      ? "#F43F5E"
                                      : "rgba(148, 163, 184, 0.55)",
                              }}
                            />
                          );
                        })}
                      </div>

                      <span className="hidden text-[10.5px] font-medium text-slate-400 sm:inline dark:text-slate-500">
                        ← → navigate · ESC close
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
