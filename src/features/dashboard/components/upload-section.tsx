"use client";

import { FileUpload } from "@/components/motion/file-upload";
import { ParsedReceiptCard } from "@/features/transactions/components/parsed-receipt-card";
import { useFileUpload } from "@/features/file-upload/hooks/use-file-upload";

export function UploadSection() {
  const {
    uploadedImages,
    isUploading,
    uploadFiles,
    removeImage,
    saveTransaction,
  } = useFileUpload();

  return (
    <div className="space-y-4">
      <FileUpload
        accept="image/png,image/jpeg,image/webp"
        multiple
        maxFiles={10}
        disabled={isUploading}
        title="Drop receipt images"
        description="PNG, JPG, or WebP — up to 10 files"
        browseLabel="Browse"
        className="border-border bg-card rounded-[2rem] border p-2"
        onFilesAdded={(_items, files) => {
          uploadFiles(files);
        }}
      />

      {uploadedImages.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {uploadedImages.map((image) => (
            <ParsedReceiptCard
              key={image.id}
              image={image}
              onSave={saveTransaction}
              onDiscard={removeImage}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
