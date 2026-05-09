import TechLogoLoopClient from "./TechLogoLoopClient";
import { getProjects, getProjectsSectionConfig } from "./services/projectsMarqueeService";

const defaultHeader = {
  sectionSubtitle: "OUR CLIENTS",
  sectionTitle: "Some of our Completed Projects",
  sectionDescription:
    "Trusted by leading organizations worldwide to deliver exceptional results and drive business growth.",
};

const defaultLogos = [
  { src: "/logo_one.jpg", alt: "Logo One", title: "Logo One", href: "" },
  { src: "/logotwo.jpg", alt: "Logo Two", title: "Logo Two", href: "" },
  {
    src: "https://inflix.co.uk/wp-content/uploads/2024/05/logo-100.png",
    alt: "Logo",
    title: "Logo",
    href: "",
  },
];

export default async function TechLogoLoop() {
  let header = defaultHeader;
  let logos = defaultLogos;

  try {
    const [projectsData, configData] = await Promise.all([
      getProjects(),
      getProjectsSectionConfig(),
    ]);

    if (Array.isArray(projectsData) && projectsData.length > 0) {
      logos = projectsData.map((p) => {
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
      configData?.sectionSubtitle ||
      configData?.sectionTitle ||
      configData?.sectionDescription
    ) {
      header = {
        sectionSubtitle:
          configData.sectionSubtitle ?? defaultHeader.sectionSubtitle,
        sectionTitle: configData.sectionTitle ?? defaultHeader.sectionTitle,
        sectionDescription:
          configData.sectionDescription ?? defaultHeader.sectionDescription,
      };
    }
  } catch (err) {
    console.error("Failed to load projects section:", err);
  }

  return (
    <div className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-gray-200 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12 md:mb-16 lg:mb-20 text-center md:text-left">
        <p className="text-xs md:text-base font-semibold text-blue-600 uppercase tracking-widest mb-3 md:mb-4">
          {header.sectionSubtitle}
        </p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
          {header.sectionTitle}
        </h2>
        <p className="text-base sm:text-lg text-gray-600 max-w-3xl leading-relaxed">
          {header.sectionDescription}
        </p>
      </div>

      <div className="h-full sm:h-52 relative">
        <TechLogoLoopClient logos={logos} />
      </div>
    </div>
  );
}
