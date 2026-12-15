"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type BoxesFade = "none" | "radial" | "top" | "bottom" | "left" | "right";

export interface BoxesProps extends React.HTMLAttributes<HTMLDivElement> {
    /** How many tiles lift on their own: 0 = pointer only, 1 = balanced, 2 = busy. */
    activity?: number;
    /** Grid line color (any valid CSS color or CSS variable). */
    color?: string;
    /** Palette of 2 to 8 CSS colors for lifted tiles. */
    colors?: string[];
    /** Edge mask fade direction. */
    fade?: BoxesFade;
    /** CSS background fallback shown before WebGL2 mounts or if unsupported. */
    fallback?: string;
    /** Film grain intensity from 0 to 1. */
    grain?: number;
    /** Follow non-touch pointer hover and ripple on press. */
    interactive?: boolean;
    /** How high a tile rises as a share of its side (1 = cube). */
    lift?: number;
    /** Grid line width in CSS pixels. */
    lineWidth?: number;
    /** Overall scene opacity from 0 to 1. */
    opacity?: number;
    /** Hold the current frame. */
    paused?: boolean;
    /** Render scale from 0.25 to 1 (DPR capped at 1.5x desktop, 1x mobile). */
    quality?: number;
    /** Pointer influence radius in CSS pixels. */
    radius?: number;
    /** Seed for deterministic tile layout and colors. */
    seed?: number;
    /** Side-face shading strength from 0 to 1. */
    shade?: number;
    /** Corner-to-corner tile width in CSS pixels. */
    size?: number;
    /** Animation speed multiplier (0 holds the frame). */
    speed?: number;
    /** Viewing elevation angle in degrees above ground (35 = isometric). */
    tilt?: number;
    /** Fixed timestamp in seconds (disables animation). */
    time?: number;
    /** Color strength on lifted blocks from 0 (wireframe) to 2 (solid). */
    tint?: number;
}

const DEFAULT_COLORS = ["#7dd3fc", "#a5b4fc", "#f9a8d4", "#fde68a"];

const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Must be highp on mobile GPUs (Adreno/Mali/Apple) where mediump is fp16 and overflows/bands.
const FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform float u_size;
uniform float u_tilt;
uniform float u_lift;
uniform float u_activity;
uniform float u_shade;
uniform float u_tint;
uniform float u_lineWidth;
uniform float u_opacity;
uniform float u_grain;
uniform float u_seed;
uniform float u_isDark;

uniform vec4 u_lineColor;
uniform vec4 u_palette[8];
uniform int u_paletteCount;

uniform vec2 u_pointer;
uniform float u_pointerActive;
uniform float u_radius;

uniform vec2 u_ripplePos;
uniform float u_rippleTime;

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx + u_seed * 17.13) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx + u_seed * 13.37) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

vec2 tileToScreen(vec2 uv, float halfW, float halfH) {
    return vec2(
        (uv.x - uv.y) * halfW,
        (uv.x + uv.y) * halfH
    );
}

float smoothPulse(float phase) {
    float p = fract(phase);
    float rise = smoothstep(0.0, 0.24, p);
    float settle = 1.0 - smoothstep(0.28, 0.86, p);
    return rise * settle;
}

void tileProps(vec2 ij, float halfW, float halfH, out float h, out vec3 col, out float colorAmt) {
    vec2 r = hash22(ij);
    float r3 = hash12(ij + vec2(41.7, 19.3));

    float autoWave = 0.0;
    if (u_activity > 0.001) {
        float threshold = min(0.65, 0.16 * u_activity);
        if (r.x < threshold) {
            float rate = mix(0.14, 0.26, r.y);
            float pulse = smoothPulse(u_time * rate + r3 * 10.0);
            autoWave = pulse * mix(0.55, 1.0, r3);
        }
    }

    vec2 centerPx = tileToScreen(ij + 0.5, halfW, halfH);

    float pointerLift = 0.0;
    if (u_pointerActive > 0.001) {
        vec2 dp = centerPx - u_pointer;
        float d2 = dot(dp, dp);
        float r2 = max(1.0, u_radius * u_radius * 0.55);
        if (d2 < r2 * 4.5) {
            pointerLift = exp(-d2 / r2) * u_pointerActive;
        }
    }

    float rippleLift = 0.0;
    if (u_rippleTime >= 0.0) {
        float age = u_time - u_rippleTime;
        if (age >= 0.0 && age < 2.2) {
            float d = length(centerPx - u_ripplePos);
            float ringR = age * 360.0 * u_dpr;
            float bandW = 72.0 * u_dpr;
            float diff = d - ringR;
            if (abs(diff) < bandW * 2.5) {
                float band = exp(-(diff * diff) / (bandW * bandW));
                float decay = 1.0 - smoothstep(0.4, 2.2, age);
                rippleLift = band * decay * 0.95;
            }
        }
    }

    float rawLift = max(autoWave, max(pointerLift, rippleLift));
    h = rawLift * u_lift;
    colorAmt = clamp(rawLift, 0.0, 1.0);

    int idx = clamp(int(floor(r3 * float(u_paletteCount))), 0, max(0, u_paletteCount - 1));
    col = u_palette[idx].rgb;
}

void testCandidate(
    vec2 ij,
    float u0,
    float v0,
    float halfW,
    float halfH,
    float sinT,
    float cosT,
    float dzPerZ,
    inout float bestDist,
    inout int bestFace,
    inout float bestEdge,
    inout vec3 bestCol,
    inout float bestColorAmt
) {
    float h;
    vec3 col;
    float amt;
    tileProps(ij, halfW, halfH, h, col, amt);

    if (h <= 0.002) return;
    float hDz = h * dzPerZ;

    // 1. Top face: z = h
    float tu = u0 - hDz - ij.x;
    float tv = v0 - hDz - ij.y;
    if (tu >= 0.0 && tu <= 1.0 && tv >= 0.0 && tv <= 1.0) {
        float dist = ((ij.x + tu) + (ij.y + tv)) * cosT - h * sinT;
        if (dist < bestDist) {
            bestDist = dist;
            bestFace = 1;
            bestEdge = min(min(tu, 1.0 - tu), min(tv, 1.0 - tv));
            bestCol = col;
            bestColorAmt = amt;
        }
    }

    // 2. Left-front face: u = ij.x, v in [ij.y, ij.y+1], z in [0, h]
    float lDz = u0 - ij.x;
    if (lDz >= 0.0 && lDz <= hDz) {
        float lv = v0 - lDz - ij.y;
        float lz = lDz / max(0.0001, dzPerZ);
        if (lv >= 0.0 && lv <= 1.0 && lz >= 0.0 && lz <= h) {
            float dist = (ij.x + (ij.y + lv)) * cosT - lz * sinT;
            if (dist < bestDist) {
                bestDist = dist;
                bestFace = 2;
                bestEdge = min(min(lv, 1.0 - lv), min(lz, h - lz) * dzPerZ);
                bestCol = col;
                bestColorAmt = amt;
            }
        }
    }

    // 3. Right-front face: v = ij.y, u in [ij.x, ij.x+1], z in [0, h]
    float rDz = v0 - ij.y;
    if (rDz >= 0.0 && rDz <= hDz) {
        float ru = u0 - rDz - ij.x;
        float rz = rDz / max(0.0001, dzPerZ);
        if (ru >= 0.0 && ru <= 1.0 && rz >= 0.0 && rz <= h) {
            float dist = ((ij.x + ru) + ij.y) * cosT - rz * sinT;
            if (dist < bestDist) {
                bestDist = dist;
                bestFace = 3;
                bestEdge = min(min(ru, 1.0 - ru), min(rz, h - rz) * dzPerZ);
                bestCol = col;
                bestColorAmt = amt;
            }
        }
    }
}

void main() {
    vec2 fragPx = gl_FragCoord.xy;
    float halfW = max(8.0, u_size * 0.5) * u_dpr;
    float sinT = sin(u_tilt);
    float cosT = cos(u_tilt);
    float halfH = max(2.0, halfW * sinT);
    float hScale = halfW * 1.41421356 * cosT;
    float dzPerZ = hScale / (2.0 * halfH);

    vec2 centered = fragPx - u_res * 0.5;
    float u0 = 0.5 * (centered.x / halfW + centered.y / halfH);
    float v0 = 0.5 * (centered.y / halfH - centered.x / halfW);

    float ci = floor(u0);
    float cj = floor(v0);

    float bestDist = (u0 + v0) * cosT;
    int bestFace = 0;
    vec2 gf = vec2(u0 - ci, v0 - cj);
    float bestEdge = min(min(gf.x, 1.0 - gf.x), min(gf.y, 1.0 - gf.y));
    vec3 bestCol = vec3(0.0);
    float bestColorAmt = 0.0;

    float gH;
    vec3 gCol;
    float gAmt;
    tileProps(vec2(ci, cj), halfW, halfH, gH, gCol, gAmt);
    if (gH <= 0.002) {
        if (gAmt > 0.002) {
            bestCol = gCol;
            bestColorAmt = gAmt;
        }
    } else {
        float hDz = gH * dzPerZ;
        float tu = u0 - hDz - ci;
        float tv = v0 - hDz - cj;
        if (tu >= 0.0 && tu <= 1.0 && tv >= 0.0 && tv <= 1.0) {
            float dist = ((ci + tu) + (cj + tv)) * cosT - gH * sinT;
            if (dist < bestDist) {
                bestDist = dist;
                bestFace = 1;
                bestEdge = min(min(tu, 1.0 - tu), min(tv, 1.0 - tv));
                bestCol = gCol;
                bestColorAmt = gAmt;
            }
        }
        float lDz = u0 - ci;
        if (lDz >= 0.0 && lDz <= hDz) {
            float lv = v0 - lDz - cj;
            float lz = lDz / max(0.0001, dzPerZ);
            if (lv >= 0.0 && lv <= 1.0 && lz >= 0.0 && lz <= gH) {
                float dist = (ci + (cj + lv)) * cosT - lz * sinT;
                if (dist < bestDist) {
                    bestDist = dist;
                    bestFace = 2;
                    bestEdge = min(min(lv, 1.0 - lv), min(lz, gH - lz) * dzPerZ);
                    bestCol = gCol;
                    bestColorAmt = gAmt;
                }
            }
        }
        float rDz = v0 - cj;
        if (rDz >= 0.0 && rDz <= hDz) {
            float ru = u0 - rDz - ci;
            float rz = rDz / max(0.0001, dzPerZ);
            if (ru >= 0.0 && ru <= 1.0 && rz >= 0.0 && rz <= gH) {
                float dist = ((ci + ru) + cj) * cosT - rz * sinT;
                if (dist < bestDist) {
                    bestDist = dist;
                    bestFace = 3;
                    bestEdge = min(min(ru, 1.0 - ru), min(rz, gH - rz) * dzPerZ);
                    bestCol = gCol;
                    bestColorAmt = gAmt;
                }
            }
        }
    }

    testCandidate(vec2(ci - 1.0, cj), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);
    testCandidate(vec2(ci, cj - 1.0), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);
    testCandidate(vec2(ci - 1.0, cj - 1.0), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);

    if (u_lift * dzPerZ > 0.95) {
        testCandidate(vec2(ci - 2.0, cj - 1.0), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);
        testCandidate(vec2(ci - 1.0, cj - 2.0), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);
        testCandidate(vec2(ci - 2.0, cj - 2.0), u0, v0, halfW, halfH, sinT, cosT, dzPerZ, bestDist, bestFace, bestEdge, bestCol, bestColorAmt);
    }

    float linePx = max(0.65, u_lineWidth) * u_dpr;
    float edgePx = bestEdge * halfW * 1.41421356;
    float lineMask = 1.0 - smoothstep(linePx * 0.35, linePx * 1.4, edgePx);

    vec3 outRgb = vec3(0.0);
    float outAlpha = 0.0;

    if (bestFace == 0) {
        if (bestColorAmt > 0.002 && u_tint > 0.001) {
            float tAlpha = bestColorAmt * clamp(u_tint * 0.45, 0.0, 0.9);
            outRgb = bestCol;
            outAlpha = tAlpha;
        }
        float baseLineA = u_lineColor.a * 0.22;
        float lineA = lineMask * baseLineA;
        outRgb = mix(outRgb, u_lineColor.rgb, lineA / max(0.001, max(outAlpha, lineA)));
        outAlpha = max(outAlpha, lineA);
    } else {
        float faceShade = 1.0;
        if (bestFace == 2) faceShade = 1.0 - u_shade * 0.48;
        if (bestFace == 3) faceShade = 1.0 - u_shade * 0.78;

        if (u_tint > 0.001) {
            float baseFillAlpha = mix(0.24, 0.95, clamp(u_tint * 0.5, 0.0, 1.0));
            if (u_isDark < 0.5) {
                vec3 pastel = mix(vec3(1.0), bestCol, clamp(0.45 * u_tint, 0.0, 1.0));
                outRgb = pastel * faceShade;
                outAlpha = bestColorAmt * baseFillAlpha;
            } else {
                float lumScale = mix(0.45, 0.95, clamp(u_tint * 0.5, 0.0, 1.0));
                outRgb = bestCol * faceShade * lumScale;
                outAlpha = max(0.75, bestColorAmt * baseFillAlpha);
            }
        }

        float liftedLineA = u_lineColor.a * mix(0.32, 0.65, bestColorAmt);
        outRgb = mix(outRgb, u_lineColor.rgb, lineMask * 0.7);
        outAlpha = max(outAlpha, lineMask * liftedLineA);
    }

    if (u_grain > 0.001) {
        float g = (hash12(fragPx + fract(u_time) * 100.0) - 0.5) * u_grain * 0.14;
        outRgb = clamp(outRgb + g, 0.0, 1.0);
    }

    float finalAlpha = clamp(outAlpha, 0.0, 1.0) * clamp(u_opacity, 0.0, 1.0);
    fragColor = vec4(outRgb * finalAlpha, finalAlpha);
}
`;

function resolveCssColor(cssColor: string, probeEl: HTMLElement | null): [number, number, number, number] {
    if (!probeEl || typeof window === "undefined") {
        return [0.7, 0.75, 0.85, 1];
    }

    probeEl.style.color = cssColor;
    const computed = getComputedStyle(probeEl).color;

    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0.7, 0.75, 0.85, 1];

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = computed || cssColor;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255, data[3] / 255];
}

function detectDarkSurface(el: HTMLElement | null): boolean {
    if (!el || typeof window === "undefined") return true;
    let cur: HTMLElement | null = el;
    while (cur) {
        const bg = getComputedStyle(cur).backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
            const match = bg.match(/[\d.]+/g);
            if (match && match.length >= 3) {
                const r = Number(match[0]);
                const g = Number(match[1]);
                const b = Number(match[2]);
                const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
                return lum < 0.5;
            }
        }
        cur = cur.parentElement;
    }
    return true;
}

function getFadeMask(fade: BoxesFade): string | undefined {
    switch (fade) {
        case "top":
            return "linear-gradient(to bottom, transparent 0%, black 42%, black 100%)";
        case "bottom":
            return "linear-gradient(to top, transparent 0%, black 42%, black 100%)";
        case "left":
            return "linear-gradient(to right, transparent 0%, black 35%, black 100%)";
        case "right":
            return "linear-gradient(to left, transparent 0%, black 35%, black 100%)";
        case "radial":
            return "radial-gradient(ellipse 78% 72% at 50% 50%, black 35%, transparent 100%)";
        default:
            return undefined;
    }
}

export function Boxes({
    activity = 1,
    color = "var(--foreground)",
    colors = DEFAULT_COLORS,
    fade = "none",
    fallback,
    grain = 0,
    interactive = true,
    lift = 0.5,
    lineWidth = 1,
    opacity = 1,
    paused = false,
    quality = 1,
    radius = 110,
    seed = 0,
    shade = 0.4,
    size = 64,
    speed = 1,
    tilt = 35,
    time,
    tint = 1,
    className,
    children,
    style,
    ...rest
}: BoxesProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const probeRef = useRef<HTMLSpanElement>(null);

    const propsRef = useRef({
        activity,
        color,
        colors,
        grain,
        interactive,
        lift,
        lineWidth,
        opacity,
        paused,
        quality,
        radius,
        seed,
        shade,
        size,
        speed,
        tilt,
        time,
        tint,
    });
    propsRef.current = {
        activity,
        color,
        colors,
        grain,
        interactive,
        lift,
        lineWidth,
        opacity,
        paused,
        quality,
        radius,
        seed,
        shade,
        size,
        speed,
        tilt,
        time,
        tint,
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const root = rootRef.current;
        if (!canvas || !root) return;

        const gl = canvas.getContext("webgl2", {
            alpha: true,
            antialias: false,
            depth: false,
            stencil: false,
            premultipliedAlpha: true,
        });
        if (!gl) return;

        const compile = (type: number, src: string) => {
            const sh = gl.createShader(type);
            if (!sh) return null;
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        };

        const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        if (!vs || !fs) return;

        const prog = gl.createProgram();
        if (!prog) return;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            gl.deleteProgram(prog);
            return;
        }

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const locs = {
            res: gl.getUniformLocation(prog, "u_res"),
            dpr: gl.getUniformLocation(prog, "u_dpr"),
            time: gl.getUniformLocation(prog, "u_time"),
            size: gl.getUniformLocation(prog, "u_size"),
            tilt: gl.getUniformLocation(prog, "u_tilt"),
            lift: gl.getUniformLocation(prog, "u_lift"),
            activity: gl.getUniformLocation(prog, "u_activity"),
            shade: gl.getUniformLocation(prog, "u_shade"),
            tint: gl.getUniformLocation(prog, "u_tint"),
            lineWidth: gl.getUniformLocation(prog, "u_lineWidth"),
            opacity: gl.getUniformLocation(prog, "u_opacity"),
            grain: gl.getUniformLocation(prog, "u_grain"),
            seed: gl.getUniformLocation(prog, "u_seed"),
            isDark: gl.getUniformLocation(prog, "u_isDark"),
            lineColor: gl.getUniformLocation(prog, "u_lineColor"),
            palette: gl.getUniformLocation(prog, "u_palette[0]"),
            paletteCount: gl.getUniformLocation(prog, "u_paletteCount"),
            pointer: gl.getUniformLocation(prog, "u_pointer"),
            pointerActive: gl.getUniformLocation(prog, "u_pointerActive"),
            radius: gl.getUniformLocation(prog, "u_radius"),
            ripplePos: gl.getUniformLocation(prog, "u_ripplePos"),
            rippleTime: gl.getUniformLocation(prog, "u_rippleTime"),
        };

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );
        const coarsePointer = window.matchMedia("(pointer: coarse)");

        let isVisible = true;
        let isTabVisible = !document.hidden;
        let contextLost = false;
        let rafId = 0;
        let simTime = 2.4;
        let lastTs = performance.now();
        let adaptiveScale = 1;
        let slowFrames = 0;

        // Measure the canvas itself (which is sticky max-h-lvh), not the scrolling root
        let cachedRect = canvas.getBoundingClientRect();
        let currentDpr = 1;

        let pointerX = 0;
        let pointerY = 0;
        let pointerTarget = 0;
        let pointerSmooth = 0;
        let rippleX = 0;
        let rippleY = 0;
        let rippleTime = -10;

        let cachedColorKey = "";
        let cachedLineColor: [number, number, number, number] = [0.7, 0.7, 0.7, 1];
        let cachedPalette = new Float32Array(32);
        let cachedPaletteCount = 4;
        let cachedIsDark = 1;

        const syncColors = () => {
            const p = propsRef.current;
            const paletteInput = p.colors.slice(0, 8);
            const key = `${p.color}|${paletteInput.join(",")}`;
            if (key === cachedColorKey) return;
            cachedColorKey = key;

            cachedLineColor = resolveCssColor(p.color, probeRef.current);
            cachedIsDark = detectDarkSurface(root) ? 1 : 0;

            const arr = new Float32Array(32);
            const list = paletteInput.length >= 2 ? paletteInput : DEFAULT_COLORS;
            cachedPaletteCount = Math.min(8, list.length);
            for (let i = 0; i < cachedPaletteCount; i++) {
                const rgba = resolveCssColor(list[i], probeRef.current);
                arr[i * 4 + 0] = rgba[0];
                arr[i * 4 + 1] = rgba[1];
                arr[i * 4 + 2] = rgba[2];
                arr[i * 4 + 3] = rgba[3];
            }
            cachedPalette = arr;
        };

        const applyCanvasSize = () => {
            const p = propsRef.current;
            const maxDpr = coarsePointer.matches ? 1 : 1.5;
            const q = Math.min(1, Math.max(0.25, p.quality)) * adaptiveScale;
            currentDpr = Math.min(maxDpr, window.devicePixelRatio || 1) * q;
            const w = Math.max(1, Math.floor(cachedRect.width * currentDpr));
            const h = Math.max(1, Math.floor(cachedRect.height * currentDpr));
            // Ignore tiny 1-2px mobile viewport jitter
            if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) {
                canvas.width = w;
                canvas.height = h;
                return true;
            }
            return false;
        };

        const drawFrame = (now: number) => {
            if (contextLost) return;
            const p = propsRef.current;
            const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
            lastTs = now;

            if (!reducedMotion.matches && !p.paused && p.time === undefined) {
                simTime += dt * p.speed;
            }
            const t = p.time !== undefined ? p.time : reducedMotion.matches ? 2.4 : simTime;

            const target = reducedMotion.matches || !p.interactive ? 0 : pointerTarget;
            pointerSmooth += (target - pointerSmooth) * Math.min(1, dt * 12);

            syncColors();

            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            gl.useProgram(prog);
            gl.bindVertexArray(vao);

            gl.uniform2f(locs.res, canvas.width, canvas.height);
            gl.uniform1f(locs.dpr, currentDpr);
            gl.uniform1f(locs.time, t);
            gl.uniform1f(locs.size, p.size);
            gl.uniform1f(locs.tilt, (Math.min(82, Math.max(12, p.tilt)) * Math.PI) / 180);
            gl.uniform1f(locs.lift, p.lift);
            gl.uniform1f(locs.activity, p.activity);
            gl.uniform1f(locs.shade, p.shade);
            gl.uniform1f(locs.tint, p.tint);
            gl.uniform1f(locs.lineWidth, p.lineWidth);
            gl.uniform1f(locs.opacity, p.opacity);
            gl.uniform1f(locs.grain, p.grain);
            gl.uniform1f(locs.seed, p.seed);
            gl.uniform1f(locs.isDark, cachedIsDark);
            gl.uniform4fv(locs.lineColor, cachedLineColor);
            gl.uniform4fv(locs.palette, cachedPalette);
            gl.uniform1i(locs.paletteCount, cachedPaletteCount);

            gl.uniform2f(locs.pointer, pointerX * currentDpr, pointerY * currentDpr);
            gl.uniform1f(locs.pointerActive, pointerSmooth);
            gl.uniform1f(locs.radius, p.radius * currentDpr);
            gl.uniform2f(locs.ripplePos, rippleX * currentDpr, rippleY * currentDpr);
            gl.uniform1f(locs.rippleTime, rippleTime);

            gl.drawArrays(gl.TRIANGLES, 0, 6);
        };

        const tick = (now: number) => {
            rafId = 0;
            if (!isVisible || !isTabVisible || contextLost) return;

            const frameStart = performance.now();
            drawFrame(now);
            const elapsed = performance.now() - frameStart;
            if (elapsed > 14 && adaptiveScale > 0.65) {
                slowFrames += 1;
                if (slowFrames > 6) {
                    adaptiveScale = Math.max(0.65, adaptiveScale - 0.15);
                    slowFrames = 0;
                    applyCanvasSize();
                }
            } else {
                slowFrames = 0;
            }

            if (
                !reducedMotion.matches &&
                !propsRef.current.paused &&
                propsRef.current.time === undefined &&
                propsRef.current.speed !== 0
            ) {
                rafId = requestAnimationFrame(tick);
            }
        };

        const schedule = () => {
            if (!rafId && isVisible && isTabVisible && !contextLost) {
                lastTs = performance.now();
                rafId = requestAnimationFrame(tick);
            }
        };

        const toCenteredCoords = (clientX: number, clientY: number) => {
            const x = clientX - cachedRect.left - cachedRect.width * 0.5;
            const y = cachedRect.height * 0.5 - (clientY - cachedRect.top);
            const inside =
                clientX >= cachedRect.left &&
                clientX <= cachedRect.right &&
                clientY >= cachedRect.top &&
                clientY <= cachedRect.bottom;
            return { x, y, inside };
        };

        const onPointerMove = (e: PointerEvent) => {
            if (e.pointerType === "touch" || !propsRef.current.interactive || reducedMotion.matches) {
                return;
            }
            const pos = toCenteredCoords(e.clientX, e.clientY);
            pointerX = pos.x;
            pointerY = pos.y;
            pointerTarget = pos.inside ? 1 : 0;
            schedule();
        };

        const onPointerLeave = () => {
            pointerTarget = 0;
        };

        const onPointerDown = (e: PointerEvent) => {
            // Touch never disturbs scrolling on smartphones
            if (e.pointerType === "touch" || !propsRef.current.interactive || reducedMotion.matches) {
                return;
            }
            cachedRect = canvas.getBoundingClientRect();
            const pos = toCenteredCoords(e.clientX, e.clientY);
            if (!pos.inside) return;
            rippleX = pos.x;
            rippleY = pos.y;
            rippleTime = simTime;
            schedule();
        };

        const refreshRect = () => {
            cachedRect = canvas.getBoundingClientRect();
        };

        const updateBounds = () => {
            cachedRect = canvas.getBoundingClientRect();
            if (applyCanvasSize()) {
                drawFrame(performance.now());
            }
        };

        const io = new IntersectionObserver(
            (entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
                if (isVisible) schedule();
            },
            { threshold: 0.01 }
        );
        io.observe(root);

        const ro = new ResizeObserver(updateBounds);
        ro.observe(canvas);

        const onVis = () => {
            isTabVisible = !document.hidden;
            if (isTabVisible) schedule();
        };

        const onContextLost = (e: Event) => {
            e.preventDefault();
            contextLost = true;
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const onContextRestored = () => {
            contextLost = false;
            applyCanvasSize();
            drawFrame(performance.now());
            schedule();
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("scroll", refreshRect, { passive: true });
        document.addEventListener("mouseleave", onPointerLeave);
        document.addEventListener("visibilitychange", onVis);
        canvas.addEventListener("webglcontextlost", onContextLost);
        canvas.addEventListener("webglcontextrestored", onContextRestored);

        applyCanvasSize();
        canvas.style.opacity = "1";
        drawFrame(performance.now());
        schedule();

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            io.disconnect();
            ro.disconnect();
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("scroll", refreshRect);
            document.removeEventListener("mouseleave", onPointerLeave);
            document.removeEventListener("visibilitychange", onVis);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            canvas.removeEventListener("webglcontextrestored", onContextRestored);
            gl.deleteBuffer(buf);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(prog);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, []);

    const maskImage = getFadeMask(fade);

    return (
        <div
            ref={rootRef}
            data-slot="boxes"
            className={cn("relative overflow-x-clip", className)}
            style={fallback ? { background: fallback, ...style } : style}
            {...rest}
        >
            <span
                ref={probeRef}
                aria-hidden="true"
                className="sr-only pointer-events-none"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={
                    maskImage
                        ? {
                              maskImage,
                              WebkitMaskImage: maskImage,
                          }
                        : undefined
                }
            >
                <canvas
                    ref={canvasRef}
                    className="sticky top-0 block h-full max-h-lvh w-full opacity-0 transition-opacity duration-300 [contain:strict] will-change-transform"
                />
            </div>
            <div className="relative z-10">{children}</div>
        </div>
    );
}
