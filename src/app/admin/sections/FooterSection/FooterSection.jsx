"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Plus, ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { getFooter, updateFooter, createFooter } from "./services/footerSectionService";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";
import JoditRichTextEditor from "@/app/admin/components/JoditRichTextEditor";
import { colors } from "@/config/colorConfig";

const TinyEditor = dynamic(
  () => import("@/app/admin/components/TinyEditor"),
  { ssr: false }
);

const SOCIAL_ICON_OPTIONS = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "Twitter" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
];

const DEFAULT_OTHER_LINKS = [
  { slug: "web-development-manchester", title: "Web Dev in Manchester", description: "Professional web development services in Manchester", image: "", cards: [], faq: [] },
  { slug: "web-development-st-helens", title: "Web Dev in St Helens", description: "Expert web development solutions in St Helens", image: "", cards: [], faq: [] },
  { slug: "seo-manchester", title: "SEO in Manchester", description: "Boost your online visibility with our comprehensive SEO services", image: "", cards: [], faq: [] },
  { slug: "seo-st-helens", title: "SEO in St Helens", description: "Enhance your digital presence with strategic SEO solutions", image: "", cards: [], faq: [] },
  { slug: "mobile-app-manchester", title: "Mobile App Dev in Manchester", description: "Build scalable and innovative mobile applications", image: "", cards: [], faq: [] },
  { slug: "mobile-app-st-helens", title: "Mobile App Dev in St Helens", description: "Create powerful mobile solutions using modern technologies", image: "", cards: [], faq: [] },
];

const DEFAULT_USEFUL_LINKS = ["Home", "About Us", "Contact Us", "Our Services"];
const DEFAULT_OUR_SERVICES = ["Web Development", "Mobile Development", "Machine Learning", "DevOps", "Digital Marketing", "UI/UX Designing"];

export default function FooterSection() {
  const [otherLinks, setOtherLinks] = useState(DEFAULT_OTHER_LINKS);
  const [logoText, setLogoText] = useState("INFLIX Logo");
  const [logoImage, setLogoImage] = useState("");
  const [logoImageFile, setLogoImageFile] = useState(null);
  const [logoImagePreview, setLogoImagePreview] = useState(null);
  const [logoImageAlt, setLogoImageAlt] = useState("");
  const [logoImageWidth, setLogoImageWidth] = useState("");
  const [logoImageHeight, setLogoImageHeight] = useState("");
  const [description, setDescription] = useState("INFLIX is dedicated to reshaping industries through cutting-edge IT solutions.");
  const [copyright, setCopyright] = useState("©Copyright. All rights reserved");
  const [phone, setPhone] = useState("+44 333 344 8047");
  const [emails, setEmails] = useState(["hello@inflix.co.uk", "support@inflix.co.uk"]);
  const [socialIcons, setSocialIcons] = useState([
    { icon: "facebook", url: "https://facebook.com" },
    { icon: "linkedin", url: "https://www.linkedin.com/company/inflixuk/posts/?feedView=all" },
  ]);
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [privacyPolicy, setPrivacyPolicy] = useState("");
  const [usefulLinks] = useState(DEFAULT_USEFUL_LINKS);
  const [ourServices] = useState(DEFAULT_OUR_SERVICES);

  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [footerId, setFooterId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [footerTab, setFooterTab] = useState("logo");
  const [activeIndex, setActiveIndex] = useState(null);
  const [tempLink, setTempLink] = useState({
    slug: "",
    title: "",
    description: "",
    image: "",
    imageAlt: "",
    imageWidth: "",
    imageHeight: "",
    cards: [],
    faq: [],
    customSchemas: [],
  });
  const [linkImageFile, setLinkImageFile] = useState(null);
  const [linkImagePreview, setLinkImagePreview] = useState(null);
  const [linkFormTab, setLinkFormTab] = useState("details");
  const [expandedLinkSchemaIndex, setExpandedLinkSchemaIndex] = useState(null);
  const [oulSeoMeta, setOulSeoMeta] = useState({ title: "", description: "" });
  const [oulSeoLoading, setOulSeoLoading] = useState(false);
  const [oulSeoMessage, setOulSeoMessage] = useState(null);

  const getFooterPayload = (otherLinksOverride = null) => ({
    logoText,
    logoImage: logoImage || "",
    logoImageAlt: logoImageAlt ?? "",
    logoImageWidth: logoImageWidth !== "" && logoImageWidth != null ? logoImageWidth : null,
    logoImageHeight: logoImageHeight !== "" && logoImageHeight != null ? logoImageHeight : null,
    description,
    usefulLinks,
    ourServices,
    otherLinks: otherLinksOverride !== null ? otherLinksOverride : otherLinks,
    phone,
    emails,
    copyright,
    socialIcons,
    termsAndConditions: termsAndConditions ?? "",
    privacyPolicy: privacyPolicy ?? "",
  });

  // Load footer data on component mount
  useEffect(() => {
    const loadFooter = async () => {
      try {
        setLoading(true);
        const response = await getFooter();
        if (response && response.data && response.data.length > 0) {
          const d = response.data[0];
          setFooterId(d._id);
          if (d.logoText) setLogoText(d.logoText);
          if (d.logoImage != null) setLogoImage(d.logoImage);
          if (d.logoImageAlt != null) setLogoImageAlt(d.logoImageAlt ?? "");
          if (d.logoImageWidth != null && d.logoImageWidth !== "") setLogoImageWidth(d.logoImageWidth);
          else setLogoImageWidth("");
          if (d.logoImageHeight != null && d.logoImageHeight !== "") setLogoImageHeight(d.logoImageHeight);
          else setLogoImageHeight("");
          if (d.description) setDescription(d.description);
          if (d.copyright) setCopyright(d.copyright);
          if (d.phone) setPhone(d.phone);
          if (d.emails && d.emails.length) setEmails(d.emails);
          if (d.socialIcons && d.socialIcons.length) setSocialIcons(d.socialIcons);
          if (d.otherLinks && d.otherLinks.length) setOtherLinks(d.otherLinks);
          if (d.termsAndConditions != null) setTermsAndConditions(d.termsAndConditions);
          if (d.privacyPolicy != null) setPrivacyPolicy(d.privacyPolicy);
        }
      } catch (err) {
        console.error("Error loading footer:", err);
      } finally {
        setLoading(false);
      }
    };

    loadFooter();
  }, []);

  const handleLinkChange = (field, value) => {
    setTempLink((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCardChange = (cardIndex, field, value) => {
    const updatedCards = [...tempLink.cards];
    updatedCards[cardIndex][field] = value;
    setTempLink((prev) => ({
      ...prev,
      cards: updatedCards,
    }));
  };

  const addCard = () => {
    setTempLink((prev) => ({
      ...prev,
      cards: [...prev.cards, { title: "", description: "" }],
    }));
  };

  const removeCard = (cardIndex) => {
    if (!confirm("Are you sure you want to remove this card?")) return;
    setTempLink((prev) => ({
      ...prev,
      cards: prev.cards.filter((_, i) => i !== cardIndex),
    }));
  };

  const handleFaqChange = (faqIndex, field, value) => {
    const updated = [...(tempLink.faq || [])];
    if (!updated[faqIndex]) updated[faqIndex] = { question: "", answer: "" };
    updated[faqIndex][field] = value;
    setTempLink((prev) => ({ ...prev, faq: updated }));
  };
  const addFaq = () => {
    setTempLink((prev) => ({
      ...prev,
      faq: [...(prev.faq || []), { question: "", answer: "" }],
    }));
  };
  const removeFaq = (faqIndex) => {
    if (!confirm("Are you sure you want to remove this FAQ?")) return;
    setTempLink((prev) => ({
      ...prev,
      faq: (prev.faq || []).filter((_, i) => i !== faqIndex),
    }));
  };

  const handleDeleteLink = (index) => {
    if (confirm("Are you sure you want to delete this link?")) {
      const updated = otherLinks.filter((_, i) => i !== index);
      setOtherLinks(updated);
    }
  };

  const handleEmailChange = (index, value) => {
    const next = [...emails];
    next[index] = value;
    setEmails(next);
  };
  const addEmail = () => setEmails((prev) => [...prev, ""]);
  const removeEmail = (index) => {
    if (!confirm("Are you sure you want to remove this email?")) return;
    setEmails((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSocialChange = (index, field, value) => {
    const next = socialIcons.map((s, i) => (i === index ? { ...s, [field]: value } : s));
    setSocialIcons(next);
  };
  const addSocialIcon = () => setSocialIcons((prev) => [...prev, { icon: "facebook", url: "" }]);
  const removeSocialIcon = (index) => {
    if (!confirm("Are you sure you want to remove this social icon?")) return;
    setSocialIcons((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (logoImagePreview) URL.revokeObjectURL(logoImagePreview);
    if (file) {
      setLogoImageFile(file);
      setLogoImagePreview(URL.createObjectURL(file));
    } else {
      setLogoImageFile(null);
      setLogoImagePreview(null);
    }
  };

  const handleLinkImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (linkImagePreview && linkImagePreview.startsWith?.("blob:")) URL.revokeObjectURL(linkImagePreview);
    if (file) {
      setLinkImageFile(file);
      setLinkImagePreview(URL.createObjectURL(file));
    } else {
      setLinkImageFile(null);
      setLinkImagePreview(null);
    }
  };

  const handleSaveFooterContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const payload = getFooterPayload();
      if (footerId) {
        const response = await updateFooter(footerId, payload, logoImageFile || undefined);
        if (response?.data?.logoImage) setLogoImage(response.data.logoImage);
        if (response?.data?.logoImageAlt != null) setLogoImageAlt(response.data.logoImageAlt ?? "");
        if (response?.data?.logoImageWidth != null) setLogoImageWidth(response.data.logoImageWidth);
        else setLogoImageWidth("");
        if (response?.data?.logoImageHeight != null) setLogoImageHeight(response.data.logoImageHeight);
        else setLogoImageHeight("");
      } else {
        const response = await createFooter(payload, logoImageFile || undefined);
        if (response?.data?._id) setFooterId(response.data._id);
        if (response?.data?.logoImage) setLogoImage(response.data.logoImage);
        if (response?.data?.logoImageAlt != null) setLogoImageAlt(response.data.logoImageAlt ?? "");
        if (response?.data?.logoImageWidth != null) setLogoImageWidth(response.data.logoImageWidth);
        else setLogoImageWidth("");
        if (response?.data?.logoImageHeight != null) setLogoImageHeight(response.data.logoImageHeight);
        else setLogoImageHeight("");
      }
      setLogoImageFile(null);
      if (logoImagePreview) {
        URL.revokeObjectURL(logoImagePreview);
        setLogoImagePreview(null);
      }
      setSuccess("Footer content saved successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save footer content");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!tempLink.slug || !tempLink.title || !tempLink.description) {
        setError("Please fill in slug, title, and description");
        setLoading(false);
        return;
      }

      const linkToSave = {
        ...tempLink,
        image: tempLink.image || "",
        imageAlt: tempLink.imageAlt ?? "",
        imageWidth: tempLink.imageWidth !== "" && tempLink.imageWidth != null ? Number(tempLink.imageWidth) : null,
        imageHeight: tempLink.imageHeight !== "" && tempLink.imageHeight != null ? Number(tempLink.imageHeight) : null,
        faq: Array.isArray(tempLink.faq) ? tempLink.faq : [],
        customSchemas: Array.isArray(tempLink.customSchemas) ? tempLink.customSchemas : [],
      };
      const newOtherLinks =
        activeIndex !== null
          ? otherLinks.map((link, i) => (i === activeIndex ? linkToSave : link))
          : [...otherLinks, linkToSave];
      const footerPayload = getFooterPayload(newOtherLinks);
      const linkImageIndex = activeIndex !== null ? activeIndex : otherLinks.length;

      let response;
      if (footerId) {
        response = await updateFooter(
          footerId,
          footerPayload,
          undefined,
          linkImageFile || undefined,
          linkImageFile != null ? linkImageIndex : undefined,
        );
      } else {
        response = await createFooter(
          footerPayload,
          undefined,
          linkImageFile || undefined,
          linkImageFile != null ? linkImageIndex : undefined,
        );
        if (response && response.data && response.data._id) {
          setFooterId(response.data._id);
        }
      }

      if (response?.data?.otherLinks) {
        setOtherLinks(response.data.otherLinks);
      } else {
        if (activeIndex !== null) {
          setOtherLinks((prev) =>
            prev.map((link, i) => (i === activeIndex ? linkToSave : link)),
          );
        } else {
          setOtherLinks((prev) => [...prev, linkToSave]);
        }
      }

      setLinkImageFile(null);
      if (linkImagePreview && linkImagePreview.startsWith?.("blob:")) {
        URL.revokeObjectURL(linkImagePreview);
      }
      setLinkImagePreview(null);

      setSuccess("Other Useful Links saved successfully!");
      setShowForm(false);
      setActiveIndex(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving footer:", err);
      setError(err.message || "Failed to save links");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (footerTab !== "oulSeo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.["other-useful-links"];
          setOulSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load other-useful-links SEO meta:", err);
      }
    };
    loadSeo();
  }, [footerTab]);

  const saveOulSeoMeta = async () => {
    setOulSeoLoading(true);
    setOulSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta["other-useful-links"] = { title: oulSeoMeta.title || "", description: oulSeoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setOulSeoMessage({ type: "success", text: "Other Useful Links SEO meta saved." });
      setTimeout(() => setOulSeoMessage(null), 4000);
    } catch (err) {
      setOulSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setOulSeoLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2 uppercase">Footer</h2>
        <p className="text-gray-600">
          Manage logo, description, contact info, social icons, and other useful links
        </p>
      </div>

      {success && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
        {[
          { id: "logo", label: "Logo, Description, Contact & Social Icons" },
          { id: "links", label: "Other Useful Links" },
          { id: "oulSeo", label: "Other Useful Links SEO" },
          { id: "terms", label: "Terms & Privacy" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFooterTab(tab.id)}
            className={`px-4 py-3 font-semibold text-sm border-b-2 -mb-px transition-colors uppercase ${
              footerTab === tab.id
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {footerTab === "logo" && (
        <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo image (upload)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleLogoFileChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 file:cursor-pointer"
                />
                <p className="text-xs text-gray-500 mt-1">JPEG, PNG, GIF or WebP. Max 5MB.</p>
                {(logoImagePreview || logoImage) && (
                  <div className="mt-2 w-32 h-12 relative rounded border border-gray-200 overflow-hidden bg-white">
                    <Image
                      src={logoImagePreview || logoImage}
                      alt={logoImageAlt || "Logo preview"}
                      fill
                      className="object-contain"
                      unoptimized
                      sizes="128px"
                    />
                  </div>
                )}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Logo image alt text</label>
                    <input
                      type="text"
                      value={logoImageAlt}
                      onChange={(e) => setLogoImageAlt(e.target.value)}
                      placeholder="Describe the logo"
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Width (px)</label>
                    <input
                      type="number"
                      min={0}
                      value={logoImageWidth}
                      onChange={(e) => setLogoImageWidth(e.target.value)}
                      placeholder="e.g. 120"
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Height (px)</label>
                    <input
                      type="number"
                      min={0}
                      value={logoImageHeight}
                      onChange={(e) => setLogoImageHeight(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo text (alt)</label>
                <input
                  type="text"
                  value={logoText}
                  onChange={(e) => setLogoText(e.target.value)}
                  placeholder="INFLIX Logo"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo description (under logo)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Company description shown under the logo"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Copyright text</label>
                <input
                  type="text"
                  value={copyright}
                  onChange={(e) => setCopyright(e.target.value)}
                  placeholder="©Copyright. All rights reserved"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 333 344 8047"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Email addresses</label>
                <button type="button" onClick={addEmail} className="text-sm text-blue-600 hover:underline">
                  + Add email
                </button>
              </div>
              <div className="space-y-2">
                {emails.map((email, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => handleEmailChange(i, e.target.value)}
                      placeholder="email@example.com"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeEmail(i)}
                      className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Social icons</label>
                <button type="button" onClick={addSocialIcon} className="text-sm text-blue-600 hover:underline">
                  + Add social icon
                </button>
              </div>
              <div className="space-y-3">
                {socialIcons.map((item, i) => (
                  <div key={i} className="flex flex-wrap gap-2 items-center p-3 bg-white border border-gray-200 rounded">
                    <select
                      value={item.icon}
                      onChange={(e) => handleSocialChange(i, "icon", e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {SOCIAL_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) => handleSocialChange(i, "url", e.target.value)}
                      placeholder="https://..."
                      className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeSocialIcon(i)}
                      className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSaveFooterContent}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 cursor-pointer"
              >
                {loading ? "Saving..." : "Save footer content"}
              </button>
            </div>
        </div>
      )}

      {footerTab === "links" && (
        <div className="space-y-4">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Other Useful Links</h3>
            <p className="text-gray-600 text-sm">Manage links displayed in the footer</p>
          </div>

      {!showForm && (
        <div>
          <button
            onClick={() => {
              setTempLink({ slug: "", title: "", description: "", image: "", imageAlt: "", imageWidth: "", imageHeight: "", cards: [], faq: [], customSchemas: [] });
              setLinkFormTab("details");
              setExpandedLinkSchemaIndex(null);
              setLinkImageFile(null);
              setLinkImagePreview(null);
              setActiveIndex(null);
              setShowForm(true);
            }}
            className="mb-6 px-4 py-2 bg-blue-600 cursor-pointer text-white rounded hover:bg-blue-700 transition"
          >
            + Add New Link
          </button>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : otherLinks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No links added yet. Create your first link!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherLinks.map((link, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition"
                >
                  <h3 className="font-bold text-lg text-gray-800 mb-1">
                    {link.title || "Untitled"}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Slug: <span className="font-mono">{link.slug}</span>
                  </p>
                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                    {(link.description ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "—"}
                  </p>
                  {link.cards && link.cards.length > 0 && (
                    <p className="text-xs text-gray-500 mb-1">
                      {link.cards.length} card(s)
                    </p>
                  )}
                  {link.faq && link.faq.length > 0 && (
                    <p className="text-xs text-gray-500 mb-3">
                      {link.faq.length} FAQ(s)
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setTempLink({
                          ...link,
                          image: link.image || "",
                          imageAlt: link.imageAlt ?? "",
                          imageWidth: link.imageWidth != null && link.imageWidth !== "" ? link.imageWidth : "",
                          imageHeight: link.imageHeight != null && link.imageHeight !== "" ? link.imageHeight : "",
                          faq: Array.isArray(link.faq) ? link.faq : [],
                          customSchemas: Array.isArray(link.customSchemas) ? link.customSchemas : [],
                        });
                        setLinkFormTab("details");
                        setExpandedLinkSchemaIndex(null);
                        setActiveIndex(index);
                        setLinkImageFile(null);
                        setLinkImagePreview(link.image ? link.image : null);
                        setShowForm(true);
                      }}
                      className="flex-1 px-3 py-1 cursor-pointer bg-green-500 text-white text-sm rounded hover:bg-green-600 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteLink(index)}
                      className="flex-1 px-3 py-1 bg-red-500 text-white cursor-pointer text-sm rounded hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="border border-gray-300 rounded-lg p-6 bg-gray-50">
          <h3 className="text-2xl font-bold mb-4">
            {activeIndex !== null ? "Edit Link" : "Add New Link"}
          </h3>

          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setLinkFormTab("details")}
              className={`px-4 py-2 text-sm font-medium rounded-t transition ${
                linkFormTab === "details"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setLinkFormTab("cards")}
              className={`px-4 py-2 text-sm font-medium rounded-t transition ${
                linkFormTab === "cards"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setLinkFormTab("faq")}
              className={`px-4 py-2 text-sm font-medium rounded-t transition ${
                linkFormTab === "faq"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={() => setLinkFormTab("schema")}
              className={`px-4 py-2 text-sm font-medium rounded-t transition ${
                linkFormTab === "schema"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              JSON-LD Schema
            </button>
          </div>

          {linkFormTab === "details" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
              <input
                type="text"
                value={tempLink.slug}
                onChange={(e) => handleLinkChange("slug", e.target.value)}
                placeholder="e.g., useful-link-1"
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                value={tempLink.title}
                onChange={(e) => handleLinkChange("title", e.target.value)}
                placeholder="e.g., Our Services"
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <TinyEditor
                value={tempLink.description ?? ""}
                setValue={(content) => handleLinkChange("description", content)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Link image (optional)</label>
              <p className="text-xs text-gray-500 mb-1">Shown on the useful link page for this link. JPEG, PNG, GIF or WebP. Max 5MB.</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleLinkImageFileChange}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 file:cursor-pointer"
              />
              {(linkImagePreview || tempLink.image) && (
                <div className="mt-2 w-48 h-28 relative rounded border border-gray-200 overflow-hidden bg-white">
                  <Image
                    src={linkImagePreview || tempLink.image}
                    alt={tempLink.imageAlt || "Link preview"}
                    fill
                    className="object-contain"
                    unoptimized
                    sizes="192px"
                  />
                </div>
              )}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Image alt text</label>
                  <input
                    type="text"
                    value={tempLink.imageAlt ?? ""}
                    onChange={(e) => handleLinkChange("imageAlt", e.target.value)}
                    placeholder="Describe the image"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Width (px)</label>
                  <input
                    type="number"
                    min={0}
                    value={tempLink.imageWidth ?? ""}
                    onChange={(e) => handleLinkChange("imageWidth", e.target.value)}
                    placeholder="e.g. 630"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Height (px)</label>
                  <input
                    type="number"
                    min={0}
                    value={tempLink.imageHeight ?? ""}
                    onChange={(e) => handleLinkChange("imageHeight", e.target.value)}
                    placeholder="e.g. 630"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
          )}

          {linkFormTab === "cards" && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-lg text-gray-800">Associated Service Cards</h4>
                <button
                  onClick={addCard}
                  className="px-3 py-1 bg-green-500 cursor-pointer text-white text-sm rounded hover:bg-green-600 transition"
                >
                  + Add Card
                </button>
              </div>
              {tempLink.cards && tempLink.cards.length > 0 ? (
                <div className="space-y-3">
                  {tempLink.cards.map((card, cardIndex) => (
                    <div
                      key={cardIndex}
                      className="border border-gray-200 rounded p-3 bg-white"
                    >
                      <input
                        type="text"
                        value={card.title || ""}
                        onChange={(e) =>
                          handleCardChange(cardIndex, "title", e.target.value)
                        }
                        placeholder="Card title"
                        className="w-full px-3 py-1 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <textarea
                        value={card.description || ""}
                        onChange={(e) =>
                          handleCardChange(
                            cardIndex,
                            "description",
                            e.target.value,
                          )
                        }
                        placeholder="Card description"
                        rows={2}
                        className="w-full px-3 py-1 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => removeCard(cardIndex)}
                        className="px-3 py-1 bg-red-500 cursor-pointer text-white text-sm rounded hover:bg-red-600 transition"
                      >
                        Remove Card
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No cards added. Click "Add Card" to add service cards.
                </p>
              )}
            </div>
          )}

          {linkFormTab === "faq" && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-lg text-gray-800">FAQs</h4>
                <button
                  type="button"
                  onClick={addFaq}
                  className="px-3 py-1 bg-green-500 cursor-pointer text-white text-sm rounded hover:bg-green-600 transition"
                >
                  + Add FAQ
                </button>
              </div>
              <p className="text-xs text-gray-500 mb-4">Shown at the end of this link&apos;s page and in FAQ schema for SEO.</p>
              {(tempLink.faq && tempLink.faq.length > 0) ? (
                <div className="space-y-3">
                  {tempLink.faq.map((item, faqIndex) => (
                    <div
                      key={faqIndex}
                      className="border border-gray-200 rounded p-3 bg-white"
                    >
                      <input
                        type="text"
                        value={item.question || ""}
                        onChange={(e) => handleFaqChange(faqIndex, "question", e.target.value)}
                        placeholder="Question"
                        className="w-full px-3 py-1 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <textarea
                        value={item.answer || ""}
                        onChange={(e) => handleFaqChange(faqIndex, "answer", e.target.value)}
                        placeholder="Answer"
                        rows={2}
                        className="w-full px-3 py-1 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeFaq(faqIndex)}
                        className="px-3 py-1 bg-red-500 cursor-pointer text-white text-sm rounded hover:bg-red-600 transition"
                      >
                        Remove FAQ
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No FAQs added. Click &quot;+ Add FAQ&quot; to add questions and answers. They will appear at the end of the page and in structured data.
                </p>
              )}
            </div>
          )}

          {linkFormTab === "schema" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Paste JSON-LD from a schema generator (e.g. Google Rich Results Test). Multiple schemas are output only on this link&apos;s page.
              </p>
              {(tempLink.customSchemas || []).map((schemaStr, idx) => {
                const isExpanded = expandedLinkSchemaIndex === idx;
                let label = `Schema ${idx + 1}`;
                try {
                  const obj = schemaStr && JSON.parse(schemaStr);
                  if (obj && typeof obj === "object" && obj["@type"]) {
                    label = `${obj["@type"]} (${idx + 1})`;
                  }
                } catch (_) {}
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-gray-200 bg-white overflow-hidden"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setExpandedLinkSchemaIndex(isExpanded ? null : idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setExpandedLinkSchemaIndex(isExpanded ? null : idx);
                        }
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-gray-50 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        {isExpanded ? (
                          <ChevronDown size={18} className="text-gray-500" />
                        ) : (
                          <ChevronRight size={18} className="text-gray-500" />
                        )}
                        {label}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!confirm("Are you sure you want to remove this schema?")) return;
                          setTempLink((prev) => ({
                            ...prev,
                            customSchemas: (prev.customSchemas || []).filter((_, i) => i !== idx),
                          }));
                          setExpandedLinkSchemaIndex(
                            expandedLinkSchemaIndex === idx ? null : expandedLinkSchemaIndex > idx ? expandedLinkSchemaIndex - 1 : expandedLinkSchemaIndex
                          );
                        }}
                        className="text-red-600 hover:underline text-sm flex items-center gap-1 px-2"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="p-3 border-t border-gray-200">
                        <textarea
                          value={schemaStr}
                          onChange={(e) =>
                            setTempLink((prev) => {
                              const list = [...(prev.customSchemas || [])];
                              if (list[idx] !== undefined) list[idx] = e.target.value;
                              return { ...prev, customSchemas: list };
                            })
                          }
                          placeholder='{"@context":"https://schema.org","@type":"Service","name":"...",...}'
                          rows={10}
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setTempLink((prev) => ({
                    ...prev,
                    customSchemas: [...(prev.customSchemas || []), ""],
                  }));
                  setExpandedLinkSchemaIndex((tempLink.customSchemas || []).length);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus size={16} /> Add schema (JSON-LD)
              </button>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white cursor-pointer rounded hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {loading ? "Saving..." : "Save Link"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setActiveIndex(null);
                setTempLink({ slug: "", title: "", description: "", image: "", imageAlt: "", imageWidth: "", imageHeight: "", cards: [], faq: [], customSchemas: [] });
                setLinkFormTab("details");
                setLinkImageFile(null);
                if (linkImagePreview && linkImagePreview.startsWith?.("blob:")) URL.revokeObjectURL(linkImagePreview);
                setLinkImagePreview(null);
              }}
              disabled={loading}
              className="px-6 py-2 bg-gray-400 cursor-pointer text-white rounded hover:bg-gray-500 transition disabled:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
        </div>
      )}

      {footerTab === "oulSeo" && (
        <section
          className="mb-8 p-6 border rounded-lg space-y-4"
          style={{ borderColor: colors.neutral[200], backgroundColor: colors.background?.white ?? "#fff" }}
        >
          <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text?.primary ?? "#1a1a1a" }}>
            Other Useful Links – SEO Meta
          </h3>
          <p className="text-sm" style={{ color: colors.neutral[500] }}>
            Override the meta title and description for <code>/other-useful-links</code>.
          </p>
          {oulSeoMessage && (
            <div
              className="p-3 rounded-md text-sm text-white"
              style={{ backgroundColor: oulSeoMessage.type === "success" ? (colors.green?.[600] ?? "#16a34a") : (colors.red?.[600] ?? "#dc2626") }}
            >
              {oulSeoMessage.text}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Title</label>
              <input
                type="text"
                value={oulSeoMeta.title}
                onChange={(e) => setOulSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Custom title for Other Useful Links page"
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[300], color: colors.text?.primary ?? "#1a1a1a", backgroundColor: colors.background?.white ?? "#fff" }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Description</label>
              <textarea
                value={oulSeoMeta.description}
                onChange={(e) => setOulSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="Custom description for Other Useful Links page"
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[300], color: colors.text?.primary ?? "#1a1a1a", backgroundColor: colors.background?.white ?? "#fff" }}
              />
            </div>
            <button
              onClick={saveOulSeoMeta}
              disabled={oulSeoLoading}
              className="px-5 py-2 rounded-lg text-white font-semibold text-sm uppercase"
              style={{ backgroundColor: oulSeoLoading ? (colors.neutral[400]) : (colors.blue?.[600] ?? "#2563eb") }}
            >
              {oulSeoLoading ? "Saving..." : "Save SEO Meta"}
            </button>
          </div>
        </section>
      )}

      {footerTab === "terms" && (
        <div className="space-y-4">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Terms & Privacy</h3>
            <p className="text-gray-600 text-sm">Edit Terms and Conditions and Privacy Policy content.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Terms and Conditions</label>
            <JoditRichTextEditor
              value={termsAndConditions}
              onChange={(newContent) => setTermsAndConditions(newContent ?? "")}
              placeholder="Enter terms and conditions..."
              minHeight={320}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Privacy Policy</label>
            <JoditRichTextEditor
              value={privacyPolicy}
              onChange={(newContent) => setPrivacyPolicy(newContent ?? "")}
              placeholder="Enter privacy policy..."
              minHeight={320}
            />
          </div>
          <div>
            <button
              type="button"
              onClick={handleSaveFooterContent}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Saving..." : "Save terms & privacy"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
