"use client";

import { DocumentViewer } from "@/components/files/DocumentViewer";
import { FileIcon } from "@/components/files/FileIcon";
import { useUi } from "@/components/providers/UiProvider";
import { Badge } from "@/components/ui/Badge";
import type { FileItem } from "@/lib/data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Download,
  Eye,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
  Star,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

export function FileCard({
  item,
  selectable = true,
  shared = false,
  onOpenFolder,
}: {
  item: FileItem;
  selectable?: boolean;
  shared?: boolean;
  onOpenFolder?: (name: string) => void;
}) {
  const { toast } = useUi();
  const [selected, setSelected] = useState(false);
  const [fav, setFav] = useState(!!item.favorite);
  const [likes, setLikes] = useState(item.likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(item.comments ?? 0);
  const [previewOpen, setPreviewOpen] = useState(false);

  const openItem = () => {
    if (item.type === "folder") {
      onOpenFolder?.(item.name);
      return;
    }
    setPreviewOpen(true);
  };

  return (
    <>
      <motion.article
        layout
        className={cn(
          "group relative border-b border-line bg-surface px-3 py-3 transition hover:bg-accent-soft/40",
          selected && "bg-accent-soft",
        )}
      >
        <div className="flex gap-3">
          {selectable && (
            <label
              className="mt-3 flex cursor-pointer items-start"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => setSelected((v) => !v)}
                className="h-4 w-4 rounded border-line accent-[var(--brand)]"
              />
            </label>
          )}

          <button
            type="button"
            onClick={openItem}
            className="mt-0.5 shrink-0 rounded-lg outline-none transition focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <FileIcon
              type={item.type}
              shared={shared || item.type === "folder"}
              size={48}
            />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={openItem}
                  className="truncate text-left text-[15px] font-semibold text-brand transition hover:underline"
                >
                  {item.name}
                </button>
                <p className="mt-0.5 text-sm text-muted">
                  {item.modified} por{" "}
                  <span className="text-ink-soft">{item.author}</span>
                  {item.size ? ` · ${item.size}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                {item.type !== "folder" && (
                  <>
                    <ActionChip icon={Eye} label="Abrir" onClick={openItem} />
                    <ActionChip
                      icon={Download}
                      label="Baixar"
                      onClick={() => toast(`Download · ${item.name}`)}
                    />
                  </>
                )}
                <ActionChip
                  icon={MoreHorizontal}
                  label="Mais"
                  onClick={() => toast("Mais opções (demo)")}
                />
              </div>
            </div>

            <p className="mt-1 line-clamp-2 text-sm text-ink-soft sm:line-clamp-1">
              {item.description || "Sem descrição"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {(item.tags?.length ?? 0) > 0 ? (
                item.tags!.map((tag) => (
                  <Badge key={tag} tone="muted">
                    {tag}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-muted">Sem marcas</span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setFav((v) => !v);
                  toast(
                    fav
                      ? "Removido dos favoritos"
                      : "Adicionado aos favoritos",
                  );
                }}
                className={cn(
                  "inline-flex items-center gap-1 rounded px-2 py-1 text-xs transition",
                  fav
                    ? "text-brand"
                    : "text-muted hover:bg-surface hover:text-ink",
                )}
              >
                <Star className={cn("h-3.5 w-3.5", fav && "fill-current")} />
                Favorito
              </button>
              <button
                type="button"
                onClick={() => {
                  setLiked((v) => !v);
                  setLikes((n) => (liked ? n - 1 : n + 1));
                }}
                className={cn(
                  "inline-flex items-center gap-1 rounded px-2 py-1 text-xs transition",
                  liked
                    ? "text-brand"
                    : "text-muted hover:bg-surface hover:text-ink",
                )}
              >
                <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
                Curtir {likes}
              </button>
              <button
                type="button"
                onClick={() => {
                  setComments((n) => n + 1);
                  toast("Comentário adicionado (demo)");
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-muted transition hover:bg-surface hover:text-ink"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Comentário {comments}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `${window.location.origin}/partilhados?file=${item.id}`,
                    );
                    toast("Link de partilha copiado");
                  } catch {
                    toast("Partilha simulada");
                  }
                }}
                className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-muted transition hover:bg-surface hover:text-ink"
              >
                <Share2 className="h-3.5 w-3.5" />
                Partilhar
              </button>
            </div>
          </div>
        </div>
      </motion.article>

      <DocumentViewer
        item={item}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
}

function ActionChip({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-soft shadow-sm transition hover:border-brand/30 hover:text-brand"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
