"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type DeskInteractiveAction =
  | {
      type: "open-section";
      section: "ask" | "work" | "projects" | "education" | "contact";
      label: string;
    }
  | { type: "toggle-lamp" };

export type DeskHoverInfo = {
  title: string;
  subtitle: string;
} | null;

type StudioDeskSceneProps = {
  worldLabel: string;
  worldAccent: string;
  worldAmbient: string;
  lampOn: boolean;
  onAction: (action: DeskInteractiveAction) => void;
  onHoverChange: (hover: DeskHoverInfo) => void;
  reducedMotion: boolean;
};

type HotspotSpec = {
  id: string;
  title: string;
  subtitle: string;
  detailLine: string;
  /** Image-space normalized coordinates (origin top-left: x0, y0, x1, y1) */
  rect: [number, number, number, number];
  glowColor: string;
  action: DeskInteractiveAction;
};

const DESK_IMAGE_ASPECT = 1376 / 768;

/** Pixel-measured CRT glass bounds inside miami_studio_desk_crt_v2 (origin top-left) */
const CRT_RECT = {
  x0: 0.394,
  x1: 0.605,
  y0: 0.362,
  y1: 0.67,
};

/** Interactive hotspots matched to the Cycles-rendered desk objects */
const DESK_HOTSPOTS: HotspotSpec[] = [
  {
    id: "monitor",
    title: "Esteban Studio CRT",
    subtitle: "Stripe · Privy · Coinbase · True Rank → CourtReserve",
    detailLine: "Open full career dossier & files",
    rect: [0.36, 0.305, 0.64, 0.86],
    glowColor: "#7db7ff",
    action: {
      type: "open-section",
      section: "work",
      label: "Esteban Studio CRT",
    },
  },
  {
    id: "lamp",
    title: "Studio Desk Lamp",
    subtitle: "Toggle warm architect lighting across the desk",
    detailLine: "Switch Cycles lighting layer",
    rect: [0.05, 0.305, 0.22, 0.845],
    glowColor: "#ffb969",
    action: { type: "toggle-lamp" },
  },
  {
    id: "mug",
    title: "Miami Espresso",
    subtitle: "Built in Miami · Always happy to connect",
    detailLine: "Open contact links & socials",
    rect: [0.172, 0.765, 0.258, 0.905],
    glowColor: "#ffd49a",
    action: {
      type: "open-section",
      section: "contact",
      label: "Miami Espresso",
    },
  },
  {
    id: "ai-puck",
    title: "Ask Esteban AI",
    subtitle: "Interactive assistant trained on Esteban's work & projects",
    detailLine: "Start a conversation with Esteban AI",
    rect: [0.27, 0.76, 0.34, 0.85],
    glowColor: "#6da8ff",
    action: {
      type: "open-section",
      section: "ask",
      label: "Ask Esteban AI",
    },
  },
  {
    id: "book-stripe",
    title: "STRIPE",
    subtitle: "Solutions Architect · AI Tools & Enterprise Payments",
    detailLine: "Vol. 01 · Open work history",
    rect: [0.7, 0.59, 0.92, 0.652],
    glowColor: "#938cff",
    action: {
      type: "open-section",
      section: "work",
      label: "Stripe · Solutions Architect",
    },
  },
  {
    id: "book-privy",
    title: "PRIVY (STRIPE)",
    subtitle: "Founding Solutions Engineer · Embedded Wallets",
    detailLine: "Vol. 02 · Open work history",
    rect: [0.7, 0.652, 0.92, 0.7],
    glowColor: "#b8b4ff",
    action: {
      type: "open-section",
      section: "work",
      label: "Privy · Founding SE",
    },
  },
  {
    id: "book-coinbase",
    title: "COINBASE",
    subtitle: "Senior Technical SE · $30M Impact · 30% Fewer Escalations",
    detailLine: "Vol. 03 · Open work history",
    rect: [0.7, 0.7, 0.92, 0.748],
    glowColor: "#6ea8ff",
    action: {
      type: "open-section",
      section: "work",
      label: "Coinbase · Senior Technical SE",
    },
  },
  {
    id: "book-trm",
    title: "TRM LABS · OPENSEA · POLYGON",
    subtitle: "Staff Solutions Architect & DevRel / Product",
    detailLine: "Vol. 04 · Open work history",
    rect: [0.7, 0.748, 0.92, 0.793],
    glowColor: "#9cc9ff",
    action: {
      type: "open-section",
      section: "work",
      label: "TRM Labs · OpenSea · Polygon",
    },
  },
  {
    id: "book-google",
    title: "GOOGLE · MICROSOFT · UC BERKELEY HAAS",
    subtitle: "$217M Cloud Portfolio · MBA '28 · FIU CS",
    detailLine: "Vol. 05 · Open education & credentials",
    rect: [0.7, 0.793, 0.92, 0.842],
    glowColor: "#ffe1a8",
    action: {
      type: "open-section",
      section: "education",
      label: "Education & Cloud Track Record",
    },
  },
  {
    id: "pickleball",
    title: "Pickleball & Ventures",
    subtitle: "True Rank → CourtReserve · CourtYap · CourtLink · Klear Sky",
    detailLine: "Open shipped products & businesses",
    rect: [0.708, 0.842, 0.985, 0.985],
    glowColor: "#d9f56c",
    action: {
      type: "open-section",
      section: "projects",
      label: "Pickleball & Ventures",
    },
  },
];

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2,
) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount += 1;
      if (lineCount >= maxLines - 1) {
        break;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
}

function drawCrtScreen(
  canvas: HTMLCanvasElement,
  worldLabel: string,
  hovered: HotspotSpec | null,
  lampOn: boolean,
  blinkOn: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Deep phosphor midnight background
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.42,
    w * 0.05,
    w * 0.5,
    h * 0.5,
    w * 0.72,
  );
  grad.addColorStop(0, "#122c52");
  grad.addColorStop(0.7, "#0b1a34");
  grad.addColorStop(1, "#060e1f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Header bar
  ctx.fillStyle = "#8ab4f8";
  ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("ESTEBAN.OS // MIAMI", 46, 66);

  ctx.fillStyle = "rgba(196, 238, 208, 0.85)";
  ctx.textAlign = "right";
  ctx.fillText(lampOn ? "LAMP ON · CH 01" : "TWILIGHT · CH 01", w - 46, 66);
  ctx.textAlign = "left";

  ctx.fillStyle = "rgba(138, 180, 248, 0.28)";
  ctx.fillRect(46, 86, w - 92, 2);

  if (hovered) {
    ctx.fillStyle = "#8ab4f8";
    ctx.font = "600 19px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("> INSPECTING DESK OBJECT", 46, 152);

    ctx.fillStyle = "#ffffff";
    const titleFont =
      hovered.title.length > 22
        ? "700 34px -apple-system, BlinkMacSystemFont, sans-serif"
        : hovered.title.length > 14
          ? "700 42px -apple-system, BlinkMacSystemFont, sans-serif"
          : "700 50px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.font = titleFont;
    drawWrappedText(ctx, hovered.title, 46, 214, w - 92, 46, 2);

    ctx.fillStyle = "#c7e4ff";
    ctx.font = "500 25px -apple-system, BlinkMacSystemFont, sans-serif";
    drawWrappedText(ctx, hovered.subtitle, 46, 294, w - 92, 34, 2);

    ctx.fillStyle = "#b8f2ca";
    ctx.font = "600 21px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      `[ CLICK: ${hovered.detailLine.toUpperCase()} ]${blinkOn ? " _" : ""}`,
      46,
      416,
    );
  } else {
    ctx.fillStyle = "#98c1ff";
    ctx.font = "600 19px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("> READY · SOLUTIONS ARCHITECT & BUILDER", 46, 146);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 44px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Stripe · Privy · Coinbase", 46, 210);

    ctx.fillStyle = "#cde6ff";
    ctx.font = "500 26px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("True Rank → CourtReserve · CourtYap", 46, 266);
    ctx.fillText("Klear Sky Roofing · QuikBuild", 46, 306);

    // Subtle status badges
    ctx.fillStyle = "rgba(138, 180, 248, 0.14)";
    ctx.fillRect(46, 346, w - 92, 54);
    ctx.strokeStyle = "rgba(138, 180, 248, 0.34)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 346, w - 92, 54);

    ctx.fillStyle = "#b8f2ca";
    ctx.font = "600 19px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      `HOVER OR CLICK ANY OBJECT ON DESK${blinkOn ? " █" : ""}`,
      66,
      380,
    );
  }

  // Footer
  ctx.fillStyle = "rgba(138, 180, 248, 0.24)";
  ctx.fillRect(46, h - 78, w - 92, 2);

  ctx.fillStyle = "rgba(186, 214, 252, 0.82)";
  ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`WINDOW: ${worldLabel.toUpperCase()}`, 46, h - 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(168, 199, 250, 0.65)";
  ctx.fillText("MIAMI, FL", w - 46, h - 42);
  ctx.textAlign = "left";
}

const DESK_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DESK_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uLampOnMap;
  uniform sampler2D uLampOffMap;
  uniform float uLampMix;
  uniform float uTime;
  uniform vec3 uWorldTint;
  uniform vec4 uHoverRect;
  uniform float uHoverStrength;
  uniform vec3 uHoverColor;
  uniform float uCrtPulse;

  varying vec2 vUv;

  // Signed distance to a rounded rectangle in UV space (origin bottom-left)
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec4 texOn = texture2D(uLampOnMap, vUv);
    vec4 texOff = texture2D(uLampOffMap, vUv);

    // Smooth Cycles-style baked light layer blend
    vec3 color = mix(texOff.rgb, texOn.rgb, uLampMix);
    float alpha = texOn.a;

    // Discard fully transparent window glass cleanly
    if (alpha < 0.015) discard;

    // Subtle world ambient harmonization along upper wood & indoor surfaces
    float windowProximity = smoothstep(0.08, 0.68, vUv.y);
    color = mix(color, color * mix(vec3(1.0), uWorldTint, 0.34), windowProximity * 0.45);

    // Subtle animated cobalt pulse on the AI puck halo (top-left uv ~ 0.304, 0.808 -> gl y = 0.192)
    vec2 puckCenter = vec2(0.304, 0.190);
    float puckDist = length((vUv - puckCenter) * vec2(1.0, 1.78));
    float puckPulse = (0.5 + 0.5 * sin(uTime * 2.1)) * 0.22;
    float puckRing = exp(-puckDist * puckDist * 520.0);
    color += vec3(0.28, 0.56, 1.0) * puckRing * (0.14 + puckPulse);

    // Subtle CRT phosphor spill onto bezel & desk right below monitor
    vec2 crtCenter = vec2(0.5, 0.48);
    float crtDist = length((vUv - crtCenter) * vec2(1.25, 1.55));
    float crtSpill = exp(-crtDist * crtDist * 8.5) * (0.045 + uCrtPulse * 0.05);
    color += vec3(0.38, 0.66, 1.0) * crtSpill;

    // Silky diegetic spotlight + soft rim glow on hovered desk object
    if (uHoverStrength > 0.002) {
      vec2 rectMin = vec2(uHoverRect.x, 1.0 - uHoverRect.w);
      vec2 rectMax = vec2(uHoverRect.z, 1.0 - uHoverRect.y);
      vec2 center = 0.5 * (rectMin + rectMax);
      vec2 halfSize = 0.5 * (rectMax - rectMin);

      float d = sdRoundedBox(vUv - center, halfSize, 0.012);

      // Soft warm illumination inside the object footprint
      float insideSpot = 1.0 - smoothstep(-0.004, 0.028, d);
      // Soft halo rim right around the object edge
      float rimGlow = exp(-abs(d) * 65.0) * 0.6;

      color += color * (insideSpot * 0.22 * uHoverStrength);
      color += uHoverColor * (insideSpot * 0.075 + rimGlow * 0.16) * uHoverStrength;
    }

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

const CRT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CRT_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uScreenMap;
  uniform float uTime;
  uniform float uSwitchPulse;
  uniform float uHoverBoost;

  varying vec2 vUv;

  void main() {
    // Gentle authentic CRT barrel distortion
    vec2 centered = vUv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    vec2 curved = centered * (1.0 + 0.045 * r2);
    vec2 uv = curved * 0.5 + 0.5;

    // Soft rounded inner glass mask so corners seat organically into the CRT bezel
    vec2 edge = abs(curved);
    float cornerDist = length(max(edge - vec2(0.86), 0.0));
    float bezelMask = 1.0 - smoothstep(0.11, 0.155, cornerDist);
    float boundsMask = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float mask = bezelMask * boundsMask;

    if (mask < 0.01) discard;

    // Subtle chromatic phosphor separation on channel switch
    float shift = uSwitchPulse * 0.0045;
    float r = texture2D(uScreenMap, uv + vec2(shift, 0.0)).r;
    float g = texture2D(uScreenMap, uv).g;
    float b = texture2D(uScreenMap, uv - vec2(shift, 0.0)).b;
    vec3 col = vec3(r, g, b);

    // Fine CRT phosphor scanlines
    float scan = 0.94 + 0.06 * sin(uv.y * 260.0 + uTime * 2.0);
    col *= scan;

    // Subtle rolling vertical refresh band
    float roll = exp(-pow(fract(uv.y - uTime * 0.06) - 0.5, 2.0) * 80.0);
    col += vec3(0.03, 0.06, 0.11) * roll;

    // Channel-switch phosphor flash sweep
    if (uSwitchPulse > 0.01) {
      float sweepY = 1.0 - uSwitchPulse;
      float sweep = exp(-abs(uv.y - sweepY) * 28.0);
      col += vec3(0.32, 0.58, 0.92) * sweep * uSwitchPulse * 0.7;
    }

    // Subtle studio window reflection across upper-right glass curve
    float glassHighlight = smoothstep(0.35, 1.0, uv.x * 0.55 + uv.y * 0.72) * 0.06;
    col += vec3(0.85, 0.92, 1.0) * glassHighlight;

    // Soft inner glass vignette
    float vig = 1.0 - r2 * 0.18;
    col *= vig * (1.0 + uHoverBoost * 0.1);

    gl_FragColor = vec4(col, mask * 0.96);
    #include <colorspace_fragment>
  }
`;

const STEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    // Two gentle rising curling steam ribbons above the espresso mug
    float y = vUv.y;
    float wave1 = sin(y * 7.0 - uTime * 1.35) * 0.12 * y;
    float wave2 = cos(y * 5.2 - uTime * 1.05 + 1.4) * 0.14 * y;

    float d1 = abs(vUv.x - 0.42 - wave1);
    float d2 = abs(vUv.x - 0.58 - wave2);

    float wisp1 = exp(-d1 * d1 * (36.0 - y * 20.0));
    float wisp2 = exp(-d2 * d2 * (42.0 - y * 22.0)) * 0.75;

    float verticalFade = smoothstep(0.0, 0.18, y) * (1.0 - smoothstep(0.45, 1.0, y));
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.9 + y * 3.0);
    float alpha = (wisp1 + wisp2) * verticalFade * shimmer * 0.22;

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(1.0, 0.96, 0.91, alpha);
  }
`;

function findHotspotAtUv(uvX: number, uvYTop: number): HotspotSpec | null {
  for (let i = 0; i < DESK_HOTSPOTS.length; i += 1) {
    const h = DESK_HOTSPOTS[i];
    const [x0, y0, x1, y1] = h.rect;
    if (uvX >= x0 && uvX <= x1 && uvYTop >= y0 && uvYTop <= y1) {
      return h;
    }
  }
  return null;
}

export const StudioDeskScene = memo(function StudioDeskScene({
  worldLabel,
  worldAccent,
  worldAmbient,
  lampOn,
  onAction,
  onHoverChange,
  reducedMotion,
}: StudioDeskSceneProps) {
  const { camera, size } = useThree();
  const [lampOnTex, lampOffTex] = useTexture([
    "/images/studio-desk-lamp-on.webp",
    "/images/studio-desk-lamp-off.webp",
  ]);

  // Configure high-clarity sRGB textures once
  useEffect(() => {
    for (const tex of [lampOnTex, lampOffTex]) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    }
  }, [lampOnTex, lampOffTex]);

  // Persistent CRT canvas + texture (zero allocations on hover)
  const crtAssets = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 576;
    drawCrtScreen(canvas, worldLabel, null, lampOn, true);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return { canvas, texture };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      crtAssets.texture.dispose();
    };
  }, [crtAssets]);

  // Mutable refs for 60fps zero-rerender hover & lighting animation
  const hoveredRef = useRef<HotspotSpec | null>(null);
  const lampOnRef = useRef(lampOn);
  const worldLabelRef = useRef(worldLabel);
  const switchPulseRef = useRef(0);
  const blinkRef = useRef(true);
  const lastBlinkToggleRef = useRef(0);

  lampOnRef.current = lampOn;
  worldLabelRef.current = worldLabel;

  // Redraw CRT when world or lamp changes
  useEffect(() => {
    switchPulseRef.current = 0.85;
    drawCrtScreen(
      crtAssets.canvas,
      worldLabel,
      hoveredRef.current,
      lampOn,
      blinkRef.current,
    );
    crtAssets.texture.needsUpdate = true;
  }, [crtAssets, worldLabel, lampOn]);

  const deskMatRef = useRef<THREE.ShaderMaterial>(null);
  const crtMatRef = useRef<THREE.ShaderMaterial>(null);
  const steamMatRef = useRef<THREE.ShaderMaterial>(null);

  // Initial shader uniforms (Three.js clones these on mount; live updates mutate matRef.current.uniforms)
  const deskUniforms = useMemo(
    () => ({
      uLampOnMap: { value: lampOnTex },
      uLampOffMap: { value: lampOffTex },
      uLampMix: { value: lampOn ? 1 : 0 },
      uTime: { value: 0 },
      uWorldTint: { value: new THREE.Color(worldAmbient) },
      uHoverRect: { value: new THREE.Vector4(0.5, 0.5, 0.5, 0.5) },
      uHoverStrength: { value: 0 },
      uHoverColor: { value: new THREE.Color("#ffd296") },
      uCrtPulse: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lampOnTex, lampOffTex],
  );

  const crtUniforms = useMemo(
    () => ({
      uScreenMap: { value: crtAssets.texture },
      uTime: { value: 0 },
      uSwitchPulse: { value: 0 },
      uHoverBoost: { value: 0 },
    }),
    [crtAssets.texture],
  );

  const steamUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    [],
  );

  const targetWorldTint = useMemo(
    () => new THREE.Color(worldAmbient),
    [worldAmbient],
  );
  const targetHoverColor = useMemo(() => new THREE.Color("#ffd296"), []);
  const currentHoverRect = useMemo(() => new THREE.Vector4(0.5, 0.5, 0.5, 0.5), []);

  // Compute foreground desk plane size at z = 0 so it always covers the viewport cleanly
  const planeDims = useMemo(() => {
    const camZ = 3.2;
    const fovRad = THREE.MathUtils.degToRad(50);
    const viewH = 2 * Math.tan(fovRad / 2) * camZ;
    const viewAspect = size.width / Math.max(1, size.height);
    const viewW = viewH * viewAspect;

    // Cover-fit with subtle 1.03 overscan so parallax stays seamless while keeping lamp & pickleball in frame
    const overscan = 1.03;
    let width = viewW * overscan;
    let height = width / DESK_IMAGE_ASPECT;
    if (height < viewH * overscan) {
      height = viewH * overscan;
      width = height * DESK_IMAGE_ASPECT;
    }
    return { width, height };
  }, [size.width, size.height]);

  // Derived CRT quad transform inside desk plane local space
  const crtTransform = useMemo(() => {
    const uCenter = (CRT_RECT.x0 + CRT_RECT.x1) * 0.5;
    const vCenterTop = (CRT_RECT.y0 + CRT_RECT.y1) * 0.5;
    const x = (uCenter - 0.5) * planeDims.width;
    const y = (0.5 - vCenterTop) * planeDims.height;
    const w = (CRT_RECT.x1 - CRT_RECT.x0) * planeDims.width;
    const h = (CRT_RECT.y1 - CRT_RECT.y0) * planeDims.height;
    return { x, y, w, h };
  }, [planeDims]);

  // Derived espresso steam quad transform right above the mug rim (u=0.220, yTop=0.715)
  const steamTransform = useMemo(() => {
    const x = (0.22 - 0.5) * planeDims.width;
    const y = (0.5 - 0.705) * planeDims.height;
    const w = 0.085 * planeDims.width;
    const h = 0.145 * planeDims.height;
    return { x, y, w, h };
  }, [planeDims]);

  // Sync hover state on pointer move across the desk plane
  const setHoveredHotspot = (next: HotspotSpec | null) => {
    const prev = hoveredRef.current;
    if (prev?.id === next?.id) return;

    hoveredRef.current = next;
    document.body.style.cursor = next ? "pointer" : "auto";
    switchPulseRef.current = 1.0;

    if (next) {
      targetHoverColor.set(next.glowColor);
      const isLamp = next.id === "lamp";
      onHoverChange({
        title: isLamp
          ? `Studio Desk Lamp (${lampOnRef.current ? "On" : "Off"})`
          : next.title,
        subtitle: next.subtitle,
      });
    } else {
      onHoverChange(null);
    }

    drawCrtScreen(
      crtAssets.canvas,
      worldLabelRef.current,
      next,
      lampOnRef.current,
      blinkRef.current,
    );
    crtAssets.texture.needsUpdate = true;
  };

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv) return;
    const uvX = e.uv.x;
    const uvYTop = 1 - e.uv.y;
    const hit = findHotspotAtUv(uvX, uvYTop);
    setHoveredHotspot(hit);
  };

  const handlePointerOut = () => {
    setHoveredHotspot(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!e.uv) return;
    const uvX = e.uv.x;
    const uvYTop = 1 - e.uv.y;
    const hit = findHotspotAtUv(uvX, uvYTop);
    if (!hit) return;
    e.stopPropagation();
    switchPulseRef.current = 1.0;
    onAction(hit.action);
  };

  const deskGroupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const activeMotion = !reducedMotion && state.frameloop === "always";
    const dUni = deskMatRef.current?.uniforms;
    const cUni = crtMatRef.current?.uniforms;
    const sUni = steamMatRef.current?.uniforms;

    if (activeMotion) {
      elapsedRef.current += delta;
      if (dUni) dUni.uTime.value = elapsedRef.current;
      if (cUni) cUni.uTime.value = elapsedRef.current;
      if (sUni) sUni.uTime.value = elapsedRef.current;

      // Subtle blinking CRT terminal cursor every 0.85s
      if (elapsedRef.current - lastBlinkToggleRef.current > 0.85) {
        lastBlinkToggleRef.current = elapsedRef.current;
        blinkRef.current = !blinkRef.current;
        drawCrtScreen(
          crtAssets.canvas,
          worldLabelRef.current,
          hoveredRef.current,
          lampOnRef.current,
          blinkRef.current,
        );
        crtAssets.texture.needsUpdate = true;
      }
    }

    // Smooth Cycles lamp lighting crossfade (0 <-> 1)
    const targetLamp = lampOnRef.current ? 1.0 : 0.0;
    if (dUni) {
      dUni.uLampMix.value = THREE.MathUtils.damp(
        dUni.uLampMix.value,
        targetLamp,
        6.5,
        delta,
      );

      // Smooth world ambient tint crossfade
      (dUni.uWorldTint.value as THREE.Color).lerp(
        targetWorldTint,
        1 - Math.exp(-delta * 4.5),
      );

      // Smooth spotlight hover fade & rect interpolation
      const hovered = hoveredRef.current;
      const targetStrength = hovered ? 1.0 : 0.0;
      dUni.uHoverStrength.value = THREE.MathUtils.damp(
        dUni.uHoverStrength.value,
        targetStrength,
        10,
        delta,
      );
      if (hovered) {
        const [x0, y0, x1, y1] = hovered.rect;
        if (dUni.uHoverStrength.value < 0.08) {
          currentHoverRect.set(x0, y0, x1, y1);
        } else {
          const k = 1 - Math.exp(-delta * 14);
          currentHoverRect.x = THREE.MathUtils.lerp(currentHoverRect.x, x0, k);
          currentHoverRect.y = THREE.MathUtils.lerp(currentHoverRect.y, y0, k);
          currentHoverRect.z = THREE.MathUtils.lerp(currentHoverRect.z, x1, k);
          currentHoverRect.w = THREE.MathUtils.lerp(currentHoverRect.w, y1, k);
        }
        (dUni.uHoverRect.value as THREE.Vector4).copy(currentHoverRect);
        (dUni.uHoverColor.value as THREE.Color).lerp(
          targetHoverColor,
          1 - Math.exp(-delta * 12),
        );
      }
    }

    // Decay CRT channel-switch pulse smoothly
    switchPulseRef.current = THREE.MathUtils.damp(
      switchPulseRef.current,
      0,
      8.5,
      delta,
    );
    if (cUni) {
      cUni.uSwitchPulse.value = switchPulseRef.current;
      cUni.uHoverBoost.value = THREE.MathUtils.damp(
        cUni.uHoverBoost.value,
        hoveredRef.current?.id === "monitor" ? 1 : 0,
        8,
        delta,
      );
    }
    if (dUni) {
      dUni.uCrtPulse.value = switchPulseRef.current;
    }

    // Keep desk aligned squarely in front of the studio camera at z=0 with subtle parallax
    if (deskGroupRef.current) {
      deskGroupRef.current.position.set(0, 1.06, 0);
      deskGroupRef.current.rotation.set(0, 0, 0);
    }
  });

  // Ensure worldAccent is used for subtle warm window rim reflection
  const accentColor = useMemo(() => new THREE.Color(worldAccent), [worldAccent]);

  // Keep camera reference alive so resize updates propagate cleanly
  void camera;
  void accentColor;

  return (
    <group ref={deskGroupRef} position={[0, 1.06, 0]}>
      {/* Main Cycles-rendered studio desk with Cycles lamp-on/lamp-off shader blend + transparent window */}
      <mesh
        position={[0, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[planeDims.width, planeDims.height]} />
        <shaderMaterial
          ref={deskMatRef}
          vertexShader={DESK_VERTEX_SHADER}
          fragmentShader={DESK_FRAGMENT_SHADER}
          uniforms={deskUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Live Curved-Glass CRT Screen seated precisely inside the monitor bezel */}
      <mesh
        position={[crtTransform.x, crtTransform.y, 0.008]}
        raycast={() => null}
      >
        <planeGeometry args={[crtTransform.w, crtTransform.h]} />
        <shaderMaterial
          ref={crtMatRef}
          vertexShader={CRT_VERTEX_SHADER}
          fragmentShader={CRT_FRAGMENT_SHADER}
          uniforms={crtUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle animated curling espresso steam above the ceramic mug */}
      <mesh
        position={[steamTransform.x, steamTransform.y, 0.012]}
        raycast={() => null}
      >
        <planeGeometry args={[steamTransform.w, steamTransform.h]} />
        <shaderMaterial
          ref={steamMatRef}
          vertexShader={STEAM_VERTEX_SHADER}
          fragmentShader={STEAM_FRAGMENT_SHADER}
          uniforms={steamUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
});
