"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { UploadSection } from "@/features/dashboard/components/upload-section";

export default function UploadReceiptPage() {
  const router = useRouter();

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-full transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h1 className="text-base font-semibold tracking-tight">
            Upload receipt
          </h1>
          <p className="text-muted-foreground text-xs">
            Drop an image to parse with Gemini
          </p>
        </div>
      </div>

      <UploadSection />
    </div>
  );
}
