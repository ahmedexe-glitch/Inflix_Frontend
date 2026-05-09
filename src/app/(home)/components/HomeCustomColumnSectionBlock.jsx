"use client";

import Image from "next/image";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

const isBlockEmpty = (b) =>
  b.type === "image" ? !b.image : !(b.body && String(b.body).trim());

export default function HomeCustomColumnSectionBlock({ sec }) {
  if (!sec) return null;
  const rawBlocks = Array.isArray(sec.blocks) ? sec.blocks : [];
  const blocksLayout = ["single", "double", "triple"].includes(sec.blocksLayout)
    ? sec.blocksLayout
    : "single";

  const visibleBlocks = rawBlocks
    .map((blk, idx) => ({ blk, i: idx }))
    .filter((item) => !isBlockEmpty(item.blk));

  if (visibleBlocks.length === 0) return null;

  const cols = blocksLayout === "single" ? 1 : blocksLayout === "double" ? 2 : 3;
  const gridColsClass =
    blocksLayout === "single"
      ? "grid-cols-1"
      : blocksLayout === "double"
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const nextIsEmpty = (idx) =>
    idx + 1 < rawBlocks.length && isBlockEmpty(rawBlocks[idx + 1]);
  const colSpanClass = (fullWidth) =>
    !fullWidth
      ? ""
      : blocksLayout === "double"
        ? "md:col-span-2"
        : "md:col-span-2 lg:col-span-3";

  const isSingleTextBlock =
    blocksLayout === "single" &&
    visibleBlocks.length === 1 &&
    visibleBlocks[0]?.blk?.type === "text";

  const rows = [];
  for (let i = 0; i < visibleBlocks.length; i += cols) {
    rows.push(visibleBlocks.slice(i, i + cols));
  }

  return (
    <section className="w-full py-14 md:py-20 px-4 md:px-6 bg-inflix-light">
      <div className="w-full max-w-7xl mx-auto">
        <div className="rounded-sm overflow-hidden bg-white shadow-sm p-6">
          <div className={`grid gap-6 lg:gap-8 ${gridColsClass} text-inflix-muted`}>
          {rows.map((row, rowIdx) =>
            row.map(({ blk, i }) => {
              const fullWidth = blocksLayout !== "single" && nextIsEmpty(i);
              const singleTextCenter = isSingleTextBlock && blk.type === "text";
              const blockContent =
                blk.type === "image" ? (
                  <div className="rounded-sm overflow-hidden w-full aspect-video bg-gray-100 relative">
                    <Image
                      src={getCloudinaryOptimizedUrl(blk.image, { width: 800 })}
                      alt=""
                      fill
                      className="object-cover"
                      sizes={
                        cols === 1
                          ? "100vw"
                          : cols === 2
                            ? "(max-width: 768px) 100vw, 50vw"
                            : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      }
                      unoptimized={!blk.image?.includes("res.cloudinary.com")}
                    />
                  </div>
                ) : (
                  <div
                    className={`prose prose-sm max-w-none p-6 blog-rich-text text-inflix-muted ${singleTextCenter ? "max-w-3xl text-center mx-auto **:text-center [&_ul]:mx-auto [&_ol]:mx-auto" : ""}`}
                    dangerouslySetInnerHTML={{ __html: blk.body || "" }}
                  />
                );
              return (
                <div
                  key={`${rowIdx}-${i}`}
                  className={`${colSpanClass(fullWidth)} ${singleTextCenter ? "flex justify-center" : ""}`}
                >
                  {blockContent}
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
