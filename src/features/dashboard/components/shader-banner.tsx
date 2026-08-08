"use client";

import { useEffect, useState, type ComponentType } from "react";
import {
  ShaderBackground,
  type ShaderBackgroundProps,
  type ShaderBackgroundVariant,
} from "@/components/motion/shader-background";
import { cn } from "@/lib/utils";

export const SHADER_STORAGE_KEY = "sukli-shader-enabled";
export const SHADER_VARIANT_KEY = "sukli-shader-variant";

export type ShaderPreset = {
  id: string;
  value: ShaderBackgroundVariant;
  label: string;
  props: Record<string, unknown>;
};

export const SHADER_PRESETS: ShaderPreset[] = [
  {
    id: "mesh-gradient",
    value: "mesh-gradient",
    label: "Mesh",
    props: {
      colors: ["#e0eaff", "#241d9a", "#f75092", "#9f50d3"],
      distortion: 0.8,
      swirl: 0.3,
      speed: 0.4,
    },
  },
  {
    id: "grain-gradient",
    value: "grain-gradient",
    label: "Grain",
    props: {
      colors: ["#7300ff", "#eba8ff", "#00bfff", "#2a00ff"],
      colorBack: "#000000",
      softness: 0.6,
      speed: 0.5,
    },
  },
  {
    id: "grain-sunset",
    value: "grain-gradient",
    label: "Grain — Sunset",
    props: {
      colors: ["#ff7a00", "#ff2e93", "#ffce54", "#8a2be2"],
      colorBack: "#1a0500",
      softness: 0.7,
      speed: 0.4,
    },
  },
  {
    id: "mesh-aurora",
    value: "mesh-gradient",
    label: "Mesh — Aurora",
    props: {
      colors: ["#00ffb2", "#0072ff", "#a200ff", "#001a2c"],
      distortion: 0.6,
      swirl: 0.5,
      speed: 0.3,
    },
  },
  {
    id: "warp",
    value: "warp",
    label: "Warp",
    props: {
      colors: ["#121212", "#9470ff", "#121212", "#8838ff"],
      speed: 0.4,
    },
  },
  {
    id: "waves",
    value: "waves",
    label: "Waves",
    props: { colorFront: "#ffbb00", colorBack: "#000000" },
  },
  {
    id: "voronoi",
    value: "voronoi",
    label: "Voronoi",
    props: { colors: ["#ff8247", "#ffe53d"], speed: 0.3 },
  },
  {
    id: "swirl",
    value: "swirl",
    label: "Swirl",
    props: {
      colorBack: "#180018",
      colors: ["#ffd1d1", "#ff8a8a", "#660000"],
      speed: 0.2,
    },
  },
  {
    id: "dot-orbit",
    value: "dot-orbit",
    label: "Orbit",
    props: {
      colors: ["#ffc96b", "#ff6200", "#ff2f00"],
      colorBack: "#000000",
      speed: 0.6,
    },
  },
  {
    id: "neuro-noise",
    value: "neuro-noise",
    label: "Neuro",
    props: {
      colorFront: "#ffffff",
      colorMid: "#47a6ff",
      colorBack: "#000000",
      speed: 0.4,
    },
  },
  {
    id: "god-rays",
    value: "god-rays",
    label: "Rays",
    props: {
      colors: ["#ffcc66", "#ff6a00"],
      colorBack: "#000000",
      speed: 0.4,
    },
  },
  {
    id: "static-mesh-dusk",
    value: "static-mesh-gradient",
    label: "Static Mesh — Dusk",
    props: { colors: ["#2b1055", "#7597de", "#f6a1c8", "#0d0221"] },
  },
];

const Background = ShaderBackground as ComponentType<
  ShaderBackgroundProps & Record<string, unknown>
>;

export function ShaderPreview({
  variantId,
  className,
}: {
  variantId: string;
  className?: string;
}) {
  const current =
    SHADER_PRESETS.find((p) => p.id === variantId) ?? SHADER_PRESETS[0];

  return (
    <div
      className={cn(
        "border-border relative h-16 overflow-hidden rounded-xl border",
        className
      )}
      aria-hidden
    >
      <Background
        key={current.id}
        variant={current.value}
        className="absolute inset-0 h-full w-full"
        {...current.props}
      />
    </div>
  );
}

export function readShaderEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(SHADER_STORAGE_KEY);
    if (raw === null) return true;
    return raw === "1" || raw === "true";
  } catch {
    return true;
  }
}

export function writeShaderEnabled(enabled: boolean) {
  try {
    localStorage.setItem(SHADER_STORAGE_KEY, enabled ? "1" : "0");
    window.dispatchEvent(
      new CustomEvent("sukli:shader-changed", { detail: { enabled } })
    );
  } catch {
    /* ignore */
  }
}

export function readShaderVariant(): string {
  if (typeof window === "undefined") return SHADER_PRESETS[0].id;
  try {
    const raw = localStorage.getItem(SHADER_VARIANT_KEY);
    if (raw && SHADER_PRESETS.some((p) => p.id === raw)) return raw;
  } catch {
    /* ignore */
  }
  return SHADER_PRESETS[0].id;
}

export function writeShaderVariant(id: string) {
  try {
    localStorage.setItem(SHADER_VARIANT_KEY, id);
    window.dispatchEvent(
      new CustomEvent("sukli:shader-changed", { detail: { variant: id } })
    );
  } catch {
    /* ignore */
  }
}

export function ShaderBanner({ className }: { className?: string }) {
  const [enabled, setEnabled] = useState(true);
  const [variantId, setVariantId] = useState(SHADER_PRESETS[0].id);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setEnabled(readShaderEnabled());
    setVariantId(readShaderVariant());
    setMounted(true);
    const onChange = () => {
      setEnabled(readShaderEnabled());
      setVariantId(readShaderVariant());
    };
    window.addEventListener("sukli:shader-changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("sukli:shader-changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  if (!mounted || !enabled) return null;

  const current =
    SHADER_PRESETS.find((p) => p.id === variantId) ?? SHADER_PRESETS[0];

  return (
    <div
      className={cn(
        "border-border relative h-24 overflow-hidden rounded-2xl border sm:h-28",
        className
      )}
    >
      <Background
        key={current.id}
        variant={current.value}
        className="absolute inset-0 h-full w-full"
        {...current.props}
      />
      <div className="from-background/40 absolute inset-0 bg-gradient-to-t to-transparent" />
      <div className="relative z-10 flex h-full items-end px-4 pb-3">
        <p className="text-xs font-medium text-white/90 drop-shadow-sm">
          Sukli
        </p>
      </div>
    </div>
  );
}
