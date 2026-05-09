"use client";

import Image from "next/image";
import { colors } from "@/config/colorConfig";
import { useState, useEffect, useRef } from "react";
import { Plus, Trash, ChevronDown, ChevronRight } from "lucide-react";
import {
  getServices,
  createService,
  updateService,
  deleteService,
  getServicesSectionConfig,
  updateServicesSectionConfig,
  getDigitalServicesPageConfig,
  updateDigitalServicesPageConfig,
  uploadBlockImage,
} from "./services/servicesSectionService";
import { getBlogCategories } from "../BlogSection/services/blogSectionService";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";
import { normalizeRedirectUrl } from "@/app/admin/utils/normalizeRedirectUrl";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import { stripHtmlToPlainText } from "@/utils/jsonLdBlog";
import { SERVICE_ICONS, getServiceIcon } from "@/config/serviceIcons";
import {
  DEFAULT_SERVICE_BLOCKS,
  SERVICE_EDITOR_STEPS,
  serviceBlockKey,
  withBlockKeys,
  normalizeServiceFromApi,
  getFirstTextBodyFromContentRows,
  HomepageSectionTab,
  DigitalPageHeroExpertise,
  DigitalPageCustomSections,
  ServiceCustomSectionBlocksEditor,
} from "./components";
import HomeCustomSectionBlocksEditor from "../HomeSection/components/HomeCustomSectionBlocksEditor";

const SERVICE_INSERT_AFTER_OPTIONS = [
  { value: "basic", label: "After Hero" },
  { value: "features", label: "After Features & technology" },
  { value: "caseStudies", label: "After Case Studies" },
  { value: "faq", label: "After FAQ" },
  { value: "end", label: "End of page" },
];

export default function ServicesSection({ initialTab = "services", initialDsSection }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Section header (Our Services block on homepage)
  const [sectionConfig, setSectionConfig] = useState({
    sectionSubtitle: "",
    sectionTitle: "",
    sectionDescription: "",
    sectionButton1Text: "Contact Us",
    sectionButton1Url: "/contact-us",
    sectionButton2Text: "Explore More",
    sectionButton2Url: "",
  });
  const [sectionSaving, setSectionSaving] = useState(false);

  const [dsPageConfig, setDsPageConfig] = useState({
    dsHeroTitle: "",
    dsHeroHighlight: "",
    dsHeroDescription: "",
    dsHeroButtonText: "",
    dsHeroButtonUrl: "",
    dsExpertiseHeading: "",
    dsExpertiseHighlight: "",
    dsExpertiseParagraph1: "",
    dsExpertiseParagraph2: "",
    dsExpertiseParagraph3: "",
    dsExpertiseDescription: "",
    dsExpertiseImageUrl: "",
    dsExpertiseImageAlt: "",
    dsExpertiseImageWidth: "",
    dsExpertiseImageHeight: "",
    customSections: [],
  });
  const [dsExpertiseImageFile, setDsExpertiseImageFile] = useState(null);
  const [dsPageSaving, setDsPageSaving] = useState(false);
  const [
    uploadingCustomSectionImageIndex,
    setUploadingCustomSectionImageIndex,
  ] = useState(null);

  // UI states
  const [showForm, setShowForm] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeEditorTab, setActiveEditorTab] = useState(initialTab || "services");
  const [activeServiceEditorStep, setActiveServiceEditorStep] =
    useState(null);
  const fileInputRefs = useRef({});
  const [tempService, setTempService] = useState({
    _id: null,
    slug: "",
    title: "",
    navbarLabel: "",
    tagline: "",
    icon: "FaCode",
    description: "",
    descriptionContentRows: [],
    layout: "image-left",
    image: null,
    imageAlt: "",
    blocksLayout: "single",
    blocks: withBlockKeys([...DEFAULT_SERVICE_BLOCKS.map((b) => ({ ...b }))]),
    features: [],
    technologies: [],
    benefits: "",
    process: "",
    featuresHeading: "KEY FEATURES",
    featuresDescription: "",
    featuresImage: null,
    featuresImageAlt: "",
    featuresImageWidth: null,
    featuresImageHeight: null,
    technologiesHeading: "Technologies We Use",
    caseStudiesLayout: "single",
    caseStudies: [],
    customSections: [],
    faq: [],
  });
  // Sub-section selection for the Digital Services static page (null = Custom Sections default view)
  const [dsPageSection, setDsPageSection] = useState(null);
  const [dsPageSeoMeta, setDsPageSeoMeta] = useState({ title: "", description: "" });
  const [dsPageSeoLoading, setDsPageSeoLoading] = useState(false);
  const [dsPageSeoMessage, setDsPageSeoMessage] = useState(null);
  // Which service custom section is expanded (collapsible) when on Custom sections step (null = none)
  const [expandedServiceCustomSectionIndex, setExpandedServiceCustomSectionIndex] =
    useState(null);
  // Which technology card is being edited (null = show closed cards only)
  const [editingTechnologyIndex, setEditingTechnologyIndex] = useState(null);

  // SEO meta for current service (from SEO API dynamicPageMeta), edited in Services section
  const [serviceSeoMeta, setServiceSeoMeta] = useState({
    title: "",
    description: "",
    customSchemas: [], // Array of pasted JSON-LD strings (multiple schemas per service)
  });
  // Which schema block is expanded in the SEO step (null = all collapsed)
  const [expandedSchemaIndex, setExpandedSchemaIndex] = useState(null);

  // Blog categories for Case Studies tab (from blogs backend)
  const [blogCategories, setBlogCategories] = useState([]);
  const [selectedCategoryForCaseStudy, setSelectedCategoryForCaseStudy] = useState("");

  const [uploadingFeaturesImage, setUploadingFeaturesImage] = useState(false);
  const featuresImageInputRef = useRef(null);

  useEffect(() => {
    setActiveEditorTab(initialTab || "services");
  }, [initialTab]);

  useEffect(() => {
    if (initialTab === "digital" && initialDsSection) {
      setDsPageSection(initialDsSection);
    }
  }, [initialTab, initialDsSection]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [servicesData, configData, dsPageData] = await Promise.all([
          getServices(),
          getServicesSectionConfig(),
          getDigitalServicesPageConfig().catch(() => null),
        ]);

        if (configData) {
          setSectionConfig({
            sectionSubtitle: configData.sectionSubtitle ?? "",
            sectionTitle: configData.sectionTitle ?? "",
            sectionDescription: configData.sectionDescription ?? "",
            sectionButton1Text: configData.sectionButton1Text ?? "Contact Us",
            sectionButton1Url: configData.sectionButton1Url ?? "/contact-us",
            sectionButton2Text: configData.sectionButton2Text ?? "Explore More",
            sectionButton2Url: configData.sectionButton2Url ?? "",
          });
        }
        if (dsPageData) {
          setDsPageConfig({
            dsHeroTitle: dsPageData.dsHeroTitle ?? "",
            dsHeroHighlight: dsPageData.dsHeroHighlight ?? "",
            dsHeroDescription: dsPageData.dsHeroDescription ?? "",
            dsHeroButtonText: dsPageData.dsHeroButtonText ?? "",
            dsHeroButtonUrl: dsPageData.dsHeroButtonUrl ?? "/contact-us",
            dsExpertiseHeading: dsPageData.dsExpertiseHeading ?? "",
            dsExpertiseHighlight: dsPageData.dsExpertiseHighlight ?? "",
            dsExpertiseParagraph1: dsPageData.dsExpertiseParagraph1 ?? "",
            dsExpertiseParagraph2: dsPageData.dsExpertiseParagraph2 ?? "",
            dsExpertiseParagraph3: dsPageData.dsExpertiseParagraph3 ?? "",
            dsExpertiseDescription: (dsPageData.dsExpertiseDescription != null && String(dsPageData.dsExpertiseDescription).trim() !== "")
              ? dsPageData.dsExpertiseDescription
              : [dsPageData.dsExpertiseParagraph1, dsPageData.dsExpertiseParagraph2, dsPageData.dsExpertiseParagraph3].filter(Boolean).join("\n\n") || "",
            dsExpertiseImageUrl: dsPageData.dsExpertiseImageUrl ?? "",
            dsExpertiseImageAlt: dsPageData.dsExpertiseImageAlt ?? "",
            dsExpertiseImageWidth: dsPageData.dsExpertiseImageWidth != null && dsPageData.dsExpertiseImageWidth !== "" ? dsPageData.dsExpertiseImageWidth : "",
            dsExpertiseImageHeight: dsPageData.dsExpertiseImageHeight != null && dsPageData.dsExpertiseImageHeight !== "" ? dsPageData.dsExpertiseImageHeight : "",
            customSections: Array.isArray(dsPageData.customSections)
              ? dsPageData.customSections.map((sec) => {
                  const base = {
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
              : [],
          });
        }

        const normalized = servicesData
          .map((service) => normalizeServiceFromApi(service))
          .filter(Boolean);

        setServices(normalized);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch blog categories when Case Studies step is shown
  useEffect(() => {
    if (activeServiceEditorStep !== "caseStudies" || !showForm) return;
    getBlogCategories()
      .then((data) => setBlogCategories(Array.isArray(data) ? data : []))
      .catch(() => setBlogCategories([]));
  }, [activeServiceEditorStep, showForm]);

  // Load SEO meta for the service being edited (from SEO API dynamicPageMeta)
  useEffect(() => {
    if (!showForm || !tempService?.slug) {
      if (!showForm) {
        setServiceSeoMeta({ title: "", description: "", customSchemas: [] });
        setExpandedSchemaIndex(null);
      }
      return;
    }
    if (activeIndex === null) {
      setServiceSeoMeta({ title: "", description: "", customSchemas: [] });
      setExpandedSchemaIndex(null);
      return;
    }
    let cancelled = false;
    getSeoMeta()
      .then((res) => {
        if (cancelled || !res?.success || !res?.data?.dynamicPageMeta) return;
        const key = `service:${tempService.slug}`;
        const stored = res.data.dynamicPageMeta[key] || {};
        let customSchemas = [];
        let raw = typeof stored.customSchema === "string" ? stored.customSchema.trim() : "";
        if (!raw && stored.jsonLd && typeof stored.jsonLd === "object" && stored.jsonLd.name) {
          try {
            raw = JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              name: stored.jsonLd.name,
              ...(stored.jsonLd.url && { url: stored.jsonLd.url }),
              ...(stored.jsonLd.description && { description: stored.jsonLd.description }),
              ...(stored.jsonLd.image && { image: stored.jsonLd.image }),
            }, null, 2);
          } catch (_) {}
        }
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              customSchemas = parsed
                .map((item) => {
                  if (typeof item === "string" && item.trim()) return item.trim();
                  if (item && typeof item === "object") return JSON.stringify(item, null, 2);
                  return null;
                })
                .filter(Boolean);
            } else if (parsed && typeof parsed === "object") {
              customSchemas = [JSON.stringify(parsed, null, 2)];
            } else {
              customSchemas = [raw];
            }
          } catch (_) {
            customSchemas = [raw];
          }
        }
        setServiceSeoMeta({
          title: stored.title ?? "",
          description: stored.description ?? "",
          customSchemas,
        });
        setExpandedSchemaIndex(null);
      })
      .catch(() => {
        if (!cancelled) {
          setServiceSeoMeta({ title: "", description: "", customSchemas: [] });
          setExpandedSchemaIndex(null);
        }
      });
    return () => { cancelled = true; };
  }, [showForm, tempService?.slug, activeIndex]);

  const saveSectionConfig = async () => {
    try {
      setSectionSaving(true);
      setError(null);
      await updateServicesSectionConfig(sectionConfig);
      setSuccessMessage("Section header updated!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSectionSaving(false);
    }
  };

  const saveDsPageConfig = async () => {
    try {
      setDsPageSaving(true);
      setError(null);
      const formData = new FormData();
      formData.append("dsHeroTitle", dsPageConfig.dsHeroTitle ?? "");
      formData.append("dsHeroHighlight", "");
      formData.append(
        "dsHeroDescription",
        dsPageConfig.dsHeroDescription ?? "",
      );
      formData.append("dsHeroButtonText", dsPageConfig.dsHeroButtonText ?? "");
      formData.append(
        "dsHeroButtonUrl",
        dsPageConfig.dsHeroButtonUrl ?? "/contact-us",
      );
      formData.append(
        "dsExpertiseHeading",
        dsPageConfig.dsExpertiseHeading ?? "",
      );
      formData.append("dsExpertiseHighlight", "");
      formData.append("dsExpertiseParagraph1", "");
      formData.append("dsExpertiseParagraph2", "");
      formData.append("dsExpertiseParagraph3", "");
      formData.append("dsExpertiseDescription", dsPageConfig.dsExpertiseDescription ?? "");
      formData.append("dsExpertiseImageAlt", dsPageConfig.dsExpertiseImageAlt ?? "");
      if (dsPageConfig.dsExpertiseImageWidth !== "" && dsPageConfig.dsExpertiseImageWidth != null)
        formData.append("dsExpertiseImageWidth", String(dsPageConfig.dsExpertiseImageWidth));
      if (dsPageConfig.dsExpertiseImageHeight !== "" && dsPageConfig.dsExpertiseImageHeight != null)
        formData.append("dsExpertiseImageHeight", String(dsPageConfig.dsExpertiseImageHeight));
      const pageCustomSections = (dsPageConfig.customSections || []).map(
        (sec, i) => {
          const item = { order: i };
          if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
            item.contentRows = sec.contentRows.map((row) => ({
              rowLayout: row.rowLayout || "100",
              columns: (row.columns || []).map((col) => ({
                blocks: (col.blocks || []).map(({ _key, ...rest }) => rest),
              })),
            }));
          }
          return item;
        },
      );
      formData.append("customSections", JSON.stringify(pageCustomSections));
      if (dsExpertiseImageFile)
        formData.append("dsExpertiseImage", dsExpertiseImageFile);

      const updated = await updateDigitalServicesPageConfig(formData);
      if (updated) {
        setDsPageConfig((prev) => ({
          ...prev,
          dsExpertiseImageUrl:
            updated.dsExpertiseImageUrl ?? prev.dsExpertiseImageUrl,
          dsExpertiseImageAlt: updated.dsExpertiseImageAlt ?? prev.dsExpertiseImageAlt ?? "",
          dsExpertiseImageWidth: updated.dsExpertiseImageWidth != null ? updated.dsExpertiseImageWidth : prev.dsExpertiseImageWidth ?? "",
          dsExpertiseImageHeight: updated.dsExpertiseImageHeight != null ? updated.dsExpertiseImageHeight : prev.dsExpertiseImageHeight ?? "",
          customSections: Array.isArray(updated.customSections)
            ? updated.customSections.map((sec) => {
                const base = { order: sec.order ?? 0 };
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
            : prev.customSections,
        }));
      }
      setDsExpertiseImageFile(null);
      setSuccessMessage("Digital Services page updated!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setDsPageSaving(false);
    }
  };

  const addServiceCard = () => {
    setActiveEditorTab("services");
    setActiveServiceEditorStep(null);
    setTempService({
      _id: null,
      slug: "",
      title: "",
      navbarLabel: "",
      tagline: "",
      icon: "FaCode",
      description: "",
      descriptionContentRows: [],
      layout: "image-left",
      image: null,
      blocksLayout: "single",
      blocks: withBlockKeys([...DEFAULT_SERVICE_BLOCKS.map((b) => ({ ...b }))]),
      features: [],
      technologies: [],
      benefits: "",
      process: "",
      featuresHeading: "KEY FEATURES",
      featuresDescription: "",
      featuresImage: null,
      featuresImageAlt: "",
      featuresImageWidth: null,
      featuresImageHeight: null,
      technologiesHeading: "Technologies We Use",
      caseStudiesLayout: "single",
      caseStudies: [],
      customSections: [],
      faq: [],
      linkUrl: "",
    });
    setActiveIndex(null);
    setEditingTechnologyIndex(null);
    setShowForm(true);
  };

  const openServiceForEdit = (service, index) => {
    setActiveEditorTab("services");
    setActiveServiceEditorStep(null);
    setTempService(service);
    setActiveIndex(index);
    setEditingTechnologyIndex(null);
    setExpandedServiceCustomSectionIndex(null);
    setShowForm(true);
  };

  const goToNextServiceEditorStep = () => {
    const currentIndex = SERVICE_EDITOR_STEPS.findIndex(
      (step) => step.key === activeServiceEditorStep,
    );
    if (currentIndex < SERVICE_EDITOR_STEPS.length - 1) {
      setActiveServiceEditorStep(SERVICE_EDITOR_STEPS[currentIndex + 1].key);
    }
  };

  const goToPreviousServiceEditorStep = () => {
    const currentIndex = SERVICE_EDITOR_STEPS.findIndex(
      (step) => step.key === activeServiceEditorStep,
    );
    if (currentIndex > 0) {
      setActiveServiceEditorStep(SERVICE_EDITOR_STEPS[currentIndex - 1].key);
    }
  };

  const activeServiceStepIndex = SERVICE_EDITOR_STEPS.findIndex(
    (step) => step.key === activeServiceEditorStep,
  );
  const isFirstServiceStep = activeServiceStepIndex <= 0;
  const isLastServiceStep =
    activeServiceStepIndex >= SERVICE_EDITOR_STEPS.length - 1;

  const handleInputChange = (field, value) => {
    setTempService((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addFeature = () => {
    setTempService((prev) => ({
      ...prev,
      features: [...(Array.isArray(prev.features) ? prev.features : []), ""],
    }));
  };

  const updateFeature = (index, value) => {
    setTempService((prev) => {
      const list = [...(Array.isArray(prev.features) ? prev.features : [])];
      if (index >= 0 && index < list.length) list[index] = value;
      return { ...prev, features: list };
    });
  };

  const removeFeature = (index) => {
    setTempService((prev) => {
      const list = [...(Array.isArray(prev.features) ? prev.features : [])];
      list.splice(index, 1);
      return { ...prev, features: list };
    });
  };

  const handleTechnologyChange = (index, field, value) => {
    setTempService((prev) => {
      const techs = [...(prev.technologies || [])];
      if (!techs[index])
        techs[index] = {
          title: "",
          description: "",
          buttonText: "",
          buttonUrl: "",
        };
      techs[index] = { ...techs[index], [field]: value };
      return { ...prev, technologies: techs };
    });
  };
  const addTechnology = () => {
    setTempService((prev) => ({
      ...prev,
      technologies: [
        ...(prev.technologies || []),
        { title: "", description: "", buttonText: "", buttonUrl: "" },
      ],
    }));
    setEditingTechnologyIndex((tempService.technologies || []).length);
  };
  const removeTechnology = (index) => {
    setTempService((prev) => ({
      ...prev,
      technologies: (prev.technologies || []).filter((_, i) => i !== index),
    }));
    setEditingTechnologyIndex((i) =>
      i === index ? null : i > index ? i - 1 : i,
    );
  };

  const addCustomSection = () => {
    const newIndex = tempService.customSections?.length ?? 0;
    setTempService((prev) => ({
      ...prev,
      customSections: [
        ...(prev.customSections || []),
        {
          order: prev.customSections?.length ?? 0,
          insertAfter: "end",
          titleMain: "",
          titleHighlight: "",
          content: "",
          listItems: [],
          imageUrl: "",
          imagePublicId: "",
          imageAlt: "",
          linkUrl: "",
          linkText: "",
          contentRows: [],
        },
      ],
    }));
    setExpandedServiceCustomSectionIndex(newIndex);
  };

  // Page-level custom sections (static Digital Services page)
  const addDsPageCustomSection = () => {
    setDsPageConfig((prev) => ({
      ...prev,
      customSections: [
        ...(prev.customSections || []),
        {
          order: prev.customSections?.length ?? 0,
          titleMain: "",
          titleHighlight: "",
          content: "",
          listItems: "",
          imageUrl: "",
          imagePublicId: "",
          imageAlt: "",
          linkUrl: "",
          linkText: "",
        },
      ],
    }));
  };

  const handleAddDsPageCustomSectionClick = () => {
    setDsPageConfig((prev) => ({
      ...prev,
      customSections: [
        ...(prev.customSections || []),
        {
          order: (prev.customSections?.length ?? 0),
          contentRows: [],
        },
      ],
    }));
  };

  const updateDsPageCustomSection = (index, field, value) => {
    setDsPageConfig((prev) => {
      const sections = [...(prev.customSections || [])];
      if (!sections[index]) return prev;
      sections[index] = { ...sections[index], [field]: value };
      return { ...prev, customSections: sections };
    });
  };

  const removeDsPageCustomSection = (index) => {
    setDsPageConfig((prev) => {
      const sections = (prev.customSections || []).filter(
        (_, i) => i !== index,
      );
      return { ...prev, customSections: sections };
    });
  };

  const updateCustomSection = (index, field, value) => {
    setTempService((prev) => {
      const sections = [...(prev.customSections || [])];
      if (!sections[index]) return prev;
      sections[index] = { ...sections[index], [field]: value };
      return { ...prev, customSections: sections };
    });
  };

  const removeCustomSection = (index) => {
    setTempService((prev) => {
      const sections = (prev.customSections || []).filter(
        (_, i) => i !== index,
      );
      return { ...prev, customSections: sections };
    });
  };


  const addCaseStudyFromCategory = (categoryName) => {
    const name = (categoryName ?? selectedCategoryForCaseStudy ?? "").trim();
    if (!name) return;
    const slug =
      name
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim() || name.toLowerCase();
    const existing = (tempService.caseStudies || []).some(
      (c) => (c.slug || "").toLowerCase() === slug || (c.title || "").trim().toLowerCase() === name.toLowerCase(),
    );
    if (existing) return;
    setTempService((prev) => ({
      ...prev,
      caseStudies: [
        ...(prev.caseStudies || []),
        {
          title: name,
          slug,
          image: "",
          description: "",
          blocks: [],
          blocksLayout: "single",
          buttonText: "",
          buttonUrl: "",
        },
      ],
    }));
    setSelectedCategoryForCaseStudy("");
  };

  const removeCaseStudy = (index) => {
    setTempService((prev) => ({
      ...prev,
      caseStudies: (prev.caseStudies || []).filter((_, i) => i !== index),
    }));
  };

  const addFaq = () => {
    setTempService((prev) => ({
      ...prev,
      faq: [...(prev.faq || []), { question: "", answer: "" }],
    }));
  };

  const updateFaq = (index, field, value) => {
    setTempService((prev) => {
      const list = [...(prev.faq || [])];
      if (!list[index]) return prev;
      list[index] = { ...list[index], [field]: value };
      return { ...prev, faq: list };
    });
  };

  const removeFaq = (index) => {
    setTempService((prev) => ({
      ...prev,
      faq: (prev.faq || []).filter((_, i) => i !== index),
    }));
  };

  const generateSlugFromTitle = (title) => {
    if (!title) return "";
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  /** Normalize case study slug: strip leading/trailing slashes for clean URL. */
  const normalizeCaseStudySlug = (slug) => {
    if (slug == null || typeof slug !== "string") return "";
    return String(slug).trim().replace(/^\/+|\/+$/g, "") || "";
  };

  const saveService = async () => {
    const service = tempService;
    const shortBody = getFirstTextBodyFromContentRows(service.descriptionContentRows) || service.description || "";
    const derivedDescription = shortBody ? stripHtmlToPlainText(shortBody).trim() || shortBody : "";

    if (
      !service.slug ||
      !service.title ||
      !service.tagline ||
      !derivedDescription
    ) {
      setError("Please fill in all required fields (including Description content)");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        ...service,
        description: derivedDescription,
        fullDescription: derivedDescription,
        layout: service.layout ?? "image-left",
        image: service.image ?? null,
        blocksLayout: service.blocksLayout ?? "single",
        blocks: (service.blocks || []).map(({ _key, ...rest }) => rest),
        features: (Array.isArray(service.features) ? service.features : [])
          .map((f) => String(f).trim())
          .filter(Boolean),
        technologies: Array.isArray(service.technologies)
          ? service.technologies.map((t) => {
              if (typeof t === "string") {
                return {
                  title: t.trim(),
                  description: "",
                  buttonText: "",
                  buttonUrl: "",
                };
              }
              const title = (t.title ?? "").trim();
              const description = (t.description ?? "").trim();
              const buttonText = (t.buttonText ?? t.button_text ?? "").trim();
              const buttonUrl = normalizeRedirectUrl(t.buttonUrl ?? t.button_url ?? "");
              const out = {
                title,
                description,
                buttonText,
                buttonUrl,
                button_text: buttonText,
                button_url: buttonUrl,
              };
              if (t._id) out._id = t._id;
              return out;
            })
          : [],
        benefits:
          typeof service.benefits === "string"
            ? service.benefits
                .split(",")
                .map((b) => b.trim())
                .filter(Boolean)
            : service.benefits || [],
        process:
          typeof service.process === "string"
            ? service.process
                .split(",")
                .map((p) => p.trim())
                .filter(Boolean)
            : service.process || [],
        featuresHeadingMain: service.featuresHeadingMain ?? "KEY",
        featuresHeadingHighlight:
          service.featuresHeadingHighlight ?? "FEATURES",
        featuresDescription: service.featuresDescription ?? "",
        featuresImage: service.featuresImage ?? null,
        featuresImageAlt: service.featuresImageAlt ?? "",
        featuresImageWidth: service.featuresImageWidth ?? null,
        featuresImageHeight: service.featuresImageHeight ?? null,
        technologiesHeading: service.technologiesHeading ?? "Technologies We Use",
        caseStudiesLayout: ["single", "double", "triple"].includes(
          service.caseStudiesLayout,
        )
          ? service.caseStudiesLayout
          : "single",
        caseStudies: (service.caseStudies || []).map((item) => {
          const title = (item.title ?? "").trim();
          const rawSlug = (item.slug ?? "").trim() || generateSlugFromTitle(title);
          const slug = normalizeCaseStudySlug(rawSlug) || generateSlugFromTitle(title);
          return {
            title,
            slug,
            image: "",
            description: "",
            blocks: [],
            blocksLayout: "single",
            buttonText: "",
            buttonUrl: "",
          };
        }),
        customSections: (service.customSections || []).map((sec, i) => {
          const out = {
            order: i,
            insertAfter: sec.insertAfter ?? "end",
            titleMain: sec.titleMain ?? "",
            titleHighlight: sec.titleHighlight ?? "",
            content: sec.content ?? "",
            listItems:
              typeof sec.listItems === "string"
                ? sec.listItems.split(",").map((s) => s.trim()).filter(Boolean)
                : Array.isArray(sec.listItems)
                  ? sec.listItems
                  : [],
            imageUrl: sec.imageUrl ?? "",
            imagePublicId: sec.imagePublicId ?? "",
            imageAlt: sec.imageAlt ?? "",
            linkUrl: sec.linkUrl ?? "",
            linkText: sec.linkText ?? "",
          };
          if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
            out.contentRows = sec.contentRows.map((row) => ({
              rowLayout: row.rowLayout || "100",
              columns: (row.columns || []).map((col) => ({
                blocks: (col.blocks || []).map(({ _key, ...rest }) => rest),
              })),
            }));
          }
          return out;
        }),
        faq: (service.faq || []).map((item) => ({
          question: (item.question ?? "").trim(),
          answer: (item.answer ?? "").trim(),
        })),
      };

      let result;
      if (service._id) {
        result = await updateService(service._id, payload);
        const normalizedUpdated = normalizeServiceFromApi(result);
        const updated = services.map((s) =>
          s._id === service._id && normalizedUpdated ? normalizedUpdated : s,
        );
        setServices(updated);
      } else {
        result = await createService(payload);
        const normalizedNew = normalizeServiceFromApi(result);
        if (normalizedNew) {
          setServices((prev) => [...prev, normalizedNew]);
        }
      }

      setSuccessMessage("Service saved successfully!");
      setShowForm(false);
      setActiveIndex(null);

      // Persist this service's SEO meta to the SEO API (dynamicPageMeta)
      if (service.slug) {
        try {
          const res = await getSeoMeta();
          if (res?.success && res?.data) {
            const d = res.data;
            const dynamicPageMeta = (d.dynamicPageMeta && typeof d.dynamicPageMeta === "object") ? { ...d.dynamicPageMeta } : {};
            const key = `service:${service.slug}`;
            const schemasArr = (Array.isArray(serviceSeoMeta.customSchemas) ? serviceSeoMeta.customSchemas : [])
              .filter((s) => typeof s === "string");
            // Save raw schema strings so invalid JSON is not dropped; buildPageJsonLd will parse each when outputting
            const customSchema = schemasArr.length > 0 ? JSON.stringify(schemasArr) : "";
            dynamicPageMeta[key] = {
              title: serviceSeoMeta.title || "",
              description: serviceSeoMeta.description || "",
              customSchema,
            };
            const pageMeta = (d.pageMeta && typeof d.pageMeta === "object") ? d.pageMeta : {};
            const jsonLd = d.jsonLd && typeof d.jsonLd === "object" ? d.jsonLd : {};
            await updateSeoMeta({
              defaultTitle: d.defaultTitle ?? "",
              defaultDescription: d.defaultDescription ?? "",
              pageMeta,
              dynamicPageMeta,
              jsonLd: {
                enabled: jsonLd.enabled !== false,
                business: jsonLd.business,
                website: jsonLd.website,
              },
            });
          }
        } catch (seoErr) {
          console.error("Failed to save service SEO meta:", seoErr);
        }
      }

      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeService = async (index) => {
    const service = services[index];

    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      if (service._id) await deleteService(service._id);
      setServices(services.filter((_, i) => i !== index));
      setSuccessMessage("Service deleted successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (dsPageSection !== "seo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.["digital-services"];
          setDsPageSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load digital-services SEO meta:", err);
      }
    };
    loadSeo();
  }, [dsPageSection]);

  const saveDsPageSeoMeta = async () => {
    setDsPageSeoLoading(true);
    setDsPageSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta["digital-services"] = { title: dsPageSeoMeta.title || "", description: dsPageSeoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setDsPageSeoMessage({ type: "success", text: "Digital Services SEO meta saved." });
      setTimeout(() => setDsPageSeoMessage(null), 4000);
    } catch (err) {
      setDsPageSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setDsPageSeoLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold uppercase">Services Management</h2>
        <p className="mt-1 text-sm text-slate-600">
          {activeEditorTab === "services"
            ? "Add and edit individual services. They appear on the homepage and on the Digital Services page."
            : "Configure the Digital Services page, homepage services header, and individual service cards below. Each area is grouped into its own block for easier editing."}
        </p>
      </div>

      {successMessage && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-4 rounded-md text-white"
            style={{ backgroundColor: colors.green[600] }}
          >
            {successMessage}
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-4 rounded-md text-white"
            style={{ backgroundColor: colors.red[600] }}
          >
            {error}
          </div>
        </div>
      )}

      {/* Digital Services page – tab UI (Header, Hero & Expertise, Custom Sections button) */}
      {activeEditorTab === "digital" && (
        <>
          <div className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {[
                  { value: "header", label: "Header" },
                  { value: "heroExpertise", label: "Hero & Expertise" },
                  { value: "seo", label: "SEO Meta" },
                ].map((tab) => {
                  const isActive = dsPageSection === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setDsPageSection(tab.value)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors"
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
                onClick={() => setDsPageSection(null)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors"
                style={{
                  borderColor: !dsPageSection ? colors.blue[600] : colors.neutral[200],
                  backgroundColor: !dsPageSection ? "rgba(32, 61, 162, 0.08)" : "transparent",
                  color: !dsPageSection ? colors.blue[600] : colors.text.primary,
                }}
              >
                Custom Sections
              </button>
            </div>
          </div>

          {dsPageSection === "header" && (
            <section
              className="mb-8 p-6 border rounded-lg space-y-4"
              style={{
                borderColor: colors.neutral[200],
                backgroundColor: colors.background.white,
              }}
            >
              <HomepageSectionTab
                sectionConfig={sectionConfig}
                setSectionConfig={setSectionConfig}
                saveSectionConfig={saveSectionConfig}
                sectionSaving={sectionSaving}
              />
            </section>
          )}

          {dsPageSection === "heroExpertise" && (
            <section
              className="mb-8 p-6 border rounded-lg space-y-6"
              style={{
                borderColor: colors.neutral[200],
                backgroundColor: colors.background.white,
              }}
            >
              <DigitalPageHeroExpertise
                dsPageConfig={dsPageConfig}
                setDsPageConfig={setDsPageConfig}
                dsExpertiseImageFile={dsExpertiseImageFile}
                setDsExpertiseImageFile={setDsExpertiseImageFile}
                saveDsPageConfig={saveDsPageConfig}
                dsPageSaving={dsPageSaving}
              />
            </section>
          )}

          {dsPageSection === "seo" && (
            <section
              className="mb-8 p-6 border rounded-lg space-y-4"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
            >
              <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>
                Digital Services Page – SEO Meta
              </h3>
              <p className="text-sm" style={{ color: colors.neutral[500] }}>
                Override the meta title and description for <code>/digital-services</code>.
              </p>
              {dsPageSeoMessage && (
                <div
                  className="p-3 rounded-md text-sm text-white"
                  style={{ backgroundColor: dsPageSeoMessage.type === "success" ? colors.green[600] : colors.red[600] }}
                >
                  {dsPageSeoMessage.text}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Title</label>
                  <input
                    type="text"
                    value={dsPageSeoMeta.title}
                    onChange={(e) => setDsPageSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Custom title for Digital Services page"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                    style={{ borderColor: colors.neutral[300], color: colors.text.primary, backgroundColor: colors.background.white }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Description</label>
                  <textarea
                    value={dsPageSeoMeta.description}
                    onChange={(e) => setDsPageSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    placeholder="Custom description for Digital Services page"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                    style={{ borderColor: colors.neutral[300], color: colors.text.primary, backgroundColor: colors.background.white }}
                  />
                </div>
                <button
                  onClick={saveDsPageSeoMeta}
                  disabled={dsPageSeoLoading}
                  className="px-5 py-2 rounded-lg text-white font-semibold text-sm uppercase"
                  style={{ backgroundColor: dsPageSeoLoading ? colors.neutral[400] : colors.blue[600] }}
                >
                  {dsPageSeoLoading ? "Saving..." : "Save SEO Meta"}
                </button>
              </div>
            </section>
          )}

          {!dsPageSection && (
            <div
              className="bg-white rounded-xl shadow-md p-6 border border-slate-200 mt-4"
            >
              <DigitalPageCustomSections
                dsPageConfig={dsPageConfig}
                handleAddDsPageCustomSectionClick={handleAddDsPageCustomSectionClick}
                removeDsPageCustomSection={removeDsPageCustomSection}
                updateDsPageCustomSection={updateDsPageCustomSection}
                saveDsPageConfig={saveDsPageConfig}
                dsPageSaving={dsPageSaving}
                setError={setError}
              />
            </div>
          )}
        </>
      )}

      <div className={`${activeEditorTab === "services" ? "" : "hidden"}`}>
        <div className="flex justify-between items-center mb-4">
          {!showForm && (
            <h3
              className="text-xl font-semibold"
              style={{ color: colors.text.primary }}
            >
              Services
            </h3>
          )}
          {!showForm && (
            <button
              onClick={addServiceCard}
              className="flex items-center gap-2 px-4 py-2 rounded-md cursor-pointer text-white"
              style={{ backgroundColor: colors.blue[600] }}
            >
              <Plus size={16} /> Add Service
            </button>
          )}
        </div>

        {/* SERVICES CARDS – horizontal row; only when form is closed */}
        {!showForm && (
          <div className="flex flex-wrap gap-4">
            {services.length === 0 ? (
              <p
                className="text-sm py-4"
                style={{ color: colors.neutral[500] }}
              >
                No services yet. Click &ldquo;Add Service&rdquo; to create one.
              </p>
            ) : (
              services.map((service, index) => (
                <div
                  key={service._id ?? index}
                  className="shrink-0 w-full min-w-[260px] max-w-[320px] p-5 rounded-lg border hover:shadow-md transition"
                  style={{
                    backgroundColor: colors.background.light,
                    borderColor: colors.neutral[200],
                  }}
                >
                  <h4 className="text-lg font-semibold mb-2 capitalize line-clamp-1">
                    {service.title || "Untitled Service"}
                  </h4>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                    {service.description || "No description provided"}
                  </p>
                  <div className="flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => openServiceForEdit(service, index)}
                      className="flex-1 px-3 py-2 rounded-md text-sm font-semibold cursor-pointer border"
                      style={{
                        color: colors.blue[600],
                        borderColor: colors.blue[600],
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeService(index)}
                      className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-semibold cursor-pointer border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

<h4
              className="text-lg font-semibold shrink-0"
              style={{ color: colors.text.primary }}
            >
              {tempService?._id
              ? `Edit ${tempService?.title?.trim() || tempService?.name?.trim() || "service"}`
              : "Create service"}
            </h4>

        {/* Step tabs + Custom Sections button (same UI as Home section) */}
        {showForm && (
          <div className="flex flex-wrap items-center justify-between gap-2 mt-6 mb-2">
          
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {SERVICE_EDITOR_STEPS.map((step, index) => {
                  const isActive = activeServiceEditorStep === step.key;
                  return (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => setActiveServiceEditorStep(step.key)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors"
                      style={{
                        borderColor: isActive ? colors.blue[600] : colors.neutral[200],
                        backgroundColor: isActive ? "rgba(32, 61, 162, 0.08)" : "transparent",
                        color: isActive ? colors.blue[600] : colors.text.primary,
                      }}
                    >
                      {index + 1}. {step.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setActiveServiceEditorStep(null)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors shrink-0"
                style={{
                  borderColor: !activeServiceEditorStep ? colors.blue[600] : colors.neutral[200],
                  backgroundColor: !activeServiceEditorStep ? "rgba(32, 61, 162, 0.08)" : "transparent",
                  color: !activeServiceEditorStep ? colors.blue[600] : colors.text.primary,
                }}
              >
                <Plus size={14} /> Custom Sections
              </button>
            </div>
          </div>
        )}

        {/* FORM */}
        {showForm && (
          <section
            className="p-6 border rounded-lg space-y-4"
            style={{
              borderColor: colors.neutral[200],
              backgroundColor: colors.background.white,
            }}
          >

            {activeServiceEditorStep === "basic" && (
              <>
                {/* Slug */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Slug
                  </label>
                  <input
                    type="text"
                    placeholder="web-development"
                    value={tempService.slug}
                    onChange={(e) => handleInputChange("slug", e.target.value)}
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                {/* Title */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Title
                  </label>
                  <input
                    type="text"
                    placeholder="Web Development"
                    value={tempService.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                {/* Navbar label (optional – used in Services dropdown instead of title when set) */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Navbar dropdown label
                  </label>
                  <p className="text-xs text-slate-500 mb-2">
                    Optional. Text shown for this service in the navbar (and footer) Services dropdown. Leave empty to use the title above.
                  </p>
                  <input
                    type="text"
                    placeholder="e.g. Web Dev"
                    value={tempService.navbarLabel ?? ""}
                    onChange={(e) => handleInputChange("navbarLabel", e.target.value)}
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                {/* Tagline */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Tagline
                  </label>
                  <input
                    type="text"
                    placeholder="Fast, scalable, and modern solutions"
                    value={tempService.tagline}
                    onChange={(e) =>
                      handleInputChange("tagline", e.target.value)
                    }
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                {/* Service icon (shown on homepage / digital-services grid) */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-2"
                    style={{ color: colors.neutral[500] }}
                  >
                    Service icon
                  </label>
                  <p className="text-xs text-slate-500 mb-2">
                    Choose the icon shown for this service on the homepage and
                    digital services page.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_ICONS.map(({ key, Icon }) => {
                      const isSelected = (tempService.icon || "FaCode") === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleInputChange("icon", key)}
                          className="w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all"
                          style={{
                            borderColor: isSelected
                              ? colors.blue[600]
                              : colors.neutral[200],
                            backgroundColor: isSelected
                              ? "rgba(37, 99, 235, 0.1)"
                              : colors.background.white,
                            color: isSelected
                              ? colors.blue[600]
                              : colors.neutral[500],
                          }}
                          title={key}
                          aria-label={`Select icon ${key}`}
                        >
                          <Icon className="text-xl" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description — rich text with add content row (no page insert) */}
                <div>
                  <label
                    className="block text-sm font-semibold mb-2"
                    style={{ color: colors.neutral[500] }}
                  >
                    Description
                  </label>
                  <p className="text-xs text-slate-500 mb-2">
                    Rich text with optional rows and columns. Use &ldquo;Add Content Row&rdquo; to add more blocks. Shown on the service detail page and on cards.
                  </p>
                  <HomeCustomSectionBlocksEditor
                    sec={{ contentRows: Array.isArray(tempService.descriptionContentRows) ? tempService.descriptionContentRows : [] }}
                    sectionIndex={0}
                    updateCustomSection={(_, field, value) => {
                      if (field === "contentRows") handleInputChange("descriptionContentRows", value);
                    }}
                    uploadImage={async (file) => {
                      const { url } = await uploadImageApi(file);
                      return { url };
                    }}
                    setError={setError}
                  />
                </div>
              </>
            )}

            {activeServiceEditorStep === "features" && (
              <>
                <div
                  className="p-4 rounded-lg border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.neutral[50],
                  }}
                >
                  <h4
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.neutral[700] }}
                  >
                    Features heading
                  </h4>
                  <p className="text-xs mb-2" style={{ color: colors.neutral[500] }}>
                    Last word is highlighted on the service page.
                  </p>
                  <input
                    type="text"
                    placeholder="e.g. KEY FEATURES"
                    value={tempService.featuresHeading ?? "KEY FEATURES"}
                    onChange={(e) =>
                      handleInputChange("featuresHeading", e.target.value)
                    }
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      className="block text-sm font-semibold"
                      style={{ color: colors.neutral[500] }}
                    >
                      Features
                    </label>
                    <button
                      type="button"
                      onClick={addFeature}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium"
                      style={{
                        color: colors.blue[600],
                        backgroundColor: colors.blue[50],
                        borderColor: colors.blue[200],
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      Add feature
                    </button>
                  </div>
                  <p className="text-xs mb-3" style={{ color: colors.neutral[500] }}>
                    One feature per row. Add or remove rows as needed.
                  </p>
                  {(Array.isArray(tempService.features) ? tempService.features : []).map((text, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-2">
                      <input
                        type="text"
                        placeholder={`Feature ${idx + 1}`}
                        value={text ?? ""}
                        onChange={(e) => updateFeature(idx, e.target.value)}
                        className="flex-1 border rounded-md px-3 py-2 text-sm"
                        style={{ borderColor: colors.neutral[200] }}
                      />
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        className="p-2 rounded-md hover:bg-red-50 transition-colors"
                        style={{ color: colors.neutral[500] }}
                        title="Remove feature"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {(!tempService.features || tempService.features.length === 0) && (
                    <p className="text-sm py-2" style={{ color: colors.neutral[500] }}>
                      No features yet. Click &quot;Add feature&quot; to add one.
                    </p>
                  )}
                  <div className="mt-4">
                    <label
                      className="block text-sm font-semibold mb-1"
                      style={{ color: colors.neutral[500] }}
                    >
                      Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. We deliver end-to-end solutions tailored to your needs."
                      value={tempService.featuresDescription ?? ""}
                      onChange={(e) =>
                        handleInputChange("featuresDescription", e.target.value)
                      }
                      className="w-full border rounded-md px-3 py-2"
                      style={{ borderColor: colors.neutral[200] }}
                    />
                  </div>

                  {/* Features section image (right column on service detail page) – upload thumbnail */}
                  <div
                    className="p-4 rounded-lg border mt-4"
                    style={{
                      borderColor: colors.neutral[200],
                      backgroundColor: colors.neutral[50],
                    }}
                  >
                    <h4
                      className="text-sm font-semibold mb-3"
                      style={{ color: colors.neutral[700] }}
                    >
                      Features image
                    </h4>
                    <input
                      ref={featuresImageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        e.target.value = "";
                        try {
                          setUploadingFeaturesImage(true);
                          setError(null);
                          const { url } = await uploadBlockImage(file);
                          handleInputChange("featuresImage", url);
                        } catch (err) {
                          setError(err?.message || "Image upload failed");
                        } finally {
                          setUploadingFeaturesImage(false);
                        }
                      }}
                    />
                    <div className="flex flex-wrap items-start gap-4 mb-4">
                      <button
                        type="button"
                        onClick={() => featuresImageInputRef.current?.click()}
                        disabled={uploadingFeaturesImage}
                        className="relative w-40 h-28 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-white transition-colors disabled:opacity-50 shrink-0 overflow-hidden"
                        style={{ borderColor: colors.neutral[300], backgroundColor: "white" }}
                      >
                        {tempService.featuresImage ? (
                          <div className="absolute inset-0 rounded-md overflow-hidden bg-neutral-100">
                            <Image
                              src={tempService.featuresImage}
                              alt={tempService.featuresImageAlt || "Features thumbnail"}
                              fill
                              className="object-contain"
                              unoptimized={!tempService.featuresImage?.includes("res.cloudinary.com")}
                              sizes="160px"
                            />
                          </div>
                        ) : uploadingFeaturesImage ? (
                          <span className="text-xs font-medium" style={{ color: colors.neutral[500] }}>Uploading...</span>
                        ) : (
                          <>
                            <Plus className="w-6 h-6" style={{ color: colors.neutral[400] }} />
                            <span className="text-xs font-medium" style={{ color: colors.neutral[500] }}>Upload image</span>
                          </>
                        )}
                      </button>
                      {tempService.featuresImage && (
                        <button
                          type="button"
                          onClick={() => handleInputChange("featuresImage", null)}
                          className="text-sm text-red-600 hover:underline font-medium"
                        >
                          Remove image
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Alt text</label>
                        <input
                          type="text"
                          placeholder="Describe the image"
                          value={tempService.featuresImageAlt ?? ""}
                          onChange={(e) =>
                            handleInputChange("featuresImageAlt", e.target.value)
                          }
                          className="w-full border rounded-md px-3 py-2"
                          style={{ borderColor: colors.neutral[200] }}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Width (px)</label>
                        <input
                          type="number"
                          min={1}
                          placeholder="e.g. 560"
                          value={tempService.featuresImageWidth ?? ""}
                          onChange={(e) =>
                            handleInputChange(
                              "featuresImageWidth",
                              e.target.value === "" ? null : Number(e.target.value),
                            )
                          }
                          className="w-full border rounded-md px-3 py-2"
                          style={{ borderColor: colors.neutral[200] }}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Height (px)</label>
                        <input
                          type="number"
                          min={1}
                          placeholder="e.g. 420"
                          value={tempService.featuresImageHeight ?? ""}
                          onChange={(e) =>
                            handleInputChange(
                              "featuresImageHeight",
                              e.target.value === "" ? null : Number(e.target.value),
                            )
                          }
                          className="w-full border rounded-md px-3 py-2"
                          style={{ borderColor: colors.neutral[200] }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="p-4 rounded-lg border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.neutral[50],
                  }}
                >
                  <h4
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.neutral[700] }}
                  >
                    Technologies heading
                  </h4>
                  <p className="text-xs mb-2" style={{ color: colors.neutral[500] }}>
                    Last word is highlighted on the service page.
                  </p>
                  <input
                    type="text"
                    placeholder="e.g. Technologies We Use"
                    value={
                      tempService.technologiesHeading ?? "Technologies We Use"
                    }
                    onChange={(e) =>
                      handleInputChange("technologiesHeading", e.target.value)
                    }
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>

                {/* Technologies: horizontal closed cards; click to open form */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label
                      className="block text-sm font-semibold"
                      style={{ color: colors.neutral[500] }}
                    >
                      Technologies
                    </label>
                    <button
                      type="button"
                      onClick={addTechnology}
                      className="text-sm font-medium px-3 py-1.5 rounded border"
                      style={{
                        borderColor: colors.primary.main,
                        color: colors.primary.main,
                      }}
                    >
                      + Add technology
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2">
                    {(tempService.technologies || []).length === 0 ? (
                      <p
                        className="text-sm py-2"
                        style={{ color: colors.neutral[500] }}
                      >
                        No technologies added.
                      </p>
                    ) : (
                      (tempService.technologies || []).map((tech, index) => {
                        const isEditing = editingTechnologyIndex === index;
                        return (
                          <div key={index} className="flex flex-col gap-2">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => setEditingTechnologyIndex(index)}
                              onKeyDown={(e) =>
                                e.key === "Enter" &&
                                setEditingTechnologyIndex(index)
                              }
                              className="shrink-0 w-full min-w-[180px] max-w-[240px] p-4 rounded-lg border cursor-pointer hover:shadow-md transition text-left"
                              style={{
                                borderColor: isEditing
                                  ? colors.primary.main
                                  : colors.neutral[200],
                                backgroundColor: colors.background.white,
                                boxShadow: isEditing
                                  ? `0 0 0 2px ${colors.primary.main}`
                                  : undefined,
                              }}
                            >
                              <div className="flex justify-between items-start gap-2">
                                <span
                                  className="font-semibold text-sm line-clamp-1"
                                  style={{ color: colors.text.primary }}
                                >
                                  {tech.title || "Untitled"}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!window.confirm("Are you sure you want to delete this technology?")) return;
                                    removeTechnology(index);
                                  }}
                                  className="shrink-0 px-2 py-1 text-xs rounded text-red-600 hover:bg-red-50"
                                  title="Delete"
                                >
                                  <Trash size={14} />
                                </button>
                              </div>
                              <p
                                className="text-xs line-clamp-2 mt-1"
                                style={{ color: colors.neutral[500] }}
                              >
                                {tech.description || "No description"}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  {editingTechnologyIndex !== null &&
                    (tempService.technologies || [])[editingTechnologyIndex] !=
                      null && (
                      <div
                        className="mt-4 p-4 rounded-lg border space-y-3"
                        style={{
                          borderColor: colors.neutral[200],
                          backgroundColor: colors.background.light,
                        }}
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className="text-sm font-semibold"
                            style={{ color: colors.text.primary }}
                          >
                            Edit technology
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingTechnologyIndex(null)}
                            className="text-sm px-3 py-1.5 rounded border"
                            style={{ borderColor: colors.neutral[200] }}
                          >
                            Close
                          </button>
                        </div>
                        <div className="flex flex-col gap-2">
                          <input
                            type="text"
                            placeholder="Title (e.g. React, Next.js)"
                            value={
                              (tempService.technologies || [])[
                                editingTechnologyIndex
                              ]?.title ?? ""
                            }
                            onChange={(e) =>
                              handleTechnologyChange(
                                editingTechnologyIndex,
                                "title",
                                e.target.value,
                              )
                            }
                            className="w-full border rounded-md px-3 py-2 text-sm"
                            style={{ borderColor: colors.neutral[200] }}
                          />
                          <textarea
                            rows={2}
                            placeholder="Short description (e.g. Modern UI library for building interfaces)"
                            value={
                              (tempService.technologies || [])[
                                editingTechnologyIndex
                              ]?.description ?? ""
                            }
                            onChange={(e) =>
                              handleTechnologyChange(
                                editingTechnologyIndex,
                                "description",
                                e.target.value,
                              )
                            }
                            className="w-full border rounded-md px-3 py-2 text-sm"
                            style={{ borderColor: colors.neutral[200] }}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label
                                className="block text-xs font-semibold mb-1"
                                style={{ color: colors.neutral[500] }}
                              >
                                Button text
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Learn more"
                                value={
                                  (tempService.technologies || [])[
                                    editingTechnologyIndex
                                  ]?.buttonText ?? ""
                                }
                                onChange={(e) =>
                                  handleTechnologyChange(
                                    editingTechnologyIndex,
                                    "buttonText",
                                    e.target.value,
                                  )
                                }
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                style={{ borderColor: colors.neutral[200] }}
                              />
                            </div>
                            <div>
                              <label
                                className="block text-xs font-semibold mb-1"
                                style={{ color: colors.neutral[500] }}
                              >
                                Button URL
                              </label>
                              <input
                                type="text"
                                placeholder="page or https://..."
                                value={
                                  (tempService.technologies || [])[
                                    editingTechnologyIndex
                                  ]?.buttonUrl ?? ""
                                }
                                onChange={(e) =>
                                  handleTechnologyChange(
                                    editingTechnologyIndex,
                                    "buttonUrl",
                                    e.target.value,
                                  )
                                }
                                onBlur={(e) => {
                                  const normalized = normalizeRedirectUrl(e.target.value);
                                  const current = (tempService.technologies || [])[editingTechnologyIndex]?.buttonUrl ?? "";
                                  if (normalized !== current)
                                    handleTechnologyChange(editingTechnologyIndex, "buttonUrl", normalized);
                                }}
                                className="w-full border rounded-md px-3 py-2 text-sm"
                                style={{ borderColor: colors.neutral[200] }}
                              />
                            </div>
                          </div>
                          <p
                            className="text-xs"
                            style={{ color: colors.neutral[500] }}
                          >
                            If both are set, a button will appear on the service
                            page linking to this URL.
                          </p>
                        </div>
                      </div>
                    )}
                </div>

                {/* Benefits – commented out for now
          <div>
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: colors.neutral[500] }}
            >
              Benefits
            </label>
            <textarea
              rows={2}
              placeholder="Improved performance, Better UX, Higher conversions"
              value={tempService.benefits}
              onChange={(e) => handleInputChange("benefits", e.target.value)}
              className="w-full border rounded-md px-3 py-2"
              style={{ borderColor: colors.neutral[200] }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: colors.neutral[500] }}
            >
              Process
            </label>
            <textarea
              rows={2}
              placeholder="Discovery, Design, Development, Launch"
              value={tempService.process}
              onChange={(e) => handleInputChange("process", e.target.value)}
              className="w-full border rounded-md px-3 py-2"
              style={{ borderColor: colors.neutral[200] }}
            />
          </div>
          */}
              </>
            )}

            {activeServiceEditorStep === "caseStudies" && (
              <div
                className="p-4 rounded-lg border space-y-4"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.neutral[50],
                }}
              >
                <h4
                  className="text-sm font-semibold"
                  style={{ color: colors.neutral[700] }}
                >
                  Case Studies
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedCategoryForCaseStudy}
                    onChange={(e) =>
                      setSelectedCategoryForCaseStudy(e.target.value)
                    }
                    className="border rounded-md px-3 py-2 text-sm min-w-[200px]"
                    style={{ borderColor: colors.neutral[200] }}
                  >
                    <option value="">Choose a category…</option>
                    {(blogCategories || []).map((cat) => {
                      const label =
                        typeof cat === "string" ? cat : (cat?.name ?? cat?.label ?? String(cat));
                      return (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => addCaseStudyFromCategory()}
                    disabled={!selectedCategoryForCaseStudy}
                    className="flex items-center gap-1 px-3 py-2 rounded-md text-white text-sm disabled:opacity-50"
                    style={{ backgroundColor: colors.blue[600] }}
                  >
                    <Plus size={14} /> Add as block
                  </button>
                </div>
                {(tempService.caseStudies || []).length === 0 ? (
                  <p className="text-sm" style={{ color: colors.neutral[500] }}>
                    No case studies added.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {(tempService.caseStudies || []).map((item, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between gap-2 p-3 rounded-lg border"
                        style={{
                          borderColor: colors.neutral[200],
                          backgroundColor: "white",
                        }}
                      >
                        <span
                          className="text-sm font-medium"
                          style={{ color: colors.neutral[700] }}
                        >
                          {(item.title || item.slug || "").trim() || `Block ${index + 1}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm("Are you sure you want to remove this case study?")) return;
                            removeCaseStudy(index);
                          }}
                          className="text-red-600 hover:underline text-sm flex items-center gap-1"
                        >
                          <Trash size={14} /> Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeServiceEditorStep === "faq" && (
              <div
                className="p-4 rounded-lg border space-y-4"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.neutral[50],
                }}
              >
                <div className="flex items-center justify-between">
                  <h4
                    className="text-sm font-semibold"
                    style={{ color: colors.neutral[700] }}
                  >
                    FAQ
                  </h4>
                  <button
                    type="button"
                    onClick={addFaq}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-white text-sm"
                    style={{ backgroundColor: colors.blue[600] }}
                  >
                    <Plus size={14} /> Add FAQ
                  </button>
                </div>
                {(tempService.faq || []).length === 0 && (
                  <p className="text-sm" style={{ color: colors.neutral[500] }}>
                    No FAQ items yet.
                  </p>
                )}
                {(tempService.faq || []).map((item, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border space-y-3"
                    style={{
                      borderColor: colors.neutral[300],
                      backgroundColor: "white",
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span
                        className="text-sm font-medium"
                        style={{ color: colors.neutral[600] }}
                      >
                        FAQ {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm("Are you sure you want to remove this FAQ item?")) return;
                          removeFaq(index);
                        }}
                        className="text-red-600 hover:underline text-sm flex items-center gap-1"
                      >
                        <Trash size={14} /> Remove
                      </button>
                    </div>
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1"
                        style={{ color: colors.neutral[500] }}
                      >
                        Question
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. What is included in this service?"
                        value={item.question ?? ""}
                        onChange={(e) =>
                          updateFaq(index, "question", e.target.value)
                        }
                        className="w-full border rounded-md px-2 py-1.5 text-sm"
                        style={{ borderColor: colors.neutral[200] }}
                      />
                    </div>
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1"
                        style={{ color: colors.neutral[500] }}
                      >
                        Answer
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Answer..."
                        value={item.answer ?? ""}
                        onChange={(e) =>
                          updateFaq(index, "answer", e.target.value)
                        }
                        className="w-full border rounded-md px-2 py-1.5 text-sm"
                        style={{ borderColor: colors.neutral[200] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SEO / Meta – meta title, description and optional JSON-LD for this service page */}
            {activeServiceEditorStep === "seo" && (
              <div
                className="p-4 rounded-lg border space-y-4"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.neutral[50],
                }}
              >
                <h4
                  className="text-sm font-semibold"
                  style={{ color: colors.text.primary }}
                >
                  Meta tags for /digital-services/{tempService.slug || "[slug]"}
                </h4>
                <p className="text-xs" style={{ color: colors.neutral[500] }}>
                  Override the page title and meta description for this service
                  in search results. Leave blank to use the service title and
                  tagline.
                </p>
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Meta title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Web Development - INFLIX"
                    value={serviceSeoMeta.title}
                    onChange={(e) =>
                      setServiceSeoMeta((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-semibold mb-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Meta description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Short description for search (150–160 chars)"
                    value={serviceSeoMeta.description}
                    onChange={(e) =>
                      setServiceSeoMeta((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 resize-y"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>
                <div className="pt-3 mt-3 border-t" style={{ borderColor: colors.neutral[200] }}>
                  <p className="text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                    Schemas (JSON-LD)
                  </p>
                  <p className="text-xs mb-3" style={{ color: colors.neutral[500] }}>
                    Paste JSON-LD from a schema generator (e.g. Google Rich Results Test). Multiple schemas are output only on this service&apos;s page. Existing schemas are collapsed; open to edit or add a new one below.
                  </p>
                  {(serviceSeoMeta.customSchemas || []).map((schemaStr, idx) => {
                    const isExpanded = expandedSchemaIndex === idx;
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
                        className="rounded-lg border mb-2 overflow-hidden"
                        style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => setExpandedSchemaIndex(isExpanded ? null : idx)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setExpandedSchemaIndex(isExpanded ? null : idx);
                            }
                          }}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left hover:opacity-90 cursor-pointer"
                          style={{ backgroundColor: "white" }}
                        >
                          <span className="flex items-center gap-2 text-sm font-medium" style={{ color: colors.neutral[700] }}>
                            {isExpanded ? (
                              <ChevronDown size={18} style={{ color: colors.neutral[500] }} />
                            ) : (
                              <ChevronRight size={18} style={{ color: colors.neutral[500] }} />
                            )}
                            {label}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setServiceSeoMeta((prev) => ({
                                ...prev,
                                customSchemas: (prev.customSchemas || []).filter((_, i) => i !== idx),
                              }));
                              setExpandedSchemaIndex(expandedSchemaIndex === idx ? null : expandedSchemaIndex > idx ? expandedSchemaIndex - 1 : expandedSchemaIndex);
                            }}
                            className="text-red-600 hover:underline text-sm flex items-center gap-1 px-2"
                          >
                            <Trash size={14} /> Remove
                          </button>
                        </div>
                        {isExpanded && (
                          <div className="p-3 border-t" style={{ borderColor: colors.neutral[200] }}>
                            <textarea
                              value={schemaStr}
                              onChange={(e) =>
                                setServiceSeoMeta((prev) => {
                                  const list = [...(prev.customSchemas || [])];
                                  if (list[idx] !== undefined) list[idx] = e.target.value;
                                  return { ...prev, customSchemas: list };
                                })
                              }
                              placeholder='{"@context":"https://schema.org","@type":"Service","name":"...",...}'
                              rows={10}
                              className="w-full px-3 py-2 rounded-lg border text-sm font-mono resize-y"
                              style={{ borderColor: colors.neutral[200] }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setServiceSeoMeta((prev) => ({
                        ...prev,
                        customSchemas: [...(prev.customSchemas || []), ""],
                      }));
                      setExpandedSchemaIndex((serviceSeoMeta.customSchemas || []).length);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-white mt-2"
                    style={{ backgroundColor: colors.blue[600] }}
                  >
                    <Plus size={16} /> Add schema (JSON-LD)
                  </button>
                </div>
              </div>
            )}

            {!activeServiceEditorStep && (
            <div
              className="p-4 rounded-lg border space-y-4 mt-6"
              style={{
                borderColor: colors.neutral[200],
                backgroundColor: colors.neutral[50],
              }}
            >
              <div className="flex items-center justify-between">
                <h4
                  className="text-sm font-semibold"
                  style={{ color: colors.neutral[700] }}
                >
                  Custom sections
                </h4>
                <button
                  type="button"
                  onClick={addCustomSection}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-md text-white text-sm"
                  style={{ backgroundColor: colors.blue[600] }}
                >
                  <Plus size={14} /> Add section
                </button>
              </div>
              <div className="space-y-3">
                {(tempService.customSections || []).map((sec, index) => {
                  const isExpanded =
                    expandedServiceCustomSectionIndex === index;
                  const summary = (
                    sec.titleMain ||
                    sec.titleHighlight ||
                    sec.content ||
                    (sec.contentRows?.length ? "Block content" : "")
                  )
                    .toString()
                    .trim()
                    .slice(0, 60);
                  return (
                    <div
                      key={index}
                      className="rounded-lg border overflow-hidden"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                    >
                      <div
                        className="flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-opacity-90"
                        style={{ backgroundColor: isExpanded ? colors.neutral[100] : undefined }}
                        onClick={() => setExpandedServiceCustomSectionIndex(isExpanded ? null : index)}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {isExpanded ? (
                            <ChevronDown size={18} style={{ color: colors.neutral[600], flexShrink: 0 }} />
                          ) : (
                            <ChevronRight size={18} style={{ color: colors.neutral[600], flexShrink: 0 }} />
                          )}
                          <span className="text-sm font-medium truncate" style={{ color: colors.neutral[700] }}>
                            {sec.titleMain?.trim() || sec.titleHighlight?.trim() || `Section ${index + 1}`}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-xs font-medium shrink-0"
                            style={{ backgroundColor: "#eff6ff", color: colors.blue[700] }}
                          >
                            {SERVICE_INSERT_AFTER_OPTIONS.find((o) => o.value === (sec.insertAfter ?? "end"))?.label || "End of page"}
                          </span>
                          {summary && !isExpanded && (
                            <span className="text-xs truncate hidden sm:inline" style={{ color: colors.neutral[500] }}>
                              — {summary}{summary.length >= 60 ? "…" : ""}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!window.confirm("Are you sure you want to delete this custom section?")) return;
                            removeCustomSection(index);
                            if (expandedServiceCustomSectionIndex === index) setExpandedServiceCustomSectionIndex(null);
                            else if (expandedServiceCustomSectionIndex > index) setExpandedServiceCustomSectionIndex(expandedServiceCustomSectionIndex - 1);
                          }}
                          className="text-red-600 hover:underline text-sm flex items-center gap-1 shrink-0 p-1"
                        >
                          <Trash size={14} /> Remove
                        </button>
                      </div>
                      {isExpanded && (
                        <div className="p-4 pt-0 border-t space-y-3" style={{ borderColor: colors.neutral[200] }}>
                          <div>
                            <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[500] }}>Insert after</label>
                            <select
                              value={sec.insertAfter ?? "end"}
                              onChange={(e) => updateCustomSection(index, "insertAfter", e.target.value)}
                              className="w-full rounded-md border px-3 py-2 text-sm"
                              style={{ borderColor: colors.neutral[200] }}
                            >
                              {SERVICE_INSERT_AFTER_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                          <ServiceCustomSectionBlocksEditor
                            sec={sec}
                            sectionIndex={index}
                            updateCustomSection={updateCustomSection}
                            uploadImage={uploadBlockImage}
                            setError={setError}
                            colors={colors}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {(!tempService.customSections || tempService.customSections.length === 0) && (
                <p className="text-sm" style={{ color: colors.neutral[500] }}>
                  No custom sections. Click &ldquo;Add section&rdquo; to add one.
                </p>
              )}
            </div>
            )}


            <div className="flex gap-3 pt-4 flex-wrap">
              {activeServiceEditorStep && (
                <>
                  <button
                    type="button"
                    onClick={goToPreviousServiceEditorStep}
                    disabled={isFirstServiceStep}
                    className="px-4 py-2 border cursor-pointer rounded-md disabled:opacity-50"
                    style={{ borderColor: colors.neutral[200] }}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={goToNextServiceEditorStep}
                    disabled={isLastServiceStep}
                    className="px-4 py-2 border cursor-pointer rounded-md disabled:opacity-50"
                    style={{ borderColor: colors.neutral[200] }}
                  >
                    Next
                  </button>
                </>
              )}
              <button
                onClick={saveService}
                className="px-6 py-2 rounded-md cursor-pointer text-white"
                style={{ backgroundColor: colors.blue[600] }}
              >
                Save Service
              </button>

              <button
                onClick={() => {
                  setShowForm(false);
                  setActiveIndex(null);
                }}
                className="px-6 py-2 border cursor-pointer rounded-md"
                style={{ borderColor: colors.neutral[200] }}
              >
                Cancel
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
