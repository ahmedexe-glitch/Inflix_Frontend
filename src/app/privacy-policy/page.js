import { notFound } from "next/navigation";
import { getFooter } from "@/layout/Footer/services/footerService";
import { buildOpenGraphMetadata } from "@/utils/seoApi";

const canonical = "/privacy-policy";
const title = "Privacy Policy - INFLIX";
const description = "Privacy policy for Inflix website and services.";

export const metadata = {
  title,
  description,
  alternates: { canonical },
  ...buildOpenGraphMetadata({ title, description, canonicalPath: canonical }),
};

export default async function PrivacyPolicyPage() {
  let content = "";

  try {
    const response = await getFooter();
    if (response?.data?.length > 0) {
      content = response.data[0].privacyPolicy ?? "";
    }
  } catch (err) {
    console.error("Error fetching footer for privacy:", err);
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
            Privacy Policy
          </h1>
          <p className="mt-3 text-lg text-inflix-muted max-w-2xl">
            How we collect, use, and protect your personal information.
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
