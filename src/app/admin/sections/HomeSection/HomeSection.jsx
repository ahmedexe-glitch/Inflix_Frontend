"use client";

import { useState, useEffect } from "react";
import { colors } from "@/config/colorConfig";
import {
  getHero,
  createHero,
  updateHero,
  getCards,
  replaceCards,
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getTestimonialsSectionConfig,
  updateTestimonialsSectionConfig,
  getHomePageCustomSections,
  updateHomePageCustomSections,
  getHomePageConfig,
  updateHomePageConfig,
  getFormSectionConfig,
  updateFormSectionConfig,
} from "./services/homeSectionService";
import {
  HeroSectionForm,
  FAQSectionForm,
  CardsSectionForm,
  FormSectionForm,
  TestimonialsSectionForm,
  CustomSectionsForm,
} from "./components";
import { getSeoMeta, updateSeoMeta } from "../SeoSection/services/seoSectionService";

export default function ContentManagement() {
  const [section, setSection] = useState(null);
  const [heroId, setHeroId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [testimonialsList, setTestimonialsList] = useState([]);
  const [showTestimonialForm, setShowTestimonialForm] = useState(false);
  const [testimonialId, setTestimonialId] = useState(null);

  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);

  const [hero, setHero] = useState({
    subtitle: "",
    title: "",
    description: "",
    buttonText: "",
    buttonUrl: "",
    imageAlt: "",
    imageWidth: "",
    imageHeight: "",
  });

  const [heroImage, setHeroImage] = useState(null);
  const [heroImagePreview, setHeroImagePreview] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);

  const [cards, setCards] = useState([
    {
      _id: null,
      title: "Why Choose Us",
      description:
        "INFLIX IT Solutions empowers businesses to dominate the digital arena with innovative strategies and expert guidance.",
      icon: "MdVerifiedUser",
      url: "",
      buttonText: "",
      buttonUrl: "",
    },
    {
      _id: null,
      title: "About Us",
      description:
        "We provide cutting-edge IT solutions to help businesses grow, stay competitive, and achieve success online.",
      icon: "MdGroup",
      url: "",
      buttonText: "",
      buttonUrl: "",
    },
    {
      _id: null,
      title: "Our Mission",
      description:
        "Our mission is to drive growth, reliability, and excellence in every technology-driven endeavor for our clients.",
      icon: "MdAssignment",
      url: "",
      buttonText: "",
      buttonUrl: "",
    },
  ]);

  const [testimonial, setTestimonial] = useState({
    content: "",
    name: "",
    rating: 5,
    avatar: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [testimonialSectionConfig, setTestimonialSectionConfig] = useState({
    sectionSubtitle: "",
    sectionTitle: "",
    sectionDescription: "",
  });
  const [testimonialSectionSaving, setTestimonialSectionSaving] = useState(false);

  const [homeCustomSections, setHomeCustomSections] = useState([]);
  const [homeCustomSectionsSaving, setHomeCustomSectionsSaving] = useState(false);
  const [uploadingImageIndex, setUploadingImageIndex] = useState(null);

  const [homeFaq, setHomeFaq] = useState([]);
  const [homeFaqSectionConfig, setHomeFaqSectionConfig] = useState({
    sectionTitle: "FAQ",
    sectionSubtitle: "Frequently Asked Questions",
  });
  const [homeFaqSaving, setHomeFaqSaving] = useState(false);

  const [formSectionConfig, setFormSectionConfig] = useState({
    heading: "DOMINATE THE DIGITAL",
    headingLine2: "ARENA WITH INFLIX",
    description:
      "At INFLIX IT Solutions Company, we empower businesses with innovative strategies, ensuring growth, reliability, and excellence in every aspect of technology-driven endeavors. Your one-stop shop for cutting-edge IT solutions.",
    tagline: "Our IT experts will reach out to you within 24 hours!",
    formBenefits: [
      "Fill out the form, and an expert consultant will contact you soon.",
      "To ensure the privacy of your data an NDA will be signed before starting the project.",
      "A detailed documentation including timeline and estimations will be shared.",
    ],
    contactAddress: "27 Church Street St Helens, Merseyside England WA10 1AX",
    contactEmail: "uk@inflix.co.uk",
    contactPhone: "+44 333 344 8047",
  });
  const [formSectionSaving, setFormSectionSaving] = useState(false);

  const saveHero = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      if (heroId) {
        await updateHero(heroId, hero, heroImage);
      } else {
        await createHero(hero, heroImage);
      }

      const data = await getHero();
      if (data && data.length > 0) {
        const h = data[0];
        setExistingImageUrl(h.imageUrl || null);
        setHero((prev) => ({
          ...prev,
          imageAlt: h.imageAlt ?? prev.imageAlt ?? "",
          imageWidth: h.imageWidth != null ? h.imageWidth : prev.imageWidth ?? "",
          imageHeight: h.imageHeight != null ? h.imageHeight : prev.imageHeight ?? "",
        }));
      }

      setHeroImage(null);
      setHeroImagePreview(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      console.log("Hero content saved successfully");
    } catch (err) {
      console.error("Error saving hero:", err);
      setError("Failed to save hero content");
    } finally {
      setLoading(false);
    }
  };

  const addHomeCustomSection = () => {
    setHomeCustomSections((prev) => [
      ...prev,
      {
        insertAfter: "end",
        order: prev.length,
        contentRows: [],
      },
    ]);
  };

  const updateHomeCustomSection = (index, field, value) => {
    setHomeCustomSections((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const removeHomeCustomSection = (index) => {
    setHomeCustomSections((prev) => prev.filter((_, i) => i !== index));
  };

  const addHomeFaqItem = () => {
    setHomeFaq((prev) => [...prev, { question: "", answer: "" }]);
  };
  const updateHomeFaqItem = (index, field, value) => {
    setHomeFaq((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };
  const removeHomeFaqItem = (index) => {
    if (!window.confirm("Are you sure you want to delete this FAQ item?")) return;
    setHomeFaq((prev) => prev.filter((_, i) => i !== index));
  };

  const saveHomeCustomSections = async () => {
    try {
      setHomeCustomSectionsSaving(true);
      setError(null);
      const payload = (homeCustomSections || []).map((sec, i) => {
        const item = {
          insertAfter: sec.insertAfter ?? "end",
          order: i,
        };
        if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
          item.contentRows = sec.contentRows.map((row) => ({
            rowLayout: row.rowLayout || "100",
            columns: (row.columns || []).map((col) => ({
              blocks: (col.blocks || []).map(({ _key, ...rest }) => rest),
            })),
          }));
        }
        return item;
      });
      const saved = await updateHomePageCustomSections(payload);
      const normalized = Array.isArray(saved)
        ? saved.map((sec) => {
            const base = { insertAfter: sec.insertAfter ?? "end", order: sec.order ?? 0 };
            if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
              base.contentRows = sec.contentRows.map((row) => ({
                rowLayout: row.rowLayout || "100",
                columns: (row.columns || []).map((col) => ({
                  blocks: (col.blocks || []).map((b) => ({
                    ...b,
                    _key: b._key || `block-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                  })),
                })),
              }));
            } else {
              base.contentRows = [];
            }
            return base;
          })
        : [];
      setHomeCustomSections(normalized);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save custom sections. Is the backend running at " + (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api") + "?");
    } finally {
      setHomeCustomSectionsSaving(false);
    }
  };

  const resetTestimonialForm = () => {
    setTestimonialId(null);
    setTestimonial({
      content: "",
      name: "",
      rating: 5,
      avatar: "",
    });
    setAvatarFile(null);
    setShowTestimonialForm(false);
  };

  const openEditTestimonial = (t) => {
    setTestimonialId(t._id);
    setTestimonial({
      content: t.content || "",
      name: t.name || "",
      rating: t.rating ?? 5,
      avatar: t.avatar || "",
    });
    setAvatarFile(null);
    setShowTestimonialForm(true);
  };

  const refetchTestimonials = async () => {
    try {
      const res = await getTestimonials();
      if (res?.success && Array.isArray(res.data)) {
        setTestimonialsList(res.data);
      }
    } catch (err) {
      console.error("Failed to refetch testimonials:", err);
    }
  };

  const saveTestimonialForm = async () => {
    if (!testimonial.content?.trim() || !testimonial.name?.trim()) {
      setError("Content and name are required");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      const formData = new FormData();
      formData.append("content", testimonial.content || "");
      formData.append("name", testimonial.name || "");
      formData.append("rating", String(testimonial.rating ?? 5));
      if (avatarFile) formData.append("avatar", avatarFile);

      if (testimonialId) {
        await updateTestimonial(testimonialId, formData);
      } else {
        await createTestimonial(formData);
      }

      setAvatarFile(null);
      setShowTestimonialForm(false);
      resetTestimonialForm();
      await refetchTestimonials();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save testimonial");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTestimonial = async (id) => {
    if (!confirm("Delete this testimonial?")) return;
    try {
      setLoading(true);
      setError(null);
      await deleteTestimonial(id);
      await refetchTestimonials();
      if (testimonialId === id) resetTestimonialForm();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to delete testimonial");
    } finally {
      setLoading(false);
    }
  };

  // Load existing hero data on component mount
  useEffect(() => {
    const loadHeroData = async () => {
      try {
        setLoading(true);
        const data = await getHero();
        
        if (data && data.length > 0) {
          const heroData = data[0];
          setHeroId(heroData._id);
          setHero({
            subtitle: heroData.subtitle ?? "",
            title: heroData.title ?? "",
            description: heroData.description ?? "",
            buttonText: heroData.buttonText ?? "",
            buttonUrl: heroData.buttonUrl ?? "",
            imageAlt: heroData.imageAlt != null ? String(heroData.imageAlt) : "",
            imageWidth: heroData.imageWidth != null && heroData.imageWidth !== "" ? Number(heroData.imageWidth) : "",
            imageHeight: heroData.imageHeight != null && heroData.imageHeight !== "" ? Number(heroData.imageHeight) : "",
          });
          if (heroData.imageUrl) {
            setExistingImageUrl(heroData.imageUrl);
          }
        }
      } catch (err) {
        console.error("Failed to load hero data:", err);
        setError("Failed to load hero data");
      } finally {
        setLoading(false);
      }
    };

    loadHeroData();
  }, []);

  // Load existing cards data from backend
  useEffect(() => {
    const loadCardsData = async () => {
      try {
        const data = await getCards();
        if (data && Array.isArray(data) && data.length > 0) {
          setCards(
            data.map((c) => ({
              _id: c._id,
              title: c.title || c.heading || "",
              description: c.description || "",
              icon: c.icon || "MdVerifiedUser",
              url: c.url || "",
              buttonText: c.buttonText || "",
              buttonUrl: c.buttonUrl || "",
            })),
          );
        }
      } catch (err) {
        console.error("Failed to load cards data:", err);
      }
    };

    loadCardsData();
  }, []);

  // Load home page custom sections on mount
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getHomePageCustomSections();
        setHomeCustomSections(
          Array.isArray(data)
            ? data.map((sec) => {
                const base = {
                  insertAfter: sec.insertAfter ?? "end",
                  order: sec.order ?? 0,
                };
                if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
                  base.contentRows = sec.contentRows.map((row) => ({
                    rowLayout: row.rowLayout || "100",
                    columns: (row.columns || []).map((col) => ({
                      blocks: (col.blocks || []).map((b) => ({
                        ...b,
                        _key: `block-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                      })),
                    })),
                  }));
                } else {
                  base.contentRows = [];
                }
                return base;
              })
            : []
        );
      } catch (err) {
        console.error("Failed to load home custom sections:", err);
      }
    };
    load();
  }, []);

  // Load FAQ when FAQ tab is active
  useEffect(() => {
    if (section !== "FAQ") return;
    const load = async () => {
      try {
        const config = await getHomePageConfig();
        setHomeFaq(Array.isArray(config.faq) ? config.faq.map((item) => ({
          question: item.question ?? "",
          answer: item.answer ?? "",
        })) : []);
        setHomeFaqSectionConfig(config.faqSectionConfig && typeof config.faqSectionConfig === "object"
          ? {
              sectionTitle: config.faqSectionConfig.sectionTitle ?? "FAQ",
              sectionSubtitle: config.faqSectionConfig.sectionSubtitle ?? "Frequently Asked Questions",
            }
          : { sectionTitle: "FAQ", sectionSubtitle: "Frequently Asked Questions" });
      } catch (err) {
        console.error("Failed to load home FAQ:", err);
      }
    };
    load();
  }, [section]);

  // Load form section config when Form Section tab is active
  useEffect(() => {
    if (section !== "FormSection") return;
    const load = async () => {
      try {
        const data = await getFormSectionConfig();
        if (data) {
          setFormSectionConfig({
            heading: data.heading ?? "DOMINATE THE DIGITAL",
            headingLine2: data.headingLine2 ?? "",
            description: data.description ?? "",
            tagline: data.tagline ?? "",
            formBenefits: Array.isArray(data.formBenefits) ? data.formBenefits : [],
            contactAddress: data.contactAddress ?? "",
            contactEmail: data.contactEmail ?? "",
            contactPhone: data.contactPhone ?? "",
          });
        }
      } catch (err) {
        console.error("Failed to load form section config:", err);
      }
    };
    load();
  }, [section]);

  // Load testimonials list and section config when Testimonials section is active
  useEffect(() => {
    if (section !== "Testimonials") return;
    const load = async () => {
      try {
        const [testimonialsRes, configRes] = await Promise.all([
          getTestimonials(),
          getTestimonialsSectionConfig(),
        ]);
        const data = testimonialsRes?.data;
        if (data && Array.isArray(data)) {
          setTestimonialsList(data);
        }
        if (configRes) {
          setTestimonialSectionConfig({
            sectionSubtitle: configRes.sectionSubtitle ?? "",
            sectionTitle: configRes.sectionTitle ?? "",
            sectionDescription: configRes.sectionDescription ?? "",
          });
        }
      } catch (err) {
        console.error("Failed to load testimonials:", err);
      }
    };

    load();
  }, [section]);

  useEffect(() => {
    if (section !== "SEO") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.home;
          setSeoMeta({
            title: stored?.title ?? "",
            description: stored?.description ?? "",
          });
        }
      } catch (err) {
        console.error("Failed to load home SEO meta:", err);
      }
    };
    loadSeo();
  }, [section]);

  const saveSeoMeta = async () => {
    setSeoLoading(true);
    setSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta.home = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "Home SEO meta saved." });
      setTimeout(() => setSeoMessage(null), 4000);
    } catch (err) {
      setSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setSeoLoading(false);
    }
  };

  const saveContent = async () => {
    if (section === "CardsSection") {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        const payload = cards.map((c) => ({
          title: c.title,
          description: c.description,
          icon: c.icon || "MdVerifiedUser",
          url: "",
          buttonText: c.buttonText || "",
          buttonUrl: c.buttonUrl || "",
        }));
        await replaceCards(payload);

        const updatedData = await getCards();
        if (
          updatedData &&
          Array.isArray(updatedData) &&
          updatedData.length > 0
        ) {
          setCards(
            updatedData.map((c) => ({
              _id: c._id,
              title: c.title || c.heading || "",
              description: c.description || "",
              icon: c.icon || "MdVerifiedUser",
              url: c.url || "",
              buttonText: c.buttonText || "",
              buttonUrl: c.buttonUrl || "",
            })),
          );
        }

        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        console.log("Cards content saved successfully");
      } catch (err) {
        console.error("Error saving cards:", err);
        setError("Failed to save cards content");
      } finally {
        setLoading(false);
      }
    } else if (section === "Testimonials") {
      // Testimonial form save is handled by the form's own Save button (saveTestimonialForm)
      return;
    } else if (section === "FAQ") {
      // FAQ save is handled by Save FAQ button (saveHomeFaq)
      return;
    } else {
      console.log({ section, hero, cards, testimonial: {} });
    }
  };

  const saveFormSectionConfig = async () => {
    try {
      setFormSectionSaving(true);
      setError(null);
      setSuccess(false);
      await updateFormSectionConfig({
        heading: formSectionConfig.heading ?? "",
        headingLine2: formSectionConfig.headingLine2 ?? "",
        description: formSectionConfig.description ?? "",
        tagline: formSectionConfig.tagline ?? "",
        formBenefits:
          typeof formSectionConfig.formBenefits === "string"
            ? formSectionConfig.formBenefits.split("\n").map((s) => s.trim()).filter(Boolean)
            : Array.isArray(formSectionConfig.formBenefits)
              ? formSectionConfig.formBenefits
              : [],
        contactAddress: formSectionConfig.contactAddress ?? "",
        contactEmail: formSectionConfig.contactEmail ?? "",
        contactPhone: formSectionConfig.contactPhone ?? "",
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save form section");
    } finally {
      setFormSectionSaving(false);
    }
  };

  const saveHomeFaq = async () => {
    try {
      setHomeFaqSaving(true);
      setError(null);
      setSuccess(false);
      const config = await getHomePageConfig();
      const faqPayload = (homeFaq || []).map((item) => ({
        question: (item.question ?? "").trim(),
        answer: (item.answer ?? "").trim(),
      })).filter((item) => item.question || item.answer);
      await updateHomePageConfig({
        customSections: config.customSections ?? [],
        faq: faqPayload,
        faqSectionConfig: {
          sectionTitle: (homeFaqSectionConfig?.sectionTitle ?? "").trim() || "FAQ",
          sectionSubtitle: (homeFaqSectionConfig?.sectionSubtitle ?? "").trim() || "Frequently Asked Questions",
        },
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save FAQ");
    } finally {
      setHomeFaqSaving(false);
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen space-y-6">
      {/* Welcome Message */}
      <div className="rounded-xl text-gray-700 mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Welcome to Inflix Admin Panel
        </h1>
        <p className="text-gray-600 text-sm">
          Your admin hub for managing and updating website content.
        </p>
      </div>

      <div className="mb-2">
  <h2 className="text-3xl font-bold text-slate-800 mb-4 uppercase">Home Page</h2>

  <div className="flex flex-wrap items-center justify-between gap-2">
    
    <div className="flex flex-wrap items-center gap-2 font-semibold min-w-0">
      {[
        { value: "Hero", label: "Hero" },
        { value: "FAQ", label: "FAQ" },
        { value: "CardsSection", label: "Cards" },
        { value: "FormSection", label: "Form Section" },
        { value: "Testimonials", label: "Testimonials" },
        { value: "SEO", label: "SEO Meta" },
      ].map((tab) => {
        const isActive = section === tab.value;

        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => setSection(tab.value)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors uppercase"
            style={{
              borderColor: isActive ? colors.blue[600] : colors.neutral[200],
              backgroundColor: isActive ? "rgba(32, 61, 162, 0.08)" : "transparent",
              color: isActive ? colors.blue[600] : colors.text.primary,
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>

    <button
      type="button"
      onClick={() => setSection(null)}
      className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors uppercase"
      style={{
        borderColor: !section ? colors.blue[600] : colors.neutral[200],
        backgroundColor: !section ? "rgba(32, 61, 162, 0.08)" : "transparent",
        color: !section ? colors.blue[600] : colors.text.primary,
      }}
    >
      Custom Sections
    </button>

  </div>
       </div>

      {/* Success / Error notifications – fixed top right so visible when scrolled */}
      {success && (
        <div className="fixed top-4 right-4 z-[100] max-w-md w-[calc(100%-2rem)] shadow-lg">
          <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            ✓ Changes saved successfully!
          </div>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md w-[calc(100%-2rem)] shadow-lg">
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            ✗ {error}
          </div>
        </div>
      )}

      {section && (
      <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200 space-y-8">
        {section === "Hero" && (
          <>
            <div>
              <HeroSectionForm
                hero={hero}
                setHero={setHero}
                heroImage={heroImage}
                setHeroImage={setHeroImage}
                heroImagePreview={heroImagePreview}
                setHeroImagePreview={setHeroImagePreview}
                existingImageUrl={existingImageUrl}
                setExistingImageUrl={setExistingImageUrl}
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={saveHero}
                  disabled={loading}
                  className="px-6 py-2 rounded-lg text-white font-semibold cursor-pointer shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: colors.blue[600] }}
                >
                  {loading ? "Saving..." : "Save Hero"}
                </button>
              </div>
            </div>

          </>
        )}
        {section === "FAQ" && (
          <FAQSectionForm
            homeFaqSectionConfig={homeFaqSectionConfig}
            setHomeFaqSectionConfig={setHomeFaqSectionConfig}
            homeFaq={homeFaq}
            addHomeFaqItem={addHomeFaqItem}
            updateHomeFaqItem={updateHomeFaqItem}
            removeHomeFaqItem={removeHomeFaqItem}
            saveHomeFaq={saveHomeFaq}
            homeFaqSaving={homeFaqSaving}
          />
        )}

        {section === "CardsSection" && (
          <CardsSectionForm cards={cards} setCards={setCards} />
        )}

        {section === "FormSection" && (
          <FormSectionForm
            formSectionConfig={formSectionConfig}
            setFormSectionConfig={setFormSectionConfig}
            saveFormSectionConfig={saveFormSectionConfig}
            formSectionSaving={formSectionSaving}
          />
        )}

        {section === "Testimonials" && (
          <TestimonialsSectionForm
            testimonialSectionConfig={testimonialSectionConfig}
            setTestimonialSectionConfig={setTestimonialSectionConfig}
            updateTestimonialsSectionConfig={updateTestimonialsSectionConfig}
            testimonialSectionSaving={testimonialSectionSaving}
            setTestimonialSectionSaving={setTestimonialSectionSaving}
            setError={setError}
            setSuccess={setSuccess}
            showTestimonialForm={showTestimonialForm}
            setShowTestimonialForm={setShowTestimonialForm}
            testimonialId={testimonialId}
            testimonial={testimonial}
            setTestimonial={setTestimonial}
            avatarFile={avatarFile}
            setAvatarFile={setAvatarFile}
            resetTestimonialForm={resetTestimonialForm}
            saveTestimonialForm={saveTestimonialForm}
            loading={loading}
            testimonialsList={testimonialsList}
            openEditTestimonial={openEditTestimonial}
            handleDeleteTestimonial={handleDeleteTestimonial}
          />
        )}

        {section === "SEO" && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold" style={{ color: colors.text.primary }}>Home Page – SEO Meta</h3>
            <p className="text-sm" style={{ color: colors.neutral[500] }}>
              Override the meta title and description for the Home page. Leave blank to use the site-wide default.
            </p>
            {seoMessage && (
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: seoMessage.type === "success" ? "#D1FAE5" : "#FEE2E2",
                  color: seoMessage.type === "success" ? "#065F46" : "#991B1B",
                }}
              >
                {seoMessage.text}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta title</label>
              <input
                type="text"
                value={seoMeta.title}
                onChange={(e) => setSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Home page title for search engines"
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta description</label>
              <textarea
                value={seoMeta.description}
                onChange={(e) => setSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Short description for search engines (recommended 150–160 characters)"
                rows={3}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 resize-y"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveSeoMeta}
                disabled={seoLoading}
                className="px-6 py-2 rounded-lg text-white font-semibold cursor-pointer shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: colors.blue[600] }}
              >
                {seoLoading ? "Saving..." : "Save SEO Meta"}
              </button>
            </div>
          </div>
        )}

      </div>
      )}

      {/* Custom Sections – shown by default when no dropdown section is selected */}
      {!section && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200 mt-4">
          <CustomSectionsForm
            homeCustomSections={homeCustomSections}
            addHomeCustomSection={addHomeCustomSection}
            updateHomeCustomSection={updateHomeCustomSection}
            removeHomeCustomSection={removeHomeCustomSection}
            saveHomeCustomSections={saveHomeCustomSections}
            homeCustomSectionsSaving={homeCustomSectionsSaving}
            setError={setError}
          />
        </div>
      )}

      {/* SAVE (Cards only; other sections use their own buttons) */}
      {section === "CardsSection" && (
        <button
          onClick={saveContent}
          disabled={loading}
          className="px-8 py-3 rounded-lg text-white font-semibold cursor-pointer shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          style={{ backgroundColor: colors.blue[600] }}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      )}
    </div>
  );
}
