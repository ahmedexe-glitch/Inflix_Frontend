import { notFound } from "next/navigation";
import { getFooter } from "@/layout/Footer/services/footerService";
import { buildOpenGraphMetadata } from "@/utils/seoApi";

const canonical = "/terms-and-conditions";
const title = "Terms and Conditions - INFLIX";
const description = "Terms and conditions for using Inflix services and website.";

export const metadata = {
  title,
  description,
  alternates: { canonical },
  ...buildOpenGraphMetadata({ title, description, canonicalPath: canonical }),
};

export default async function TermsAndConditionsPage() {
  let content = "";

  try {
    const response = await getFooter();
    if (response?.data?.length > 0) {
      content = response.data[0].termsAndConditions ?? "";
    }
  } catch (err) {
    console.error("Error fetching footer for terms:", err);
  }

  if (!content || !String(content).trim()) {
    notFound();
  }

  return (
    <div className="min-h-[60vh] bg-[#f8f9fb]">
      {/* Hero */}
      <header className="bg-inflix-white border-b border-gray-200/80">
        <div className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
          <p className="text-sm font-medium text-inflix-brand uppercase tracking-wider mb-2">
            Legal
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-inflix-primary tracking-tight">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-lg text-inflix-muted max-w-2xl">
            Please read these terms carefully before using our services or website.
          </p>
          <div className="mt-6 h-1 w-16 rounded-full bg-inflix-brand" aria-hidden />
        </div>
      </header>

      {/* Content */}
      <article className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
        <div className="bg-inflix-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-gray-100 p-8 sm:p-10 md:p-12">
          <div
            className="legal-prose text-inflix-muted"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      </article>
    </div>
  );
}
