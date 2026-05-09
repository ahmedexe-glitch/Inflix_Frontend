import Image from "next/image";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

const isCaseStudies = (sec) =>
  sec?.titleMain?.toLowerCase() === "case studies" &&
  sec?.titleHighlight?.toLowerCase() === "we deliver";

const getImagePosition = (sec) =>
  sec?.imagePosition === "left" ? "left" : "right";

const getColumnsLayout = (sec) =>
  ["single", "double", "triple"].includes(sec?.columnsLayout)
    ? sec.columnsLayout
    : "single";

function getGridTemplate(rowLayout) {
  const parts = (rowLayout || "100").split("/").map(Number);
  return parts.map((p) => `${p}fr`).join(" ");
}

function hasHtml(content) {
  if (!content || typeof content !== "string") return false;
  return /<\/?[a-z][\s\S]*>/i.test(content);
}

function RenderContent({ content, className }) {
  if (!content) return null;

  if (hasHtml(content)) {
    return (
      <div
        className={`${className} blog-rich-text prose prose-sm max-w-none`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return <p className={className}>{content}</p>;
}

function ContentBlock({ sec, hasList, caseStudies, className = "" }) {
  return (
    <div className={className}>
      {(sec.titleMain || sec.titleHighlight) && (
        <h2 className="text-3xl md:text-4xl lg:text-[2.5rem] font-bold mb-5 leading-tight">
          <span className="text-inflix-primary">{(sec.titleMain || "").trim()}</span>
          {(sec.titleHighlight || "").trim() && (
            <>
              {" "}
              <span className="inflix-highlight-span">{(sec.titleHighlight || "").trim()}</span>
            </>
          )}
        </h2>
      )}
      <RenderContent
        content={sec.content}
        className="text-base md:text-lg mb-6 leading-relaxed text-inflix-muted"
      />
      {hasList && !caseStudies && (
        <ul className="mt-8 space-y-4">
          {sec.listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0 inflix-list-bullet" />
              <span className="text-base md:text-lg capitalize text-inflix-primary">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ImageBlock({ sec }) {
  return (
    <div className="w-full aspect-video lg:aspect-4/3 relative overflow-hidden">
      <Image
        src={getCloudinaryOptimizedUrl(sec.imageUrl, { width: 800 })}
        alt={
          (sec.imageAlt && sec.imageAlt.trim()) ||
          (sec.titleMain ? `${sec.titleMain} - Inflix` : "Inflix content section")
        }
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 50vw"
        unoptimized={!sec.imageUrl?.includes("res.cloudinary.com")}
      />
    </div>
  );
}

function ContentRowsSection({ sec }) {
  const rows = Array.isArray(sec.contentRows) ? sec.contentRows : [];
  if (rows.length === 0) return null;

  return (
    <section className="w-full py-14 md:py-20 px-4 md:px-6 bg-inflix-light">
      <div className="w-full max-w-7xl mx-auto space-y-10">
        {rows.map((row, rowIdx) => {
          const columns = row.columns || [];
          const hasContent = columns.some((col) => col.blocks?.length > 0);
          if (!hasContent) return null;
          return (
            <div
              key={rowIdx}
              className="grid gap-6"
              style={{ gridTemplateColumns: getGridTemplate(row.rowLayout) }}
            >
              {columns.map((col, colIdx) => (
                <div key={colIdx} className="space-y-4 min-w-0">
                  {(col.blocks || []).map((block, blockIdx) => {
                    if (block.type === "image" && block.image) {
                      const hasExplicitSize = block.imageWidth > 0 && block.imageHeight > 0;
                      return hasExplicitSize ? (
                        <div key={blockIdx} className="rounded-xl overflow-hidden bg-gray-100">
                          <Image
                            src={getCloudinaryOptimizedUrl(block.image, { width: block.imageWidth })}
                            alt={block.imageAlt || ""}
                            width={block.imageWidth}
                            height={block.imageHeight}
                            className="max-w-full h-auto"
                            unoptimized={!!(block.image?.startsWith("http") && !block.image?.includes("res.cloudinary.com"))}
                          />
                        </div>
                      ) : (
                        <div key={blockIdx} className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100">
                          <Image
                            src={getCloudinaryOptimizedUrl(block.image, { width: 800 })}
                            alt={block.imageAlt || ""}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 800px"
                            unoptimized={!!(block.image?.startsWith("http") && !block.image?.includes("res.cloudinary.com"))}
                          />
                        </div>
                      );
                    }
                    if (block.type === "text" && block.body) {
                      return (
                        <div
                          key={blockIdx}
                          className="prose prose-lg max-w-none min-w-0 blog-rich-text text-inflix-muted"
                          dangerouslySetInnerHTML={{ __html: block.body }}
                        />
                      );
                    }
                    return null;
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function HomeCustomSectionBlock({ sec }) {
  if (!sec) return null;

  if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
    return <ContentRowsSection sec={sec} />;
  }

  const hasList = Array.isArray(sec.listItems) && sec.listItems.length > 0;
  const caseStudies = hasList && isCaseStudies(sec);
  const imagePosition = getImagePosition(sec);
  const columnsLayout = getColumnsLayout(sec);

  const contentBlock = (
    <ContentBlock sec={sec} hasList={hasList} caseStudies={caseStudies} />
  );
  const imageBlock = sec.imageUrl ? <ImageBlock sec={sec} /> : null;

  return (
    <section className="w-full py-14 md:py-20 px-4 md:px-6 bg-inflix-light">
      {sec.imageUrl ? (
        <div className="w-full max-w-7xl mx-auto">
          {columnsLayout === "single" && (
            <div className="flex flex-col gap-12 lg:gap-16 items-stretch">
              {imagePosition === "left" ? (
                <>
                  {imageBlock}
                  <div className="w-full">{contentBlock}</div>
                </>
              ) : (
                <>
                  <div className="w-full">{contentBlock}</div>
                  {imageBlock}
                </>
              )}
            </div>
          )}
          {columnsLayout === "double" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              <div
                className={
                  imagePosition === "left"
                    ? "order-2 lg:order-2 min-w-0"
                    : "order-2 lg:order-1 min-w-0"
                }
              >
                {contentBlock}
              </div>
              <div
                className={
                  imagePosition === "left"
                    ? "order-1 lg:order-1 lg:sticky lg:top-8"
                    : "order-1 lg:order-2 lg:sticky lg:top-8"
                }
              >
                {imageBlock}
              </div>
            </div>
          )}
          {columnsLayout === "triple" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16 items-center">
              {imagePosition === "left" ? (
                <>
                  <div className="lg:col-span-1">{imageBlock}</div>
                  <div className="lg:col-span-2 max-w-xl">{contentBlock}</div>
                </>
              ) : (
                <>
                  <div className="lg:col-span-2 max-w-xl order-2 lg:order-1">{contentBlock}</div>
                  <div className="lg:col-span-1 order-1 lg:order-2">{imageBlock}</div>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full max-w-5xl mx-auto">
          <div className="w-full">
            {(sec.titleMain || sec.titleHighlight) && (
              <h2 className="text-3xl md:text-4xl lg:text-[2.5rem] font-bold mb-5 leading-tight text-center md:text-left">
                <span className="text-inflix-primary">{(sec.titleMain || "").trim()}</span>
                {(sec.titleHighlight || "").trim() && (
                  <>
                    {" "}
                    <span className="inflix-highlight-span">{(sec.titleHighlight || "").trim()}</span>
                  </>
                )}
              </h2>
            )}
            <RenderContent
              content={sec.content}
              className="text-base md:text-lg mb-8 leading-relaxed max-w-3xl text-center md:text-left text-inflix-muted"
            />

            {caseStudies && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mt-8">
                {sec.listItems.map((item, i) => (
                  <div
                    key={i}
                    className="w-full p-6 rounded-xl border border-inflix bg-white/80 backdrop-blur-sm transition-colors hover:border-opacity-60"
                  >
                    <h3 className="text-lg font-semibold capitalize mb-2 text-inflix-primary">
                      {item}
                    </h3>
                    <p className="text-sm leading-relaxed text-inflix-muted">
                      Proven solutions tailored to real business needs, delivering measurable impact.
                    </p>
                  </div>
                ))}
              </div>
            )}

            {hasList && !caseStudies && (
              <ul className="w-full mt-8 space-y-4 max-w-2xl mx-auto md:mx-0">
                {sec.listItems.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-4 py-3 border-b border-inflix last:border-b-0"
                  >
                    <span className="w-2 h-2 rounded-full shrink-0 inflix-list-bullet" />
                    <span className="text-base md:text-lg font-medium capitalize text-inflix-primary">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
