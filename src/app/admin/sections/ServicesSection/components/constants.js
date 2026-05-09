export const DEFAULT_SERVICE_BLOCKS = [
  { type: "image", image: null, imageAlt: "" },
  { type: "text", body: "" },
];

export const ADMIN_EDITOR_TABS = [
  {
    key: "services",
    label: "Service Cards",
    description: "Add and edit individual services",
  },
  {
    key: "homepage",
    label: "Homepage Header",
    description: "Configure homepage services heading and CTAs",
  },
  {
    key: "digital",
    label: "Digital Services Page",
    description: "Edit hero, expertise, and static custom sections",
  },
];

export const SERVICE_EDITOR_STEPS = [
  { key: "basic", label: "Hero Content" },
  { key: "features", label: "Features & technology" },
  { key: "caseStudies", label: "Case Studies" },
  { key: "faq", label: "FAQ" },
  { key: "seo", label: "SEO / Meta" },
];

/** Row layout options for custom section blocks (blog-style). */
export const ROW_LAYOUT_OPTIONS = [
  { value: "100", label: "100" },
  { value: "50/50", label: "50/50" },
  { value: "33/66", label: "33/66" },
  { value: "66/33", label: "66/33" },
  { value: "33/33/33", label: "33/33/33" },
  { value: "25/50/25", label: "25/50/25" },
];
