
import Image from "next/image";
import Link from "next/link";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import Testimonials from "@/layout/Testimonials/Testimonials";

function normalizeListItems(items) {
  if (Array.isArray(items)) return items;
  if (typeof items === "string")
    return items.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

const STATS = [
  { number: "250+", label: "Projects Completed" },
  { number: "50+", label: "Total Consultants" },
  { number: "100%", label: "Client Satisfaction" },
  { number: "24/7", label: "Support & Availability" },
];

export default function AboutContent({ aboutData, error }) {
  if (error || !aboutData) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-inflix-white">
        <p className="text-inflix-primary">{error || "No about data available"}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-inflix-white">
      {/* Hero Section */}
      <section className="px-4 py-12 md:py-16 bg-inflix-light">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h1 className="text-3xl md:text-4xl capitalize font-bold leading-tight text-inflix-primary">
              {aboutData.heroTitle}
            </h1>
            <p className="text-base md:text-sm leading-relaxed text-inflix-muted">
              {aboutData.heroDescription}
            </p>
            <Link
              href={aboutData.heroBtnUrl || "/digital-services"}
              className="inflix-btn-primary font-semibold rounded-md inline-flex items-center justify-center px-7 py-3 sm:px-8 sm:py-3.5 text-sm sm:text-base md:text-lg transition-all duration-300 inflix-hover-opacity pt-4"
            >
              {aboutData.heroBtnText || "Our Services"}
            </Link>
          </div>
          <div className="relative h-80 md:h-96 w-full">
              <Image
                src={getCloudinaryOptimizedUrl(aboutData.section1ImageUrl || "/image.jpg", { width: 800 })}
                alt="Inflix team collaborating on IT projects and digital solutions"
                width={500}
                height={400}
                className="object-cover rounded-4xl w-full h-full"
                priority
                unoptimized={!!(aboutData.section1ImageUrl?.startsWith("http") && !aboutData.section1ImageUrl?.includes("res.cloudinary.com"))}
              />
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="px-4 py-16 md:py-20 inflix-section-alt">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
            <div className="hidden sm:block relative h-72 md:h-80 rounded-lg overflow-hidden order-2 md:order-1">
              <Image
                src={getCloudinaryOptimizedUrl(
                  aboutData.section2ImageUrl ||
                  "https://inflix.co.uk/wp-content/uploads/2024/05/mission-300x255.jpeg",
                  { width: 800 }
                )}
                alt="Inflix company mission and values - innovation and excellence"
                width={400}
                height={350}
                className="object-cover w-full h-full"
                priority
                unoptimized={!!(aboutData.section2ImageUrl?.startsWith("http") && !aboutData.section2ImageUrl?.includes("res.cloudinary.com"))}
              />
            </div>
            <div className="md:col-span-2 space-y-8 order-1 md:order-2">
              <h2 className="text-3xl md:text-4xl capitalize font-bold text-inflix-primary">
                {aboutData.aboutTitle}
              </h2>
              <p className="leading-relaxed text-inflix-muted">{aboutData.aboutDescription}</p>
            </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="px-4 py-16 md:py-20 inflix-section-white">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 place-items-center text-center">
          {STATS.map((stat, i) => (
            <div key={i} className="space-y-3">
              <p className="text-3xl md:text-4xl font-bold inflix-stat-number">{stat.number}</p>
              <p className="text-sm md:text-base leading-relaxed inflix-stat-label">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <Testimonials />

      {/* Custom Sections */}
      {Array.isArray(aboutData.customSections) &&
        aboutData.customSections.length > 0 &&
        [...aboutData.customSections]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((sec, index) => {
            const listItems = normalizeListItems(sec.listItems);
            return (
              <section
                key={index}
                className={`px-4 py-16 md:py-20 ${index % 2 === 0 ? "inflix-section-white" : "inflix-section-alt"}`}
              >
                <div
                  className={
                    sec.imageUrl
                      ? "max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
                      : "max-w-6xl mx-auto"
                  }
                >
                  {sec.imageUrl ? (
                    <>
                      <div className="space-y-6 order-2 lg:order-1">
                        {(sec.titleMain || sec.titleHighlight) && (
                          <>
                            <h2 className="text-3xl md:text-4xl font-bold leading-tight capitalize text-inflix-primary">
                              {sec.titleMain}{" "}
                              {sec.titleHighlight && (
                                <span className="inflix-highlight-span">{sec.titleHighlight}</span>
                              )}
                            </h2>
                            <div className="mt-4 h-1 w-16 rounded-full inflix-divider" aria-hidden />
                          </>
                        )}
                          {sec.content && (
                            <p className="text-base md:text-lg leading-relaxed text-inflix-muted">
                              {sec.content}
                            </p>
                          )}
                          {listItems.length > 0 && (
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {listItems.map((item, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-3 p-4 rounded-lg border inflix-list-item-bg"
                                >
                                  <span className="mt-2 h-2.5 w-2.5 rounded-full shrink-0 inflix-list-bullet" />
                                  <span className="text-sm md:text-base inflix-list-item-text">
                                    {item}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {sec.linkUrl && (
                            <Link
                              href={sec.linkUrl}
                              className="inflix-link-btn inline-flex items-center gap-2 px-6 py-3 rounded-md font-semibold transition-all inflix-hover-opacity"
                            >
                              {sec.linkText || "Read more"}
                            </Link>
                          )}
                        </div>
                        <div className="relative h-72 lg:h-96 rounded-lg overflow-hidden order-1 lg:order-2">
                          <Image
                            src={getCloudinaryOptimizedUrl(sec.imageUrl, { width: 800 })}
                            alt={sec.titleMain || "About section"}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            unoptimized
                          />
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-6 max-w-5xl mx-auto">
                      {(sec.titleMain || sec.titleHighlight) && (
                        <h2 className="text-3xl md:text-4xl font-bold capitalize text-inflix-primary">
                          {sec.titleMain}{" "}
                          {sec.titleHighlight && (
                            <span className="inflix-highlight-span">{sec.titleHighlight}</span>
                          )}
                        </h2>
                      )}
                      {sec.content && (
                        <p className="text-base md:text-lg leading-relaxed text-inflix-muted">
                          {sec.content}
                        </p>
                      )}
                      {listItems.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-left">
                          {listItems.map((item, i) => (
                            <div
                              key={i}
                              className="p-4 rounded-lg border inflix-list-item-bg inflix-list-item-text"
                            >
                              {item}
                            </div>
                          ))}
                        </div>
                      )}
                      {sec.linkUrl && (
                        <Link
                          href={sec.linkUrl}
                          className="inflix-link-btn inline-flex items-center gap-2 px-6 py-3 rounded-md font-semibold transition-all inflix-hover-opacity"
                        >
                          {sec.linkText || "Read more"}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
    </main>
  );
}
