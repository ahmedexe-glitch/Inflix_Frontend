/**
 * Root layout route content: data fetching + content per pathname.
 * Keeps layout.js thin; behavior unchanged.
 * Below-fold / heavy sections are dynamic so initial JS is smaller and Speed Index improves.
 */
import React from "react";
import dynamic from "next/dynamic";
import {
  getHero,
  getHomePageCustomSections,
  getHomePageFaq,
} from "@/app/(home)/services/homePageService";
import { buildHomeBlocks } from "@/app/(home)/utils/homeBlockOrder";
import { getCards } from "@/layout/Cards/services/cardsService";
import {
  getProjects,
  getProjectsSectionConfig,
} from "@/layout/ProjectsMarquee/services/projectsMarqueeService";
import HeroBlock from "@/app/(home)/components/HeroBlock";
import CardsBlock from "@/app/(home)/components/CardsBlock";
import HomeCustomSectionBlock from "@/app/(home)/components/HomeCustomSectionBlock";
import HomeFaqBlock from "@/app/(home)/components/HomeFaqBlock";

/* Dynamic imports: smaller initial bundle, faster first paint (hero + cards stay in main chunk) */
const OurServices = dynamic(
  () => import("@/layout/OurServices/OurServices").then((m) => m.default),
  { ssr: true },
);
const TechLogoLoopClient = dynamic(
  () =>
    import("@/layout/ProjectsMarquee/TechLogoLoopClient").then(
      (m) => m.default,
    ),
  { ssr: true },
);
const Testimonials = dynamic(
  () => import("@/layout/Testimonials/Testimonials").then((m) => m.default),
  { ssr: true },
);
const FormSection = dynamic(
  () => import("@/ui/FormSection").then((m) => m.default),
  { ssr: true },
);
const LatestBlogsSlider = dynamic(
  () =>
    import("@/app/(home)/components/LatestBlogsSlider").then((m) => m.default),
  { ssr: true },
);
const AboutContent = dynamic(
  () => import("@/app/about/components/AboutContent").then((m) => m.default),
  { ssr: true },
);
const ContactPageClient = dynamic(
  () =>
    import("@/app/contact-us/components/ContactPageClient").then(
      (m) => m.default,
    ),
  { ssr: true },
);
const ShopClient = dynamic(
  () => import("@/app/shop/components/ShopClient").then((m) => m.default),
  { ssr: true },
);
const PortfolioClient = dynamic(
  () =>
    import("@/app/portfolio/components/PortfolioClient").then(
      (m) => m.default,
    ),
  { ssr: true },
);
import { getAbout } from "@/app/about/services/aboutService";
import {
  DEFAULT_SECTION_HEADER as DS_SECTION_HEADER,
  getDigitalServicesPageConfig,
  getServicesList,
  getServicesSectionConfig,
  getServiceBySlug,
} from "@/layout/OurServices/services/ourServicesService";
import DigitalServicesClient from "@/app/digital-services/components/DigitalServicesClient";
import ServiceDetailClient from "@/app/digital-services/components/ServiceDetailClient";
import {
  getProducts,
  getProductsSectionConfig,
} from "@/app/shop/services/productService";
import {
  getPortfolio,
  getPortfolioSectionConfig,
} from "@/app/portfolio/services/portfolioService";
import {
  getBlogs,
  getBlogBySlug,
  getBlogCategories,
} from "@/app/blog/services/blogService";
import { getComments } from "@/app/blog/services/commentsService";
import BlogListClient from "@/app/blog/components/BlogListClient";
import { getBlogsForCategory } from "@/app/category/services/categoryService";
import BlogCategoryClient from "@/app/blog/components/BlogCategoryClient";
import DynamicSlugClient from "@/app/[slug]/components/DynamicSlugClient";
import { getFooter, getFooterUncached } from "@/layout/Footer/services/footerService";
import { getContact } from "@/app/contact-us/services/contactService";

const RESERVED_SLUG_SEGMENTS = new Set([
  "about",
  "blog",
  "shop",
  "portfolio",
  "contact-us",
  "cart",
  "checkout",
  "login",
  "admin",
  "digital-services",
  "category",
  "other-useful-links",
  "product",
]);

const DEFAULT_LOGO_HEADER = {
  sectionSubtitle: "OUR CLIENTS",
  sectionTitle: "Some of our Completed Projects",
  sectionDescription:
    "Trusted by leading organizations worldwide to deliver exceptional results and drive business growth.",
};

const DEFAULT_LOGOS = [
  { src: "/logo_one.jpg", alt: "Logo One", title: "Logo One", href: "" },
  { src: "/logotwo.jpg", alt: "Logo Two", title: "Logo Two", href: "" },
  {
    src: "https://inflix.co.uk/wp-content/uploads/2024/05/logo-100.png",
    alt: "Logo",
    title: "Logo",
    href: "",
  },
];

function normalizeHero(response) {
  let heroContent = Array.isArray(response?.data)
    ? response.data[0]
    : response?.data || response;
  if (Array.isArray(heroContent) && heroContent.length > 0) heroContent = heroContent[0];
  return heroContent && heroContent.title && heroContent.description
    ? {
        title: heroContent.title,
        subtitle: heroContent.subtitle ?? "",
        description: heroContent.description,
        buttonText: heroContent.buttonText ?? "Contact Us",
        buttonUrl: heroContent.buttonUrl ?? "",
        image: heroContent.imageUrl ?? "/heroimageone.jpg",
        imageUrl: heroContent.imageUrl,
        imageAlt: heroContent.imageAlt ?? null,
        imageWidth: heroContent.imageWidth ?? null,
        imageHeight: heroContent.imageHeight ?? null,
      }
    : null;
}

export async function getRouteContent(pathname, headersList) {
  // Admin routes use App Router children only; do not import or render admin UI here (keeps admin out of main bundle).
  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/") {
    let heroData = null;
    let customSections = [];
    let homeFaqData = { faq: [], faqSectionConfig: {} };
    let cards = [];
    let latestBlogs = [];
    let logoHeader = DEFAULT_LOGO_HEADER;
    let logoLogos = DEFAULT_LOGOS;
    try {
      const [
        heroRes,
        sectionsRes,
        faqRes,
        cardsRes,
        projectsRes,
        logoConfigRes,
        blogsRes,
      ] = await Promise.all([
        getHero().catch(() => null),
        getHomePageCustomSections().catch(() => []),
        getHomePageFaq().catch(() => ({ faq: [], faqSectionConfig: {} })),
        getCards().catch(() => null),
        getProjects().catch(() => []),
        getProjectsSectionConfig().catch(() => null),
        getBlogs().catch(() => []),
      ]);
      heroData = normalizeHero(heroRes);
      customSections = Array.isArray(sectionsRes) ? sectionsRes : [];
      homeFaqData = faqRes && typeof faqRes === "object" ? faqRes : { faq: [], faqSectionConfig: {} };
      cards = Array.isArray(cardsRes)
        ? cardsRes
        : (cardsRes?.data?.cards ?? []);
      const allBlogs = Array.isArray(blogsRes) ? blogsRes : [];
      latestBlogs = [...allBlogs]
        .sort(
          (a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0),
        )
        .slice(0, 6);
      if (Array.isArray(projectsRes) && projectsRes.length > 0) {
        logoLogos = projectsRes.map((p) => {
          const w = p.imageWidth != null && p.imageWidth !== "" ? Number(p.imageWidth) : null;
          const h = p.imageHeight != null && p.imageHeight !== "" ? Number(p.imageHeight) : null;
          return {
            src: p.src || "",
            alt: p.alt || p.title || "Project",
            title: p.title || p.alt || "Project",
            href: p.href || "",
            ...(w != null && w > 0 && { width: w }),
            ...(h != null && h > 0 && { height: h }),
          };
        });
      }
      if (
        logoConfigRes &&
        (logoConfigRes.sectionSubtitle != null ||
          logoConfigRes.sectionTitle != null ||
          logoConfigRes.sectionDescription != null)
      ) {
        logoHeader = {
          sectionSubtitle:
            logoConfigRes.sectionSubtitle ??
            DEFAULT_LOGO_HEADER.sectionSubtitle,
          sectionTitle:
            logoConfigRes.sectionTitle ?? DEFAULT_LOGO_HEADER.sectionTitle,
          sectionDescription:
            logoConfigRes.sectionDescription ??
            DEFAULT_LOGO_HEADER.sectionDescription,
        };
      }
    } catch (e) {
      console.error("RootLayout: home data fetch failed", e);
    }
    const blocks = buildHomeBlocks(customSections);
    return {
      content: (
        <>
          {blocks.map((block, i) => {
            if (block.type === "hero")
              return <HeroBlock key="hero" heroData={heroData} />;
            if (block.type === "homeFaq")
              return (
                <HomeFaqBlock
                  key="homeFaq"
                  faq={homeFaqData.faq}
                  faqSectionConfig={homeFaqData.faqSectionConfig}
                />
              );
            if (block.type === "cards")
              return <CardsBlock key="cards" cards={cards} />;
            if (block.type === "ourServices")
              return <OurServices key="ourServices" />;
            if (block.type === "techLogoLoop") {
              return (
                <div
                  key="techLogoLoop"
                  className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-gray-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
                >
                  <div className="mb-12 md:mb-16 lg:mb-20 text-center md:text-left">
                    <p className="text-xs md:text-base font-semibold text-blue-600 uppercase tracking-widest mb-3 md:mb-4">
                      {logoHeader.sectionSubtitle}
                    </p>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
                      {logoHeader.sectionTitle}
                    </h2>
                    <p className="text-base sm:text-lg text-gray-600 max-w-3xl leading-relaxed">
                      {logoHeader.sectionDescription}
                    </p>
                  </div>
                  <div className="h-full sm:h-52 relative">
                    <TechLogoLoopClient logos={logoLogos} />
                  </div>
                </div>
              );
            }
            if (block.type === "testimonials") {
              return (
                <React.Fragment key="testimonials">
                  <Testimonials />
                  <FormSection />
                </React.Fragment>
              );
            }
            if (block.type === "latestBlogs")
              return <LatestBlogsSlider key="latestBlogs" blogs={latestBlogs} />;
            if (block.type === "custom" && block.data) {
              return (
                <HomeCustomSectionBlock key={`custom-${i}`} sec={block.data} />
              );
            }
            return null;
          })}
        </>
      ),
      jsonLdContext: null,
    };
  }

  if (pathname === "/about") {
    let aboutData = null;
    let aboutError = null;
    try {
      const response = await getAbout().catch(() => null);
      if (response?.data?.length > 0) aboutData = response.data[0];
    } catch (e) {
      aboutError = e?.message ?? "Something went wrong";
    }
    return {
      content: <AboutContent aboutData={aboutData} error={aboutError} />,
      jsonLdContext: null,
    };
  }

  if (pathname === "/digital-services") {
    const DS_DEFAULT_HERO = {
      dsHeroTitle: "Inflix IT Services for",
      dsHeroHighlight: "Power Growth",
      dsHeroDescription:
        "Pioneering IT excellence with cutting-edge digital solutions, expert software development, and strategic consulting — built to scale, innovate, and give your business a competitive edge with Inflix.",
      dsHeroButtonText: "Innovate With Us",
      dsHeroButtonUrl: "/contact-us",
    };
    const DS_DEFAULT_EXPERTISE = {
      dsExpertiseHeading: "Areas of",
      dsExpertiseHighlight: "Expertise",
      dsExpertiseDescription: "",
      dsExpertiseParagraph1:
        "Your business faces constant challenges — scaling faster, cutting costs, staying secure, and keeping customers engaged. That's where Inflix steps in.",
      dsExpertiseParagraph2:
        "Custom Software and Product Development deliver platforms that grow with your business — not against it.",
      dsExpertiseParagraph3:
        "Through Mobile & Web Development, we place your brand where your audience lives.",
      dsExpertiseImageUrl:
        "https://inflix.co.uk/wp-content/uploads/2024/05/2808108_18383-1-1024x1024.jpg",
      dsExpertiseImageAlt: "",
      dsExpertiseImageWidth: null,
      dsExpertiseImageHeight: null,
    };
    let hero = null;
    let expertise = null;
    let customSections = null;
    let services = [];
    let sectionHeader = DS_SECTION_HEADER;
    try {
      const [data, servicesData, configData] = await Promise.all([
        getDigitalServicesPageConfig().catch(() => null),
        getServicesList().catch(() => []),
        getServicesSectionConfig().catch(() => null),
      ]);
      if (Array.isArray(servicesData) && servicesData.length > 0)
        services = servicesData;
      if (
        configData?.sectionSubtitle ||
        configData?.sectionTitle ||
        configData?.sectionDescription ||
        configData?.sectionButton1Text ||
        configData?.sectionButton1Url ||
        configData?.sectionButton2Text ||
        configData?.sectionButton2Url
      ) {
        sectionHeader = {
          sectionSubtitle:
            configData.sectionSubtitle ?? DS_SECTION_HEADER.sectionSubtitle,
          sectionTitle:
            configData.sectionTitle ?? DS_SECTION_HEADER.sectionTitle,
          sectionDescription:
            configData.sectionDescription ??
            DS_SECTION_HEADER.sectionDescription,
          sectionButton1Text:
            configData.sectionButton1Text ??
            DS_SECTION_HEADER.sectionButton1Text,
          sectionButton1Url:
            configData.sectionButton1Url ?? DS_SECTION_HEADER.sectionButton1Url,
          sectionButton2Text:
            configData.sectionButton2Text ??
            DS_SECTION_HEADER.sectionButton2Text,
          sectionButton2Url:
            configData.sectionButton2Url ?? DS_SECTION_HEADER.sectionButton2Url,
        };
      }
      if (data) {
        if (
          data.dsHeroTitle != null ||
          data.dsHeroHighlight != null ||
          data.dsHeroDescription != null
        ) {
          hero = {
            dsHeroTitle: data.dsHeroTitle ?? DS_DEFAULT_HERO.dsHeroTitle,
            dsHeroHighlight:
              data.dsHeroHighlight ?? DS_DEFAULT_HERO.dsHeroHighlight,
            dsHeroDescription:
              data.dsHeroDescription ?? DS_DEFAULT_HERO.dsHeroDescription,
            dsHeroButtonText:
              data.dsHeroButtonText ?? DS_DEFAULT_HERO.dsHeroButtonText,
            dsHeroButtonUrl:
              data.dsHeroButtonUrl ?? DS_DEFAULT_HERO.dsHeroButtonUrl,
          };
        }
        if (
          data.dsExpertiseHeading != null ||
          data.dsExpertiseParagraph1 != null ||
          data.dsExpertiseImageUrl != null ||
          data.dsExpertiseDescription != null
        ) {
          expertise = {
            dsExpertiseHeading:
              data.dsExpertiseHeading ??
              DS_DEFAULT_EXPERTISE.dsExpertiseHeading,
            dsExpertiseHighlight:
              data.dsExpertiseHighlight ??
              DS_DEFAULT_EXPERTISE.dsExpertiseHighlight,
            dsExpertiseDescription: data.dsExpertiseDescription ?? "",
            dsExpertiseParagraph1:
              data.dsExpertiseParagraph1 ??
              DS_DEFAULT_EXPERTISE.dsExpertiseParagraph1,
            dsExpertiseParagraph2:
              data.dsExpertiseParagraph2 ??
              DS_DEFAULT_EXPERTISE.dsExpertiseParagraph2,
            dsExpertiseParagraph3:
              data.dsExpertiseParagraph3 ??
              DS_DEFAULT_EXPERTISE.dsExpertiseParagraph3,
            dsExpertiseImageUrl:
              data.dsExpertiseImageUrl ??
              DS_DEFAULT_EXPERTISE.dsExpertiseImageUrl,
            dsExpertiseImageAlt: data.dsExpertiseImageAlt ?? DS_DEFAULT_EXPERTISE.dsExpertiseImageAlt ?? "",
            dsExpertiseImageWidth: data.dsExpertiseImageWidth != null ? data.dsExpertiseImageWidth : DS_DEFAULT_EXPERTISE.dsExpertiseImageWidth,
            dsExpertiseImageHeight: data.dsExpertiseImageHeight != null ? data.dsExpertiseImageHeight : DS_DEFAULT_EXPERTISE.dsExpertiseImageHeight,
          };
        }
        if (Array.isArray(data.customSections)) {
          customSections = data.customSections.map((sec) => ({
            order: sec.order ?? 0,
            titleMain: sec.titleMain ?? "",
            titleHighlight: sec.titleHighlight ?? "",
            content: sec.content ?? "",
            listItems: Array.isArray(sec.listItems) ? sec.listItems : [],
            imageUrl: sec.imageUrl ?? "",
            imagePublicId: sec.imagePublicId ?? "",
            linkUrl: sec.linkUrl ?? "",
            linkText: sec.linkText ?? "",
          }));
        }
      }
    } catch (e) {
      console.error("RootLayout: digital-services fetch failed", e);
    }
    return {
      content: (
        <DigitalServicesClient
          initialHero={hero}
          initialExpertise={expertise}
          initialCustomSections={customSections}
          initialServices={services}
          initialSectionHeader={sectionHeader}
        />
      ),
      jsonLdContext: null,
    };
  }

  const digitalServiceSlugMatch =
    pathname.startsWith("/digital-services/") &&
    pathname !== "/digital-services" &&
    !pathname.includes("/case-studies/");
  if (digitalServiceSlugMatch) {
    const slugFromPath =
      pathname.slice("/digital-services/".length).split("/")[0] || "";
    let service = null;
    try {
      let normalized = "";
      if (slugFromPath) {
        try {
          normalized = decodeURIComponent(slugFromPath).trim().replace(/\s+/g, " ");
        } catch {
          normalized = String(slugFromPath).trim().replace(/\s+/g, " ");
        }
      }
      if (normalized) {
        service = await getServiceBySlug(normalized);
      }
    } catch (e) {
      console.error("RootLayout: service by slug fetch failed", e);
    }
    if (!service) return { notFound: true };
    return {
      content: <ServiceDetailClient service={service} />,
      jsonLdContext: {
        type: "service",
        serviceData: service,
        slugFromPath,
      },
    };
  }

  const isShopPath =
    pathname === "/shop" || /^\/shop\/page\/\d+$/.test(pathname);
  if (isShopPath) {
    // Derive page from pathname so TTFB is not blocked by header; middleware also sets x-shop-page
    const shopPageMatch = pathname.match(/^\/shop\/page\/(\d+)$/);
    const shopPageFromPath = shopPageMatch
      ? Math.max(1, parseInt(shopPageMatch[1], 10))
      : 1;
    const shopPageHeader = headersList?.get("x-shop-page");
    const shopPage =
      shopPageHeader != null && shopPageHeader !== ""
        ? Math.max(1, parseInt(shopPageHeader, 10) || 1)
        : shopPageFromPath;
    const limit = 10;
    const isShopPage1 = shopPage === 1;
    let products = [];
    let allProductLinks = [];
    let sectionConfig = null;
    let pagination = { page: 1, limit, total: 0, totalPages: 0 };
    try {
      const [productsResult, allResult, config] = await Promise.all([
        getProducts({ page: shopPage, limit }).catch(() => ({
          data: [],
          pagination: { page: shopPage, limit, total: 0, totalPages: 0 },
        })),
        isShopPage1
          ? getProducts({ page: 1, limit: 100 }).catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
        getProductsSectionConfig().catch(() => null),
      ]);
      products = Array.isArray(productsResult?.data) ? productsResult.data : [];
      if (productsResult?.pagination) pagination = productsResult.pagination;
      if (isShopPage1 && Array.isArray(allResult?.data) && allResult.data.length > 0) {
        allProductLinks = allResult.data.map((p) => ({
          _id: p._id,
          slug: p.slug,
          title: p.title,
        }));
      }
      if (config) {
        sectionConfig = {
          sectionTitle: config.sectionTitle ?? "About Our Products",
          sectionDescription: config.sectionDescription ?? "",
        };
      }
    } catch (e) {
      console.error("RootLayout: shop fetch failed", e);
    }
    return {
      content: (
        <ShopClient
          key={`shop-page-${shopPage}`}
          initialProducts={products}
          initialSectionConfig={sectionConfig}
          initialPagination={pagination}
          allProductLinks={allProductLinks}
        />
      ),
      jsonLdContext: null,
    };
  }

  if (pathname === "/portfolio") {
    let portfolioData = [];
    let sectionConfig = null;
    try {
      const [data, config] = await Promise.all([
        getPortfolio().catch(() => []),
        getPortfolioSectionConfig().catch(() => null),
      ]);
      portfolioData = Array.isArray(data) ? data : [];
      if (config) {
        sectionConfig = {
          heroTitle: config.heroTitle ?? "Inflix",
          heroHighlight: config.heroHighlight ?? "Portfolio",
          heroDescription: config.heroDescription ?? "",
        };
      }
    } catch (e) {
      console.error("RootLayout: portfolio fetch failed", e);
    }
    return {
      content: (
        <PortfolioClient
          initialPortfolioData={portfolioData}
          initialSectionConfig={sectionConfig}
        />
      ),
      jsonLdContext: null,
    };
  }

  if (pathname === "/blog") {
    let blogs = [];
    try {
      const data = await getBlogs().catch(() => []);
      blogs = Array.isArray(data) ? data : [];
    } catch (e) {
      console.error("RootLayout: blog fetch failed", e);
    }
    return {
      content: <BlogListClient initialBlogs={blogs} />,
      jsonLdContext: null,
    };
  }

  const blogCategoryMatch =
    pathname.startsWith("/category/") && pathname !== "/category";
  if (blogCategoryMatch) {
    const categorySlug =
      pathname.slice("/category/".length).split("/")[0] || "";
    const categoryName = categorySlug ? decodeURIComponent(categorySlug) : "";
    let blogs = [];
    try {
      blogs = await getBlogsForCategory(categoryName).catch(() => []);
    } catch (e) {
      console.error("RootLayout: blog category fetch failed", e);
    }
    return {
      content: (
        <BlogCategoryClient categoryName={categoryName} initialBlogs={blogs} />
      ),
      jsonLdContext: null,
    };
  }

  if (pathname === "/contact-us") {
    let initialContactData = null;
    let initialError = null;
    try {
      const data = await getContact().catch((err) => {
        initialError = err?.message ?? "Failed to load contact data";
        return [];
      });
      if (data && data.length > 0) {
        const contact = data[0];
        initialContactData = {
          sectionTitle: contact.sectionTitle || "",
          sectionDescription: contact.sectionDescription || "",
          offices: contact.offices || [],
        };
      } else if (!initialError) {
        initialContactData = {
          sectionTitle: "",
          sectionDescription: "",
          offices: [],
        };
      }
    } catch (e) {
      console.error("RootLayout: contact fetch failed", e);
      initialError = e?.message ?? "Failed to load contact data";
    }
    return {
      content: (
        <ContactPageClient
          initialContactData={initialContactData}
          initialError={initialError}
        />
      ),
      jsonLdContext: null,
    };
  }

  const pathSegment = pathname.replace(/^\/+/, "").split("/").filter(Boolean);
  const isSlugPath =
    pathSegment.length === 1 && !RESERVED_SLUG_SEGMENTS.has(pathSegment[0]);
  if (isSlugPath) {
    const slug = pathSegment[0];
    let content = null;
    let contentType = null;
    let relatedBlogs = [];
    let categories = [];
    let initialComments = [];
    try {
      // Fast-path other-useful-links: use uncached footer so link image alt/width/height are fresh
      const [blogData, footerResponse] = await Promise.all([
        getBlogBySlug(slug),
        getFooterUncached().catch(() => null),
      ]);

      if (blogData) {
        content = blogData;
        contentType = "blog";

        // Only fetch heavy blog lists/categories when we actually have a blog
        const [cats, allBlogs] = await Promise.all([
          getBlogCategories().catch(() => []),
          getBlogs().catch(() => []),
        ]);

        categories = Array.isArray(cats) ? cats : [];
        const list = Array.isArray(allBlogs) ? allBlogs : [];
        const currentCategory = blogData.category
          ? String(blogData.category).trim()
          : "";
        const related = currentCategory
          ? list.filter(
              (b) =>
                b._id !== blogData._id &&
                b.category &&
                String(b.category).trim().toLowerCase() ===
                  currentCategory.toLowerCase(),
            )
          : list.filter((b) => b._id !== blogData._id).slice(0, 5);
        relatedBlogs = related.slice(0, 5);
        initialComments = await getComments(blogData._id).catch(() => []);
      } else if (footerResponse?.data?.length > 0) {
        const footerData = footerResponse.data[0];
        const foundLink = footerData.otherLinks?.find(
          (item) => item.slug === slug,
        );
        if (foundLink) {
          content = foundLink;
          contentType = "link";
        }
      }
    } catch (e) {
      console.error("RootLayout: slug fetch failed", e);
    }
    if (content) {
      const slugContent = (
        <DynamicSlugClient
          content={content}
          contentType={contentType}
          relatedBlogs={relatedBlogs}
          categories={categories}
          initialComments={initialComments}
        />
      );
      const jsonLdContext =
        contentType === "blog"
          ? { type: "blog", blogData: content, slug }
          : null;
      return { content: slugContent, jsonLdContext };
    }
    // Unknown slug (no blog, no footer link) → return signal so [slug] page can call notFound()
    return { notFound: true };
  }

  return null;
}

/**
 * Used by app/[slug]/page.js to decide whether to call notFound().
 * Must stay in sync with the slug-resolution logic above.
 */
export async function isSlugFound(slug) {
  if (!slug || typeof slug !== "string") return false;
  try {
    const [blogResult, footerResult] = await Promise.allSettled([
      getBlogBySlug(slug),
      getFooter().catch(() => null),
    ]);
    const blogData = blogResult?.status === "fulfilled" ? blogResult.value : null;
    const footerResponse = footerResult?.status === "fulfilled" ? footerResult.value : null;
    if (blogData) return true;
    if (footerResponse?.data?.length > 0) {
      const found = footerResponse.data[0].otherLinks?.some(
        (item) => item.slug === slug,
      );
      if (found) return true;
    }
  } catch (_) {}
  return false;
}
