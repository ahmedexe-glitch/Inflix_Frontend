import { getTestimonials, getTestimonialsSectionConfig } from "./services/testimonialsService";
import TestimonialsSlider from "./TestimonialsSlider";

const DEFAULT_HEADER = {
  sectionSubtitle: "Testimonials",
  sectionTitle: "Trusted by Businesses Worldwide",
  sectionDescription:
    "Businesses rely on INFLIX to deliver secure, scalable, and innovative IT solutions. Our clients value our expertise, communication, and commitment to long-term success.",
};

export default async function Testimonials() {
  let testimonials = [];
  let header = DEFAULT_HEADER;

  try {
    const [testimonialsRes, configRes] = await Promise.all([
      getTestimonials(),
      getTestimonialsSectionConfig().catch(() => null),
    ]);

    if (testimonialsRes?.success && Array.isArray(testimonialsRes.data)) {
      testimonials = testimonialsRes.data;
    }
    if (
      configRes?.sectionSubtitle ||
      configRes?.sectionTitle ||
      configRes?.sectionDescription
    ) {
      header = {
        sectionSubtitle:
          configRes.sectionSubtitle ?? DEFAULT_HEADER.sectionSubtitle,
        sectionTitle: configRes.sectionTitle ?? DEFAULT_HEADER.sectionTitle,
        sectionDescription:
          configRes.sectionDescription ?? DEFAULT_HEADER.sectionDescription,
      };
    }
  } catch (err) {
    console.error("Failed to load testimonials:", err);
  }

  if (!testimonials.length) {
    return null; // or render a simple fallback section
  }

  return (
    <section className="py-20 bg-linear-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 flex flex-col gap-12">
        {/* TEXT: above slider */}
        <div className="max-w-xl text-center mx-auto">
          <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase mb-4">
            {header.sectionSubtitle}
          </p>

          <h2 className="text-2xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            {header.sectionTitle}
          </h2>

          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            {header.sectionDescription}
          </p>
        </div>

        {/* Slider below */}
        <div className="min-w-0">
          <TestimonialsSlider testimonials={testimonials} />
        </div>
      </div>
    </section>
  );
}
