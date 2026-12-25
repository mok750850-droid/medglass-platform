"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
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
const BRAIN_POSTER_LIGHT_URL = "/images/brain-poster-light.webp";
const BRAIN_POSTER_DARK_URL = "/images/brain-poster-dark.webp";
const STUDIO_ENV_RESOLUTION = 128;

// Iconic front-3/4 camera spherical angles (combined with orientedPivot.rotation.y = -0.33π)
const SPOTLIGHT_CAM_THETA = 0.14;
const SPOTLIGHT_CAM_PHI = Math.PI * 0.475;
const FLIP_CLOSE_DURATION_MS = 430;

interface LiquidGlassBrainUniforms {
  uTime: { value: number };
  uIsDark: { value: number };
  uStudioEnv: { value: THREE.CubeTexture };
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
 * Single-Frame Baked 128px Studio Lighting Environment (resolution=128, frames=1):
 * Renders a calibrated Apple-studio softbox rig ONCE into a hardware-mipmapped
 * CubeTexture on mount (zero per-frame updates, zero network .hdr waterfall).
 */
function bakeSingleFrameStudioEnv(
  renderer: THREE.WebGLRenderer,
  dark: boolean
): THREE.WebGLCubeRenderTarget {
  const supportsHalfFloatRT =
    renderer.extensions.has("EXT_color_buffer_half_float") ||
    renderer.extensions.has("EXT_color_buffer_float");

  const cubeRT = new THREE.WebGLCubeRenderTarget(STUDIO_ENV_RESOLUTION, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    type: supportsHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType,
  });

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

  if (dark) {
    // Sleek Smoked Obsidian Crystal Dark-Field Studio Rig (high contrast: dark void + crisp light strips)
    addPanel(
      new THREE.BoxGeometry(30, 30, 30),
      new THREE.Color(0x030610),
      [0, 0, 0],
      false,
      true
    );
    // Crisp overhead silver-white Apple softbox
    addPanel(
      new THREE.PlaneGeometry(11, 6.5),
      new THREE.Color(2.4, 2.55, 2.85),
      [0, 12.0, 2.4]
    );
    // Razor-sharp front-right vertical specular strip
    addPanel(
      new THREE.PlaneGeometry(2.1, 11.5),
      new THREE.Color(3.2, 3.35, 3.65),
      [8.8, 3.6, 7.2]
    );
    // Secondary front-left specular strip
    addPanel(
      new THREE.PlaneGeometry(1.7, 9.0),
      new THREE.Color(2.2, 2.35, 2.7),
      [-8.6, 4.8, 5.4]
    );
    // Restrained sapphire side accent card
    addPanel(
      new THREE.PlaneGeometry(5.5, 8.5),
      new THREE.Color(0x60a5fa).multiplyScalar(0.95),
      [-10.5, 0.8, 3.2]
    );
    // Restrained violet back-right rim card
    addPanel(
      new THREE.PlaneGeometry(5.5, 8.0),
      new THREE.Color(0xa78bfa).multiplyScalar(0.9),
      [9.8, -0.8, -5.6]
    );
    // Subtle deep cobalt lower bounce
    addPanel(
      new THREE.PlaneGeometry(12, 10),
      new THREE.Color(0.08, 0.15, 0.34),
      [0, -11.5, 2.6]
    );
  } else {
    // Luminous Frosted Pearl Crystal Studio Rig (balanced mid-silver cyclorama + crisp bright strips + slate contrast band)
    addPanel(
      new THREE.BoxGeometry(30, 30, 30),
      new THREE.Color(0xaec0d8),
      [0, 0, 0],
      false,
      true
    );
    // Overhead Apple-studio softbox for glassy crown sheen
    addPanel(
      new THREE.PlaneGeometry(14, 9),
      new THREE.Color(1.95, 2.02, 2.15),
      [0, 11.6, 2.2]
    );
    // Crisp front-right vertical specular strip
    addPanel(
      new THREE.PlaneGeometry(2.6, 12.0),
      new THREE.Color(2.6, 2.7, 2.88),
      [8.4, 3.8, 7.0]
    );
    // Secondary front-left specular strip
    addPanel(
      new THREE.PlaneGeometry(2.1, 10.0),
      new THREE.Color(2.05, 2.15, 2.35),
      [-8.2, 4.8, 5.6]
    );
    // Soft cool-sky studio bounce on left
    addPanel(
      new THREE.PlaneGeometry(7.5, 9.5),
      new THREE.Color(0x93c5fd).multiplyScalar(0.92),
      [-10.4, 0.8, 2.8]
    );
    // Soft pearlescent lavender bounce on back-right
    addPanel(
      new THREE.PlaneGeometry(7.5, 9.5),
      new THREE.Color(0xc4b5fd).multiplyScalar(0.88),
      [9.6, -0.6, -5.2]
    );
    // Cool-slate horizon contrast band so curved pearl gyri show sculpted glass depth
    addPanel(
      new THREE.PlaneGeometry(16.0, 5.2),
      new THREE.Color(0x475a78),
      [0, -1.6, -10.8]
    );
    // Soft silver-pearl lower bounce card
    addPanel(
      new THREE.PlaneGeometry(14, 12),
      new THREE.Color(0.75, 0.84, 0.96),
      [0, -11.4, 2.6]
    );
  }

  const prevToneMapping = renderer.toneMapping;
  const prevExposure = renderer.toneMappingExposure;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;

  const cubeCamera = new THREE.CubeCamera(0.1, 60, cubeRT);
  cubeCamera.update(renderer, studioScene);

  renderer.toneMapping = prevToneMapping;
  renderer.toneMappingExposure = prevExposure;

  tempGeoms.forEach((g) => g.dispose());
  tempMats.forEach((m) => m.dispose());

  return cubeRT;
}

/**
 * Single-Pass Apple Liquid Glass Fresnel + Studio Reflection Shader:
 * Replaces heavy double-render MeshPhysicalMaterial (transmission > 0) and
 * multi-light PBR uber-shaders with ONE ultra-fast GLSL ShaderMaterial tailored
 * for locked 60 FPS on low- and mid-range Android GPUs with zero quality loss:
 *  - Crisp procedural studio specular highlights + baked 128px cubemap reflections
 *  - High-contrast Schlick Fresnel crystal rim refraction & spectral iridescence
 *  - Single-pass IOR 1.45 internal translucent depth + frosted subsurface sheen
 *  - Dual-mode calibration: Light Mode (luminous frosted pearl crystal) &
 *    Dark Mode (sleek smoked obsidian crystal) inside one zero-recompile program
 *  - Crisp 4-subject luminous neural veins (Physiology violet, Anatomy crimson,
 *    Biochemistry emerald, Histology sky blue) + Action Potential tap ripple
 */
function createSinglePassLiquidGlassMaterial(
  initialStudioEnv: THREE.CubeTexture,
  initialIsDark: boolean
): {
  material: THREE.ShaderMaterial;
  uniforms: LiquidGlassBrainUniforms;
} {
  const uniforms: LiquidGlassBrainUniforms = {
    uTime: { value: 0 },
    uIsDark: { value: initialIsDark ? 1.0 : 0.0 },
    uStudioEnv: { value: initialStudioEnv },
    uTintColor: { value: new THREE.Color(initialIsDark ? "#60A5FA" : "#38BDF8") },
    uTintStrength: { value: 0 },
    uClickOrigin: { value: new THREE.Vector3(0, 0, 1.48) },
    uPulseProgress: { value: 2.0 },
    uPulseAccent: { value: new THREE.Color(initialIsDark ? "#60A5FA" : "#38BDF8") },
  };

  const vertexShader = /* glsl */ `
    varying vec3 vLocalPos;
    varying vec3 vLocalNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    void main() {
      vLocalPos = position;
      vLocalNormal = normalize(normal);
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPosition.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision highp float;

    uniform float uTime;
    uniform float uIsDark;
    uniform samplerCube uStudioEnv;
    uniform vec3 uTintColor;
    uniform float uTintStrength;
    uniform vec3 uClickOrigin;
    uniform float uPulseProgress;
    uniform vec3 uPulseAccent;

    varying vec3 vLocalPos;
    varying vec3 vLocalNormal;
    varying vec3 vWorldNormal;
    varying vec3 vWorldPos;

    // Fast transcendental-free fiber sharpening (zero pow() SFU stalls).
    // Dark Mode uses ~25% thinner core strokes and tighter halo so veins sit delicately inside obsidian glass.
    vec2 fastFiberPair(float sA, float sB, float isDark) {
      float rA = max(1.0 - abs(sA), 0.0);
      float rB = max(1.0 - abs(sB), 0.0);

      float a2 = rA * rA;
      float a4 = a2 * a2;
      float a8 = a4 * a4;
      float a16 = a8 * a8;
      float a32 = a16 * a16;

      float b2 = rB * rB;
      float b4 = b2 * b2;
      float b8 = b4 * b4;
      float b16 = b8 * b8;
      float b36 = b16 * b16 * b4;

      if (isDark > 0.5) {
        float darkCore = max(a32 * a8 * a4, b36 * b8 * b4 * 0.80);
        float darkHalo = max(a16 * a4, b16 * b8 * 0.72);
        return vec2(darkCore, darkHalo);
      }

      float core = max(a32, b36 * 0.86);
      float halo = max(a8 * a4, b16 * 0.80);
      return vec2(core, halo);
    }

    // Smooth analytic 3D gyroid curl warp (organic vascular flow with zero hash-grid overhead)
    vec2 organicWarp(vec3 p) {
      float w1 = dot(sin(p * 1.75 + vec3(0.4, -0.2, 0.3)), cos(p.yzx * 1.75 + vec3(0.2, 0.6, -0.4))) * 1.18;
      float w2 = dot(sin(p * 2.85 + vec3(2.3, -1.4, 3.1) + w1 * 0.45), cos(p.zxy * 2.65 - w1 * 0.35)) * 0.72;
      return vec2(w1, w2);
    }

    // Calibrated ACES Filmic tone mapping
    vec3 acesFilmic(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    void main() {
      vec3 N = normalize(vWorldNormal);
      vec3 V = normalize(cameraPosition - vWorldPos);
      vec3 localN = normalize(vLocalNormal);

      float NdotV = max(dot(N, V), 0.0);
      float oneMinusNdotV = max(1.0 - NdotV, 0.0001);
      float fresnel = pow(oneMinusNdotV, 2.85);
      float fresnelSharp = pow(oneMinusNdotV, 4.4);
      float fresnelSoft = pow(oneMinusNdotV, 1.55);

      // Sculpted sulcus & gyrus curvature cues (keeps cortical folds razor-sharp)
      vec3 radDir = normalize(vLocalPos + vec3(0.0001));
      float outwardAlign = max(dot(radDir, localN), 0.0);
      float valleyMask = 1.0 - smoothstep(0.23, 0.89, outwardAlign);
      float radialRecess = 1.0 - smoothstep(0.57, 0.96, length(vLocalPos) / 1.46);
      float sulcusMask = clamp(valleyMask * 0.77 + radialRecess * 0.54, 0.0, 1.0);
      float crownMask = 1.0 - sulcusMask;

      // Single-pass reflection + IOR 1.45 internal refraction from baked 128px studio cubemap
      vec3 R = reflect(-V, N);
      vec3 T = refract(-V, N, 0.6896); // 1.0 / 1.45 optical crystal IOR
      vec3 refractDir = length(T) > 0.001 ? normalize(T) : -V;

      vec3 envClearcoat = textureCubeLodEXT(uStudioEnv, R, 0.35).rgb;
      vec3 envFrosted = textureCubeLodEXT(uStudioEnv, R, 2.85).rgb;
      vec3 envRefract = textureCubeLodEXT(uStudioEnv, refractDir, 2.4).rgb;
      vec3 envAmbient = textureCubeLodEXT(uStudioEnv, N, 4.6).rgb;

      // Crisp procedural Apple-studio softbox highlights (zero dynamic light loop cost)
      vec3 L1 = normalize(vec3(0.52, 0.72, 0.62));  // Overhead front-right key softbox
      vec3 L2 = normalize(vec3(-0.68, 0.50, 0.52)); // Secondary front-left specular strip
      vec3 L3 = normalize(vec3(0.28, 0.24, -0.92)); // Rear rim translucency kicker

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      float NdotL1 = max(dot(N, L1), 0.0);
      float NdotL2 = max(dot(N, L2), 0.0);
      float NdotH1 = max(dot(N, H1), 0.0001);
      float NdotH2 = max(dot(N, H2), 0.0001);
      float wrapSubsurface = pow(max(dot(N, L1) * 0.5 + 0.5, 0.0001), 1.45) * 0.65
                           + pow(max(dot(N, L3) * 0.5 + 0.5, 0.0001), 2.0) * 0.45;

      float specTight1 = pow(NdotH1, 132.0);
      float specSatin1 = pow(NdotH1, 20.0);
      float specTight2 = pow(NdotH2, 88.0);
      float specSatin2 = pow(NdotH2, 16.0);

      // Thin-film crystal spectral iridescence along Fresnel rims & sulcus lips (linear-space)
      float filmPhase = fract(0.5 + 0.5 * sin(dot(vLocalPos, vec3(2.0, 2.5, 1.7)) + fresnel * 2.6));
      vec3 iridCyan = vec3(0.039, 0.515, 0.941);
      vec3 iridViolet = vec3(0.391, 0.262, 0.956);
      vec3 iridRose = vec3(0.905, 0.168, 0.474);
      vec3 prismColor = mix(iridCyan, iridViolet, smoothstep(0.0, 0.54, filmPhase));
      prismColor = mix(prismColor, iridRose, smoothstep(0.46, 1.0, filmPhase));
      prismColor = mix(prismColor, uTintColor, uTintStrength * 0.76);

      // ==================== LIGHT MODE: LUMINOUS FROSTED PEARL CRYSTAL ====================
      // Calibrated linear radiance so crowns stay glossy pearl, sulci hold sculpted cool-slate depth,
      // and specular softboxes + prismatic Fresnel rims pop cleanly without blowing out to flat white.
      vec3 lightPearlBase = mix(vec3(0.68, 0.74, 0.84), vec3(0.16, 0.23, 0.36), sulcusMask * 0.82);
      vec3 lightSubsurface = mix(vec3(0.54, 0.64, 0.78), vec3(0.92, 0.96, 1.0), crownMask) * wrapSubsurface;
      vec3 lightRefractTint = envRefract * mix(vec3(0.50, 0.60, 0.76), vec3(0.86, 0.91, 0.98), crownMask);

      vec3 lightGlass = lightPearlBase * (0.28 + 0.36 * envAmbient + 0.32 * NdotL1 + 0.12 * NdotL2);
      // Subtle translucent internal depth + frosted satin sheen
      lightGlass = mix(lightGlass, lightRefractTint * 0.62 + lightSubsurface * 0.30, 0.30 + 0.18 * fresnelSoft);
      // Studio frosted & crisp clearcoat specular reflections
      lightGlass += envFrosted * (0.14 + 0.16 * crownMask) * (0.24 + 0.62 * fresnelSoft);
      lightGlass += envClearcoat * (0.10 + 0.44 * fresnel) * (0.40 + 0.60 * crownMask);
      lightGlass += vec3(1.0, 1.0, 1.0) * (specTight1 * 1.35 + specTight2 * 0.65) * (0.45 + 0.55 * crownMask);
      lightGlass += vec3(0.84, 0.90, 0.98) * (specSatin1 * 0.20 + specSatin2 * 0.12);

      // ==================== DARK MODE: SLEEK SMOKED OBSIDIAN CRYSTAL ====================
      // Deep smoked sapphire-obsidian interior with razor-sharp studio highlights and luminous crystal rims
      float gradMix = clamp((vLocalPos.y * 0.65 + vLocalPos.x * 0.34 + vLocalPos.z * 0.20 + 1.25) / 2.5, 0.0, 1.0);
      vec3 darkBodyGrad = mix(vec3(0.010, 0.024, 0.068), vec3(0.018, 0.042, 0.115), smoothstep(0.0, 0.55, gradMix));
      darkBodyGrad = mix(darkBodyGrad, vec3(0.030, 0.064, 0.165), smoothstep(0.45, 1.0, gradMix));
      darkBodyGrad = mix(darkBodyGrad, vec3(0.004, 0.010, 0.030), sulcusMask * 0.72);

      vec3 darkRefractTint = envRefract * vec3(0.09, 0.19, 0.46) * (0.40 + 0.60 * crownMask);
      vec3 darkSubsurface = vec3(0.04, 0.11, 0.32) * wrapSubsurface * (0.40 + 0.60 * fresnelSoft);

      vec3 darkGlass = darkBodyGrad * (0.42 + 0.38 * envAmbient + 0.42 * NdotL1 + 0.16 * NdotL2);
      // Smoked translucent obsidian depth + subtle internal glow
      darkGlass += darkRefractTint * (0.22 + 0.24 * fresnelSoft) + darkSubsurface * 0.34;
      // Sleek studio specular reflections (high-contrast obsidian mirror sheen)
      darkGlass += envFrosted * (0.10 + 0.12 * crownMask) * (0.20 + 0.60 * fresnelSoft);
      darkGlass += envClearcoat * (0.12 + 0.48 * fresnel) * (0.35 + 0.65 * crownMask);
      darkGlass += vec3(0.92, 0.96, 1.0) * (specTight1 * 1.55 + specTight2 * 0.82) * (0.45 + 0.55 * crownMask);
      darkGlass += vec3(0.24, 0.46, 0.92) * (specSatin1 * 0.20 + specSatin2 * 0.14);

      // Dark Mode Fresnel sapphire-to-violet rim glow + gentle ambient neural shimmer (linear-space)
      float rimBlend = clamp((vLocalPos.y + 1.1) / 2.2, 0.0, 1.0);
      vec3 darkRimTone = mix(vec3(0.391, 0.262, 0.956), vec3(0.117, 0.376, 0.956), rimBlend);
      darkRimTone = mix(darkRimTone, prismColor, 0.22);
      darkRimTone = mix(darkRimTone, uTintColor, uTintStrength * 0.82);

      float sweepA = dot(vLocalPos, vec3(0.52, 0.36, 0.77)) * 2.1 - uTime * 0.68;
      float sA = 0.5 + 0.5 * sin(sweepA);
      float sA2 = sA * sA;
      float sA4 = sA2 * sA2;
      float shimmerPulseA = sA4 * sA4 * sA4;

      float sweepB = dot(vLocalPos, vec3(-0.64, 0.56, 0.50)) * 2.4 - uTime * 0.52 + 2.4;
      float sB = 0.5 + 0.5 * sin(sweepB);
      float sB2 = sB * sB;
      float sB4 = sB2 * sB2;
      float shimmerPulseB = sB4 * sB4 * sB4 * sB4;

      vec3 activePulseA = mix(vec3(0.292, 0.558, 0.982), uTintColor, uTintStrength * 0.55);
      vec3 darkShimmer = (activePulseA * shimmerPulseA * 0.56 + vec3(0.552, 0.462, 0.982) * shimmerPulseB * 0.42) * 0.24;
      vec3 darkRimGlow = darkRimTone * fresnel * (0.58 + uTintStrength * 0.34)
                       + mix(darkRimTone, vec3(1.0), 0.32) * fresnelSharp * 0.34;

      darkGlass += darkShimmer + darkRimGlow;

      // ==================== 4-SUBJECT LUMINOUS NEURAL VEINS (BOTH MODES) ====================
      vec2 warp = organicWarp(vLocalPos);
      float w1 = warp.x;
      float w2 = warp.y;

      float veinFreq = mix(5.35, 4.45, uIsDark);
      float veinSecFreq = mix(4.95, 4.15, uIsDark);

      // Physiology Violet (#8B5CF6)
      vec2 veinP = fastFiberPair(
        sin(vLocalPos.x * veinFreq + vLocalPos.y * (veinFreq * 0.86) + w1 + w2 * 0.90),
        sin((vLocalPos.z - vLocalPos.x) * veinSecFreq + vLocalPos.y * (veinSecFreq * 0.74) + w1 * 0.82 - w2 * 0.88 + 1.15),
        uIsDark
      );
      // Anatomy Crimson (#EF4444)
      vec2 veinA = fastFiberPair(
        sin(vLocalPos.z * (veinFreq * 0.98) - vLocalPos.y * (veinFreq * 0.83) + w1 * 1.05 - w2 + 0.95),
        sin((vLocalPos.x + vLocalPos.y) * veinSecFreq - vLocalPos.z * (veinSecFreq * 0.72) - w1 * 0.78 + w2 * 1.08 + 2.45),
        uIsDark
      );
      // Biochemistry Emerald (#10B981 / #059669)
      vec2 veinB = fastFiberPair(
        sin((vLocalPos.x - vLocalPos.z) * (veinFreq * 1.01) + vLocalPos.y * (veinFreq * 0.78) - w1 * 0.90 + w2 * 1.16 + 2.15),
        sin(vLocalPos.y * (veinFreq * 1.03) + vLocalPos.z * (veinFreq * 0.81) + w1 * 0.78 + w2 * 0.82 + 3.75),
        uIsDark
      );
      // Histology Sky Blue (#0EA5E9)
      vec2 veinH = fastFiberPair(
        sin((vLocalPos.x + vLocalPos.z) * (veinFreq * 1.01) - vLocalPos.y * (veinFreq * 0.76) + w1 * 1.04 + w2 * 0.72 + 3.35),
        sin(vLocalPos.x * (veinSecFreq * 0.97) - vLocalPos.y * (veinSecFreq * 0.92) - w1 * 1.02 - w2 * 0.78 + 4.65),
        uIsDark
      );

      // Gentle traveling synaptic pulses along each discipline's pathways
      float veinPulseP = 0.74 + 0.26 * sin(dot(vLocalPos, vec3(2.15, 1.35, 2.10)) - uTime * 1.02);
      float veinPulseA = 0.74 + 0.26 * sin(dot(vLocalPos, vec3(-1.95, 1.50, 2.10)) - uTime * 0.90 + 1.58);
      float veinPulseB = 0.74 + 0.26 * sin(dot(vLocalPos, vec3(1.70, -1.95, 1.90)) - uTime * 0.96 + 3.18);
      float veinPulseH = 0.74 + 0.26 * sin(dot(vLocalPos, vec3(-2.00, -1.30, -2.05)) - uTime * 1.08 + 4.78);

      // Spatial gating in Dark Mode keeps pathways refined & balanced across lobes
      float gateP = mix(1.0, 0.44 + 0.56 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(vLocalPos.z * 2.1 - vLocalPos.x * 1.4 + w2)), uIsDark);
      float gateA = mix(1.0, 0.44 + 0.56 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(vLocalPos.x * 2.2 + vLocalPos.y * 1.5 - w1)), uIsDark);
      float gateB = mix(1.0, 0.46 + 0.54 * smoothstep(0.12, 0.76, 0.5 + 0.5 * sin(vLocalPos.y * 2.0 + vLocalPos.z * 1.7 + w1 * 0.8)), uIsDark);
      float gateH = mix(1.0, 0.44 + 0.56 * smoothstep(0.14, 0.78, 0.5 + 0.5 * sin(-vLocalPos.x * 1.9 + vLocalPos.z * 1.8 - w2 * 0.9)), uIsDark);

      float regionFocus = mix(smoothstep(1.38, -0.35, vLocalPos.y) * 0.36 + 0.64, 1.0, uIsDark);
      float foldFocus = (mix(0.38, 0.22, uIsDark) + mix(0.62, 0.78, uIsDark) * sulcusMask) * regionFocus;

      float coreP = veinP.x * gateP * veinPulseP * foldFocus;
      float coreA = veinA.x * gateA * veinPulseA * foldFocus;
      float coreB = veinB.x * gateB * veinPulseB * foldFocus;
      float coreH = veinH.x * gateH * veinPulseH * foldFocus;

      float haloP = veinP.y * gateP * veinPulseP * foldFocus;
      float haloA = veinA.y * gateA * veinPulseA * foldFocus;
      float haloB = veinB.y * gateB * veinPulseB * foldFocus;
      float haloH = veinH.y * gateH * veinPulseH * foldFocus;

      float maskP = clamp(coreP * 1.05 + haloP * 0.22, 0.0, 0.96);
      float maskA = clamp(coreA * 1.05 + haloA * 0.22, 0.0, 0.96);
      float maskB = clamp(coreB * 0.98 + haloB * 0.20, 0.0, 0.92);
      float maskH = clamp(coreH * 1.05 + haloH * 0.22, 0.0, 0.96);

      // Dominant-fiber weighting keeps crossing veins jewel-crisp with zero muddy mixing
      vec4 wVec = vec4(maskP, maskA, maskB, maskH);
      vec4 wSharp = wVec * wVec * wVec;
      float wSum = wSharp.x + wSharp.y + wSharp.z + wSharp.w + 0.0001;
      float biocDom = wSharp.z / wSum;

      // Dark Mode: delicately embedded, refined-saturation 4-subject glass filaments (toned down ~38%)
      vec3 dColPhys = vec3(0.340, 0.195, 0.960); // Physiology — refined amethyst violet
      vec3 dColAnat = vec3(0.860, 0.165, 0.200); // Anatomy    — restrained ruby crimson
      vec3 dColBioc = vec3(0.080, 0.650, 0.390); // Biochem    — soft embedded jade emerald
      vec3 dColHist = vec3(0.100, 0.490, 0.920); // Histology  — refined sapphire sky blue
      vec3 darkVeinColor = (dColPhys * wSharp.x + dColAnat * wSharp.y + dColBioc * wSharp.z + dColHist * wSharp.w) / wSum;
      darkVeinColor = mix(darkVeinColor, uTintColor, uTintStrength * 0.26);

      float maxMask = clamp(max(max(maskP, maskA), max(maskB, maskH)) * 1.08, 0.0, 0.98);
      float maxCore = max(max(coreP, coreA), max(coreB, coreH));
      float maxHalo = max(max(haloP, haloA), max(haloB, haloH));

      darkGlass += darkVeinColor * (maxCore * 1.10 + maxHalo * 0.16);

      // Combine Light & Dark glass body before ACESFilmic tone mapping
      vec3 finalLinear = mix(lightGlass, darkGlass, uIsDark);

      // ==================== TACTILE ACTION POTENTIAL CLICK RIPPLE ====================
      if (uPulseProgress < 1.5) {
        float apDist = length(vLocalPos - uClickOrigin);
        float apRadius = uPulseProgress * 2.55;
        float apRing = exp(-pow((apDist - apRadius) * 5.1, 2.0));
        float apTrail = smoothstep(apRadius, apRadius - 0.85, apDist) *
                        smoothstep(apRadius - 1.12, apRadius - 0.22, apDist) * 0.35;
        float apEnv = smoothstep(0.0, 0.06, uPulseProgress) *
                      (1.0 - smoothstep(0.68, 1.42, uPulseProgress));
        vec3 apGlowColor = mix(uPulseAccent, vec3(1.0), 0.38);
        float apMask = clamp((apRing * 0.88 + apTrail * (0.42 + 0.58 * sulcusMask)) * apEnv, 0.0, 0.92);
        finalLinear = mix(finalLinear, uPulseAccent * 1.25, apMask * mix(0.52, 0.25, uIsDark));
        finalLinear += apGlowColor * (apRing + apTrail * 0.5) * apEnv * mix(0.75, 1.35, uIsDark);
      }

      // Exposure -> ACES Filmic -> sRGB output encoding
      float exposure = mix(1.04, 1.14, uIsDark);
      vec3 mapped = acesFilmic(max(finalLinear * exposure, vec3(0.0)));
      vec3 srgb = pow(max(mapped, vec3(0.00001)), vec3(1.0 / 2.2));

      // Light Mode Post-Tonemap Jewel Filaments + Prismatic Crystal Rim Refraction
      // (Matches brain-poster-light.webp exact jewel clarity without ACES highlight desaturation)
      if (uIsDark < 0.5) {
        vec3 lColPhys = vec3(0.545, 0.361, 0.965); // Physiology #8B5CF6
        vec3 lColAnat = vec3(0.937, 0.267, 0.267); // Anatomy    #EF4444
        vec3 lColBioc = vec3(0.032, 0.635, 0.435); // Biochem    #059669 / #10B981
        vec3 lColHist = vec3(0.055, 0.647, 0.914); // Histology  #0EA5E9
        vec3 lightVeinSrgb = (lColPhys * wSharp.x + lColAnat * wSharp.y + lColBioc * wSharp.z + lColHist * wSharp.w) / wSum;
        lightVeinSrgb = mix(lightVeinSrgb, pow(max(uTintColor, vec3(0.00001)), vec3(1.0 / 2.2)), uTintStrength * 0.30);

        float veinOpacity = mix(0.84, 0.76, biocDom);
        float veinGlow = mix(0.28, 0.14, biocDom);
        srgb = mix(srgb, lightVeinSrgb, maxMask * veinOpacity);
        srgb += lightVeinSrgb * maxCore * veinGlow;

        // Crisp cyan / violet / rose Fresnel crystal iridescence hugging rims & sulci
        vec3 rimCyan = vec3(0.220, 0.741, 0.973);
        vec3 rimViolet = vec3(0.655, 0.545, 0.980);
        vec3 rimRose = vec3(0.957, 0.447, 0.714);
        vec3 lightPrism = mix(rimCyan, rimViolet, smoothstep(0.0, 0.54, filmPhase));
        lightPrism = mix(lightPrism, rimRose, smoothstep(0.46, 1.0, filmPhase));
        lightPrism = mix(lightPrism, pow(max(uTintColor, vec3(0.00001)), vec3(1.0 / 2.2)), uTintStrength * 0.74);

        float lightPrismStrength = clamp(fresnel * (0.58 + 0.28 * valleyMask + uTintStrength * 0.18), 0.0, 0.84);
        srgb = mix(srgb, lightPrism, lightPrismStrength * 0.62);
        srgb += lightPrism * fresnel * (0.14 + uTintStrength * 0.10);
      }

      gl_FragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader,
    fragmentShader,
    transparent: false,
    depthTest: true,
    depthWrite: true,
    toneMapped: false,
  });

  return { material, uniforms };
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

  // Materialize Float32 world-space positions once (<0.2ms for ~12k vertices) so
  // shaders receive exact [-1.48, 1.48] coordinates with zero quantization clamping.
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

  // Ensure smooth unit-length Float32 vertex normals for crisp specular highlights
  const normAttr = geom.getAttribute("normal");
  if (normAttr) {
    const count = normAttr.count;
    const n32 = new Float32Array(count * 3);
    const n = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      n.fromBufferAttribute(normAttr, i).normalize();
      n32[i * 3] = n.x;
      n32[i * 3 + 1] = n.y;
      n32[i * 3 + 2] = n.z;
    }
    geom.setAttribute("normal", new THREE.BufferAttribute(n32, 3));
  } else {
    geom.computeVertexNormals();
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();

  // Dispose unused default GLB material before swapping to our single-pass glass shader
  if (Array.isArray(foundMesh.material)) {
    foundMesh.material.forEach((m) => m.dispose());
  } else {
    foundMesh.material?.dispose();
  }

  const brainMesh = new THREE.Mesh(geom, material);
  brainMesh.castShadow = false;
  brainMesh.receiveShadow = false;
  brainMesh.frustumCulled = false;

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

  // Three.js WebGL Single-Pass Liquid Glass Brain scene (locked 60fps on Android, zero visual loss)
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = true;
    let rafId: number | null = null;
    let isDark = document.documentElement.classList.contains("dark");
    let hasPaintedFirstBrainFrame = false;
    let tapRecoil = 0;
    let brainGroup: THREE.Group | null = null;
    let brainMesh: THREE.Mesh | null = null;

    // Shortest-path spherical camera straightening & subject rim tint targets
    let isStraighteningCamera = false;
    let targetTintStrength = 0;
    let currentTintStrength = 0;
    const targetTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");
    const currentTintColor = new THREE.Color(isDark ? "#60A5FA" : "#38BDF8");

    let pulseElapsed = 99;
    const PULSE_DURATION = 1.05;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // High-clarity retina DPR clamped strictly to [1.5, 2] (zero blurry low-DPR, capped at 2)
    const getTargetDpr = () =>
      Math.min(2, Math.max(1.5, window.devicePixelRatio || 1.5));

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true,
    });
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(getTargetDpr());
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className =
      "block h-full w-full cursor-pointer active:cursor-grabbing";
    renderer.domElement.style.transform = "translateZ(0)";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Bake studio lighting ONCE in 1 frame at 128px resolution (lazy opposite theme on toggle)
    let darkEnvRT: THREE.WebGLCubeRenderTarget | null = null;
    let lightEnvRT: THREE.WebGLCubeRenderTarget | null = null;

    const getOrBakeStudioEnv = (dark: boolean): THREE.CubeTexture => {
      if (dark) {
        if (!darkEnvRT) {
          darkEnvRT = bakeSingleFrameStudioEnv(renderer, true);
        }
        return darkEnvRT.texture;
      }
      if (!lightEnvRT) {
        lightEnvRT = bakeSingleFrameStudioEnv(renderer, false);
      }
      return lightEnvRT.texture;
    };

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.04, 5.1);
    const orbitRadius = camera.position.length();

    const { material: liquidGlassMaterial, uniforms: glassUniforms } =
      createSinglePassLiquidGlassMaterial(getOrBakeStudioEnv(isDark), isDark);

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
      glassUniforms.uClickOrigin.value.copy(originLocal);
      glassUniforms.uPulseAccent.value.set(accentHex);
      glassUniforms.uPulseProgress.value = 0;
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
      glassUniforms.uIsDark.value = dark ? 1.0 : 0.0;
      glassUniforms.uStudioEnv.value = getOrBakeStudioEnv(dark);

      if (focusPhaseRef.current === "open") {
        const currentPearl = NEURAL_SPOTLIGHT_PEARLS[pearlIndexRef.current];
        const accent = SUBJECT_ACCENTS[currentPearl.subjectId];
        targetTintColor.set(dark ? accent.accentHex : accent.lightAccentHex);
      }

      if (hasPaintedFirstBrainFrame && !document.hidden) {
        renderer.render(scene, camera);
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

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);

    gltfLoader.load(
      BRAIN_MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const built = buildSculptedBrainFromGltf(
          gltf.scene,
          liquidGlassMaterial
        );
        brainGroup = built.group;
        brainMesh = built.mesh;
        floatGroup.scale.setScalar(1);
        floatGroup.add(built.group);

        controls.update();
        renderer.render(scene, camera);
        hasPaintedFirstBrainFrame = true;
        setIsLoading(false);
        startLoop();
      },
      undefined,
      () => {
        // Keep the crisp static poster visible if WebGL model load ever fails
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

    const resize = () => {
      if (disposed) return;
      // Avoid resizing the WebGL backing buffer while GPU-transform FLIP is active
      if (focusPhaseRef.current !== "idle") return;
      const rect = container.getBoundingClientRect();
      const stageWidth = Math.max(200, Math.floor(rect.width));
      const stageHeight = Math.max(200, Math.floor(rect.height));
      camera.aspect = stageWidth / stageHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getTargetDpr());
      renderer.setSize(stageWidth, stageHeight, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    function startLoop() {
      if (
        rafId === null &&
        hasPaintedFirstBrainFrame &&
        (isVisible || focusPhaseRef.current !== "idle") &&
        !document.hidden &&
        !disposed
      ) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    }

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
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Pre-allocated helper for zero per-frame GC pressure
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

      const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;
      const t = (now - startTime) * 0.001;

      glassUniforms.uTime.value = t;

      // Advance GPU-light Action Potential neural pulse ripple
      if (pulseElapsed < PULSE_DURATION * 1.45) {
        pulseElapsed += dt;
        glassUniforms.uPulseProgress.value = pulseElapsed / PULSE_DURATION;
      }

      // Smooth subject rim tint interpolation
      const tintLerp = 1 - Math.exp(-dt * 5.2);
      currentTintStrength +=
        (targetTintStrength - currentTintStrength) * tintLerp;
      currentTintColor.lerp(targetTintColor, tintLerp);

      glassUniforms.uTintColor.value.copy(currentTintColor);
      glassUniforms.uTintStrength.value = currentTintStrength;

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
          shadowRef.current.style.transform = `translateZ(0) scale(${shadowScale.toFixed(3)})`;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    return () => {
      disposed = true;
      brainApiRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      darkEnvRT?.dispose();
      lightEnvRT?.dispose();

      if (brainGroup) {
        brainGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
      }
      liquidGlassMaterial.dispose();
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
  const stageWrapperStyle: React.CSSProperties =
    isElevated && spotlightGeo
      ? {
          position: "fixed",
          left: `${spotlightGeo.heroLeft}px`,
          top: `${spotlightGeo.heroTop}px`,
          width: `${spotlightGeo.heroSize}px`,
          height: `${spotlightGeo.heroSize}px`,
          zIndex: 70,
          isolation: "isolate",
          transformOrigin: "center center",
          transform: elevatedActive
            ? `translate3d(${spotlightGeo.dx.toFixed(1)}px, ${spotlightGeo.dy.toFixed(1)}px, 0) scale(${spotlightGeo.scale.toFixed(4)})`
            : "translate3d(0px, 0px, 0) scale(1)",
          transition: "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }
      : {
          isolation: "isolate",
          transform: "translateZ(0)",
        };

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
        {/* Live 3D Brain Stage — isolated compositing layer; GPU-elevates above spotlight backdrop when focused */}
        <div
          style={stageWrapperStyle}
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

          {/* Zero-cost pure CSS radial-gradient ground shadow underneath (zero Three.js shadow maps) */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[16%] bottom-1 left-[16%] h-7 rounded-full transition-opacity duration-300"
            style={{
              opacity: isSpotlightVisible ? 0.35 : 1,
              transform: "translateZ(0)",
            }}
          >
            <div
              className="h-full w-full rounded-full dark:hidden"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(71, 85, 105, 0.22) 0%, rgba(100, 116, 139, 0.11) 46%, transparent 72%)",
              }}
            />
            <div
              className="hidden h-full w-full rounded-full dark:block"
              style={{
                background: `radial-gradient(ellipse at center, rgba(2, 6, 23, 0.62) 0%, rgba(${auraDarkRgb}, 0.22) 44%, transparent 74%)`,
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

          {/* Isolated WebGL Canvas Mount (contain: strict + isolation: isolate + translateZ(0)) */}
          <div
            ref={stageRef}
            style={{
              contain: "strict",
              isolation: "isolate",
              transform: "translateZ(0)",
            }}
            className={`absolute inset-0 h-full w-full transition-opacity duration-[250ms] ease-out ${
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
