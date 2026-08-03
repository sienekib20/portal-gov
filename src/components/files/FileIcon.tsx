import type { FileItem } from "@/lib/data";
import { cn } from "@/lib/utils";
import Image from "next/image";

const iconSrc: Record<FileItem["type"], string> = {
  folder: "/icons/folder.svg",
  docx: "/icons/x-office-document.svg",
  pdf: "/icons/application-pdf.svg",
  xlsx: "/icons/x-office-spreadsheet.svg",
  image: "/icons/x-office-document.svg",
};

export function FileIcon({
  type,
  shared = false,
  size = 48,
  className,
}: {
  type: FileItem["type"];
  shared?: boolean;
  size?: number;
  className?: string;
}) {
  const src =
    type === "folder" && shared ? "/icons/folder-shared.svg" : iconSrc[type];

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-contain"
        unoptimized
      />
    </span>
  );
}
