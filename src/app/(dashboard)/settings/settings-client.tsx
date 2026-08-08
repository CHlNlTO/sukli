"use client";

import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import { StatefulButton } from "@/components/motion/button";
import { Input } from "@/components/motion/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/motion/select";
import {
  SHADER_PRESETS,
  ShaderPreview,
  readShaderEnabled,
  readShaderVariant,
  writeShaderEnabled,
  writeShaderVariant,
} from "@/features/dashboard/components/shader-banner";
import { cn } from "@/lib/utils";

type Profile = {
  default_currency: string;
  has_custom_gemini_api_key?: boolean;
  email?: string;
};

const currencies = ["PHP", "USD", "EUR", "JPY", "GBP"];

function emitToast(
  title: string,
  description?: string,
  status: "success" | "error" | "info" = "info"
) {
  window.dispatchEvent(
    new CustomEvent("sukli:toast", {
      detail: { title, description, status },
    })
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const hasDescription = Boolean(description);

  return (
    <section className="border-border bg-card overflow-hidden rounded-xl border">
      <div
        className={cn(
          "border-border border-b px-3.5",
          hasDescription ? "py-2.5" : "flex min-h-[3.25rem] items-center py-2.5"
        )}
      >
        <div>
          <h2 className="text-foreground text-[13px] font-semibold tracking-tight">
            {title}
          </h2>
          {hasDescription ? (
            <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="space-y-3 p-3.5">{children}</div>
    </section>
  );
}

export function SettingsClient() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [currency, setCurrency] = useState("PHP");
  const [geminiKey, setGeminiKey] = useState("");
  const [shaderEnabled, setShaderEnabled] = useState(true);
  const [shaderVariant, setShaderVariant] = useState(SHADER_PRESETS[0].id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setShaderEnabled(readShaderEnabled());
    setShaderVariant(readShaderVariant());
    void (async () => {
      const res = await fetch("/api/profile");
      if (!res.ok) return;
      const data = (await res.json()) as Profile;
      setProfile(data);
      setCurrency(data.default_currency || "PHP");
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        default_currency: currency,
      };
      if (geminiKey.trim()) {
        body.custom_gemini_api_key = geminiKey.trim();
      }
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to save settings");
      }
      writeShaderEnabled(shaderEnabled);
      writeShaderVariant(shaderVariant);
      emitToast("Settings saved", undefined, "success");
      setGeminiKey("");
    } catch (error) {
      emitToast(
        error instanceof Error ? error.message : "Failed to save settings",
        undefined,
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <header className="space-y-0.5 px-0.5">
        <h1 className="text-base font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-xs">
          {profile?.email || "Preferences for this device and account"}
        </p>
      </header>

      <SettingsSection
        title="Currency"
        description="Used as the default for new transactions."
      >
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className="h-11 rounded-lg text-sm">
            <SelectValue placeholder="PHP" />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsSection>

      <SettingsSection
        title="Appearance"
        description="Theme is saved only on this device."
      >
        <div className="border-border bg-background/60 flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
          <div>
            <p className="text-xs font-medium">Theme</p>
            <p className="text-muted-foreground text-[11px]">Light or dark</p>
          </div>
          <ThemeToggle
            variant="circle-blur"
            aria-label="Toggle theme"
            iconClassName="size-4"
            className="hover:bg-muted size-8 rounded-full"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !shaderEnabled;
            setShaderEnabled(next);
            writeShaderEnabled(next);
          }}
          className={cn(
            "border-border bg-background/60 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors",
            "hover:bg-muted/40"
          )}
        >
          <span>
            <span className="block text-xs font-medium">Shader banner</span>
            <span className="text-muted-foreground block text-[11px]">
              Soft band above the wallet
            </span>
          </span>
          <span
            className={cn(
              "inline-flex h-5 w-9 items-center rounded-full px-0.5 transition-colors",
              shaderEnabled ? "bg-primary" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "bg-background size-4 rounded-full shadow-sm transition-transform",
                shaderEnabled ? "translate-x-4" : "translate-x-0"
              )}
            />
          </span>
        </button>

        {shaderEnabled ? (
          <div className="space-y-1.5">
            <p className="text-xs font-medium">Shader style</p>
            <div className="grid grid-cols-[minmax(0,1fr)_6.75rem] items-center gap-2.5">
              <Select
                value={shaderVariant}
                onValueChange={(id) => {
                  setShaderVariant(id);
                  writeShaderVariant(id);
                }}
              >
                <SelectTrigger className="h-11 rounded-lg text-sm">
                  <SelectValue placeholder="Mesh" />
                </SelectTrigger>
                <SelectContent>
                  {SHADER_PRESETS.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ShaderPreview
                variantId={shaderVariant}
                className="h-11 w-full"
              />
            </div>
          </div>
        ) : null}
      </SettingsSection>

      <SettingsSection
        title="Gemini API"
        description={
          profile?.has_custom_gemini_api_key
            ? "A custom key is already saved. Paste a new one to replace it."
            : "Optional override for receipt parsing."
        }
      >
        <Input
          type="password"
          name="gemini_api_key"
          autoComplete="off"
          spellCheck={false}
          value={geminiKey}
          onChange={setGeminiKey}
          placeholder="Paste API key…"
          classNames={{
            field: "h-9 rounded-lg",
            input: "text-sm",
          }}
        />
      </SettingsSection>

      <StatefulButton
        type="button"
        onClick={save}
        state={saving ? "loading" : "idle"}
        loadingText="Saving…"
        className="h-10 w-full text-sm"
      >
        Save changes
      </StatefulButton>
    </div>
  );
}
