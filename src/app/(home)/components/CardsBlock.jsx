/**
 * Server-rendered cards section. Icons use client CardIcon so they render and animate.
 */
import Link from "next/link";
import CardIcon from "./CardIcon";

function normalizeCards(data) {
  if (!data || !Array.isArray(data) || data.length === 0) return [];
  const seen = new Set();
  return data
    .map((c) => {
      const id = String(c._id?.$oid ?? c._id ?? c.id ?? "");
      return {
        id,
        _id: id,
        title: c.title || c.heading || "",
        description: c.description || "",
        icon: c.icon || "MdVerifiedUser",
        url: (c.url || "").trim() || null,
        buttonText: (c.buttonText || "").trim() || null,
        buttonUrl: (c.buttonUrl || "").trim() || null,
      };
    })
    .filter((c) => {
      if (!c._id || seen.has(c._id)) return false;
      seen.add(c._id);
      return true;
    });
}

export default function CardsBlock({ cards = [] }) {
  const cardsData = normalizeCards(cards);
  if (cardsData.length === 0) return null;

  return (
    <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="cards-section-heading">
      <div className="max-w-7xl mx-auto">
        <h2 id="cards-section-heading" className="sr-only">
          Why Choose Us
        </h2>
        <div className="grid gap-6 sm:gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full">
          {cardsData.map((card) => {
              const isLink = Boolean(card.url);
              const isInternal = isLink && card.url.startsWith("/");
              const Wrapper = isLink
                ? isInternal
                  ? Link
                  : "a"
                : "div";
              const wrapperProps = isLink ? { href: card.url } : {};
              return (
              <Wrapper
                key={card._id ?? card.id}
                {...wrapperProps}
                className={`group relative bg-white rounded-2xl p-6 sm:p-7 md:p-8 shadow-lg border border-gray-200 overflow-hidden hover:shadow-2xl hover:border-blue-300 transition-all duration-300 ${isLink ? "block min-h-full" : "min-h-auto flex flex-col justify-between"}`}
                style={isLink && !isInternal ? { textDecoration: "none", color: "inherit" } : undefined}
              >
                <div className="absolute inset-0 bg-linear-to-br from-blue-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
                <div className="relative z-10 flex flex-col justify-between h-full">
                  <div className="flex-1 flex flex-col">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center mb-3 sm:mb-4 bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600 transition-colors duration-300">
                      <CardIcon iconKey={card.icon} size={24} />
                    </div>
                    <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 group-hover:text-white mb-2 sm:mb-3 line-clamp-2 transition-colors duration-300">
                      {card.title}
                    </h3>
                    <p className="text-sm md:text-base text-gray-600 group-hover:text-white line-clamp-3 transition-colors duration-300 leading-relaxed">
                      {card.description}
                    </p>
                    {card.buttonText && (
                      <div className="mt-4 shrink-0 flex justify-start">
                        {card.buttonUrl ? (
                          card.buttonUrl.startsWith("/") ? (
                            <Link
                              href={card.buttonUrl}
                              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600 border-2 border-blue-600 transition-all duration-300"
                            >
                              {card.buttonText}
                            </Link>
                          ) : (
                            <a
                              href={card.buttonUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600 border-2 border-blue-600 transition-all duration-300"
                            >
                              {card.buttonText}
                            </a>
                          )
                        ) : (
                          <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white border-2 border-blue-600">
                            {card.buttonText}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 inflix-card-overlay" />
              </Wrapper>
            );
            })}
        </div>
      </div>
    </section>
  );
}
