/** Shared block order for home page. Used by server (page.js) and client (HomePageWrapper / HomeBlockRenderer). */

export const SECTION_ORDER = ["hero", "cards", "ourServices", "techLogoLoop", "testimonials", "latestBlogs", "homeFaq", "end"];

/**
 * Groups custom sections by insertAfter and sorts by order.
 * @param {Array} list
 * @returns {{ [key: string]: Array }}
 */
function groupByInsertAfter(list) {
  const byInsertAfter = {};
  (Array.isArray(list) ? list : []).forEach((sec) => {
    const key = sec.insertAfter ?? "end";
    if (!byInsertAfter[key]) byInsertAfter[key] = [];
    byInsertAfter[key].push({ type: "custom", data: sec });
  });
  Object.keys(byInsertAfter).forEach((key) => {
    byInsertAfter[key].sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
  });
  return byInsertAfter;
}

/**
 * @param {Array} customSections
 * @returns {Array<{ type: string, data?: object }>}
 */
export function buildHomeBlocks(customSections) {
  const merged = groupByInsertAfter(customSections || []);

  const blocks = [];
  SECTION_ORDER.forEach((key) => {
    if (key !== "end") {
      blocks.push({ type: key });
      (merged[key] || []).forEach((item) => blocks.push({ type: item.type, data: item.data }));
    }
  });
  (merged.end || []).forEach((item) => blocks.push({ type: item.type, data: item.data }));
  return blocks;
}
