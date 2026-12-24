"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Rotate3d } from "lucide-react";

const BRAIN_MODEL_URL = "/models/brain.glb";
const STUDIO_HDRI_URL = "/hdri/studio.hdr";

// Exclude extra-cortical vessels, dural sinuses, cranial nerve strands & spinal cords
// from brain.glb so only pure cerebral gyri/sulci, cerebellum, and brainstem are sculpted.
const NON_CORTICAL_REGEX =
  /artery|sinus|tentorium|falx|choroid|vertebral|carotid|vein|spinal|branch|nerve|tract|fasciculus|radiation|lemniscus|peduncle/i;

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
}

interface LightBrainShaderUniforms {
  uTime: { value: number };
}

/**
 * Dark Mode Brain Material — 100% untouched.
 * Refined smoked sapphire-glass (#142442 -> #1E2E54) with soft #60A5FA / #A78BFA rim glow
 * and delicate slow neural shimmer (uTime).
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

        float pulseGain = mix(0.24, 0.34, uIsDark);
        vec3 neuralShimmer = (uPulseColorA * pulseA * 0.72 + uPulseColorB * pulseB * 0.52) * pulseGain;
        vec3 rimGlow = rimTone * eFresnel * mix(0.30, 0.62, uIsDark);

        totalEmissiveRadiance += neuralShimmer + rimGlow;`
      );
  };

  material.customProgramCacheKey = () => "medglass-pastel-crystal-brain-v2";

  return { material, uniforms };
}

/**
 * Dark Mode Studio PMREM Environment — 100% untouched.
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
 * Light Mode ONLY — Apple Frosted Pearl-Silver Glass Material with Custom GLSL Neural Filaments.
 * Matches hero-brain-light.jpg:
 * 1) Solid glossy Frosted Pearl-Silver Glass (transmission: 0, transparent: false, color: #D9E2F0,
 *    metalness: 0.32, roughness: 0.14, clearcoat: 1.0 / 0.05, iridescence: 0.95 / IOR 1.4,
 *    envMapIntensity: 1.7 with /hdri/studio.hdr).
 * 2) Cool steel-slate (#7F92B0) sulcus fold shading up to bright #F8FAFF gyri crowns.
 * 3) Procedural 3D branching cyan (#38BDF8) & soft orchid-violet (#A78BFA) neural light
 *    filaments gently shimmering inside deeper cortical folds (uTime) + subtle Fresnel rainbow
 *    prism highlights along grazing crystal edges.
 */
function createLightModePearlCrystalMaterial(): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: LightBrainShaderUniforms;
} {
  const uniforms: LightBrainShaderUniforms = {
    uTime: { value: 0 },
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

        // Razor-fine hairline branching vein mask (power ~36 + delicate intersecting 3rd pattern)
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
        // Exact sulcus fold detection: steep valley normals + recessed radial cortical depth
        vec3 radDir = normalize(vLightLocalPos + vec3(0.0001));
        float outwardAlign = max(dot(radDir, normalize(vLightLocalNormal)), 0.0);
        float valleyMask = 1.0 - smoothstep(0.26, 0.90, outwardAlign);
        float radialRecess = 1.0 - smoothstep(0.60, 0.96, length(vLightLocalPos) / 1.46);
        float sulcusMask = clamp(valleyMask * 0.76 + radialRecess * 0.52, 0.0, 1.0);

        // Luminous clean ice-pearl (#FFFFFF / #EAF1FB) crowns -> crisp cool steel-slate sulci
        vec3 steelSlate = vec3(0.51, 0.60, 0.74);
        vec3 pearlCrown = vec3(1.00, 1.00, 1.00);
        diffuseColor.rgb *= mix(pearlCrown, steelSlate, sulcusMask * 0.72);`
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        // Post-tonemap optical crystal enhancement so cyan/violet neural veins & rainbow prism
        // Fresnel edges stay jewel-vivid on luminous ice-pearl without ACES white desaturation.
        vec3 pRadDir = normalize(vLightLocalPos + vec3(0.0001));
        float pOutward = max(dot(pRadDir, normalize(vLightLocalNormal)), 0.0);
        float pValley = 1.0 - smoothstep(0.24, 0.90, pOutward);
        float pRecess = 1.0 - smoothstep(0.58, 0.96, length(vLightLocalPos) / 1.46);
        float pSulcus = clamp(pValley * 0.78 + pRecess * 0.56, 0.0, 1.0);

        // 1. Razor-thin branching glowing cyan (#00D4FF) and orchid-violet (#8B5CF6) neural threads (~1.4x density)
        vec2 cyanVein = lBrainSinVein(vLightLocalPos + vec3(0.35, -0.15, 0.25), 4.7);
        vec2 violetVein = lBrainSinVein(vLightLocalPos * 1.12 + vec3(2.8, 1.4, -1.9), 5.1);

        // Gentle traveling neural energy pulse along pathways (uTime)
        float pulseA = 0.68 + 0.32 * sin(dot(vLightLocalPos, vec3(2.2, 1.3, 2.5)) - uTime * 1.15);
        float pulseB = 0.68 + 0.32 * sin(dot(vLightLocalPos, vec3(-2.0, 1.6, 1.9)) - uTime * 0.92 + 2.3);

        // Favor Sylvian/temporal/parietal folds & brainstem while keeping crown airy ice-pearl
        float regionFocus = smoothstep(1.15, -0.25, vLightLocalPos.y) * 0.58 + 0.42;
        float foldFocus = (0.28 + 0.72 * pSulcus) * regionFocus;

        vec3 electricCyan = vec3(0.000, 0.831, 1.000); // #00D4FF
        vec3 orchidViolet = vec3(0.545, 0.361, 0.965); // #8B5CF6

        float cyanMask = clamp((cyanVein.x * 0.96 + cyanVein.y * 0.18) * foldFocus * pulseA, 0.0, 0.92);
        float violetMask = clamp((violetVein.x * 0.92 + violetVein.y * 0.16) * foldFocus * pulseB, 0.0, 0.88);

        // Blend razor-thin glowing optical filaments + crisp luminous core into the frosted glass
        gl_FragColor.rgb = mix(gl_FragColor.rgb, electricCyan, cyanMask * 0.82);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, orchidViolet, violetMask * 0.78);
        gl_FragColor.rgb += (electricCyan * cyanVein.x * pulseA + orchidViolet * violetVein.x * pulseB) * foldFocus * 0.38;

        // 2. Iridescent Fresnel rainbow prism rim (#38BDF8 -> #A78BFA -> #F472B6)
        vec3 pNrm = normalize(vLightWorldNormal);
        vec3 pView = normalize(vLightViewDir);
        float fresnelRim = pow(1.0 - abs(dot(pNrm, pView)), 2.6);

        float hueWave = fract(
          0.5 + 0.5 * sin(dot(vLightLocalPos, vec3(2.1, 2.7, 1.8)) + fresnelRim * 2.4)
        );
        vec3 rimCyan = vec3(0.220, 0.741, 0.973);   // #38BDF8
        vec3 rimViolet = vec3(0.655, 0.545, 0.980); // #A78BFA
        vec3 rimRose = vec3(0.957, 0.447, 0.714);   // #F472B6

        vec3 prismColor = mix(rimCyan, rimViolet, smoothstep(0.0, 0.55, hueWave));
        prismColor = mix(prismColor, rimRose, smoothstep(0.48, 1.0, hueWave));

        float prismStrength = clamp(fresnelRim * (0.58 + 0.28 * pValley), 0.0, 0.78);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, prismColor, prismStrength * 0.68);
        gl_FragColor.rgb += prismColor * fresnelRim * 0.16;`
      );
  };

  material.customProgramCacheKey = () => "medglass-light-pearl-filaments-v3";

  return { material, uniforms };
}

/**
 * Normalizes a geometry clone cleanly to non-indexed `position` + smooth `normal`
 * in world space so `mergeGeometries` merges all cortical lobes into 1 draw call.
 */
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

/**
 * Centers and bakes uniform scale directly into the merged cortical geometry
 * (bounding radius 1.48 inside ~1.69 camera half-height) for confident, zero-clipping
 * 360-degree minimalist framing.
 */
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
    corticalGeoms.length >= 12 ? corticalGeoms : [...corticalGeoms, ...otherGeoms];
  const unused = corticalGeoms.length >= 12 ? otherGeoms : [];
  unused.forEach((g) => g.dispose());

  // Dispose raw GLTF meshes after clean world clones are extracted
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

  // Iconic three-quarter lateral anatomical presentation angle
  const orientedPivot = new THREE.Group();
  orientedPivot.add(brainMesh);
  orientedPivot.rotation.y = -Math.PI * 0.33;
  orientedPivot.rotation.x = 0.05;

  wrapper.add(orientedPivot);
  return { group: wrapper, mesh: brainMesh };
}

interface HeroPearlGlassCenterpieceProps {
  className?: string;
}

/**
 * Flagship 3D Anatomical Brain Centerpiece:
 * - Light Mode: Glossy Frosted Pearl-Silver Glass (#D9E2F0, steel-slate #7F92B0 sulci,
 *   #F8FAFF gyri crowns, clearcoat 1.0, iridescence 0.95) with Poly Haven /hdri/studio.hdr
 *   reflections and custom GLSL branching cyan (#38BDF8) & orchid-violet (#A78BFA) neural
 *   light filaments + Fresnel prism glints.
 * - Dark Mode: 100% untouched smoked sapphire-glass MeshPhysicalMaterial + PMREM Studio.
 * - Silky 60fps 360° OrbitControls, sinusoidal floating motion, IntersectionObserver pause,
 *   and compact Apple Liquid Glass "Drag to rotate 360°" pill.
 */
export function HeroPearlGlassCenterpiece({
  className = "",
}: HeroPearlGlassCenterpieceProps) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let disposed = false;
    let isVisible = true;
    let rafId: number | null = null;
    let isDark = document.documentElement.classList.contains("dark");
    let entranceScale = 0.92;
    let brainGroup: THREE.Group | null = null;
    let brainMesh: THREE.Mesh | null = null;
    let lightHdriTexture: THREE.DataTexture | null = null;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // 100% Transparent WebGL Canvas with ACESFilmicToneMapping + SRGBColorSpace (DPR capped at 2)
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

    // Scene + Untouched Dark Mode PMREM Studio Environment
    const scene = new THREE.Scene();
    const darkEnvRT = createDarkModeStudioEnv(renderer);
    scene.environment = isDark ? darkEnvRT.texture : null;

    // Load Poly Haven Studio Octabox HDRI (/hdri/studio.hdr) for Light Mode ONLY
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

    // Camera framed cleanly for zero clipping across 360° rotation
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.04, 5.2);

    // Studio Direct Lights (Dark Mode 100% untouched; Light Mode sculpted for frosted pearl-silver folds)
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
      isDark ? 0xa78bfa : 0xa78bfa,
      isDark ? 1.65 : 0.78
    );
    rimOrchid.position.set(4.6, 1.4, -3.4);

    const lowerFill = new THREE.DirectionalLight(
      isDark ? 0x60a5fa : 0xd9e2f0,
      isDark ? 0.55 : 0.55
    );
    lowerFill.position.set(0.2, -3.0, 4.2);

    scene.add(hemiLight, keyLight, rimSapphire, rimOrchid, lowerFill);

    // Materials: Light Mode Frosted Pearl-Silver Glass + Neural Filaments vs Untouched Dark Mode
    const { material: lightPearlMaterial, uniforms: lightPearlUniforms } =
      createLightModePearlCrystalMaterial();
    const { material: darkBrainMaterial, uniforms: darkBrainUniforms } =
      createDarkModeBrainMaterial();

    // Floating group holder (clean Brain only)
    const floatGroup = new THREE.Group();
    scene.add(floatGroup);

    // OrbitControls: silky 60fps 360° rotation in all directions (zoom & pan disabled)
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

    const syncThemeVisuals = (dark: boolean) => {
      scene.environment = dark ? darkEnvRT.texture : lightHdriTexture;
      renderer.toneMappingExposure = dark ? 1.16 : 1.08;

      hemiLight.color.setHex(dark ? 0x60a5fa : 0xf8faff);
      hemiLight.groundColor.setHex(dark ? 0x142442 : 0x7f92b0);
      hemiLight.intensity = dark ? 0.54 : 0.85;

      keyLight.intensity = dark ? 1.65 : 1.75;
      rimSapphire.color.setHex(dark ? 0x60a5fa : 0x38bdf8);
      rimSapphire.intensity = dark ? 1.85 : 0.9;
      rimOrchid.color.setHex(0xa78bfa);
      rimOrchid.intensity = dark ? 1.65 : 0.78;
      lowerFill.color.setHex(dark ? 0x60a5fa : 0xd9e2f0);
      lowerFill.intensity = dark ? 0.55 : 0.55;

      if (brainMesh) {
        brainMesh.material = dark ? darkBrainMaterial : lightPearlMaterial;
      }
    };

    // GLTFLoader + DRACOLoader for /models/brain.glb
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
        setIsLoading(false);
      },
      undefined,
      () => {
        if (!disposed) {
          setIsLoading(false);
        }
      }
    );

    // Live Light <-> Dark theme observer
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

    // Responsive sizing (DPR capped at 2)
    const resize = () => {
      if (disposed) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Pause render loop via IntersectionObserver when scrolled out of view
    const startLoop = () => {
      if (rafId === null && isVisible && !document.hidden && !disposed) {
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

    const startTime = performance.now();
    const animate = (now: number) => {
      if (disposed || !isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const t = (now - startTime) * 0.001;
      lightPearlUniforms.uTime.value = t;
      darkBrainUniforms.uTime.value = t;

      if (entranceScale < 0.999) {
        entranceScale += (1 - entranceScale) * 0.14;
        floatGroup.scale.setScalar(entranceScale);
      }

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
      rafId = requestAnimationFrame(animate);
    };

    startLoop();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controls.dispose();
      dracoLoader.dispose();
      darkEnvRT.dispose();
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      data-hero-sculpture="brain"
      className={`flex flex-col items-center ${className}`}
    >
      {/* Clean Minimalist 3D Frosted Pearl-Silver / Smoked Sapphire Brain Stage */}
      <div className="relative mx-auto aspect-square w-[228px] select-none sm:w-[356px] lg:w-[476px] xl:w-[504px]">
        {/* Seamless understated static CSS radial-gradient aura behind canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 rounded-full dark:hidden"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(13, 148, 136, 0.11) 0%, rgba(147, 197, 253, 0.10) 36%, transparent 66%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 hidden rounded-full dark:block"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(45, 212, 191, 0.13) 0%, rgba(96, 165, 250, 0.10) 38%, transparent 66%)",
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
              background:
                "radial-gradient(ellipse at center, rgba(96, 165, 250, 0.17) 0%, rgba(167, 139, 250, 0.08) 48%, transparent 74%)",
            }}
          />
        </div>

        {/* WebGL Canvas Mount */}
        <div ref={stageRef} className="relative h-full w-full" />

        {/* Non-blocking loading spinner while brain.glb decodes */}
        {isLoading && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-400/25 border-t-[#0D9488] dark:border-t-[#2DD4BF]" />
          </div>
        )}
      </div>

      {/* Single Ultra-Clean Compact Apple Liquid Glass Hint Pill */}
      <div className="liquid-pill mt-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-slate-700 sm:mt-1.5 sm:text-[11.5px] dark:text-slate-200">
        <Rotate3d className="h-3.5 w-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
        <span className="tabular-nums">Drag to rotate 360°</span>
      </div>
    </div>
  );
}
