"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  getNavbar,
  updateNavbar,
  createNavbar,
} from "./services/navbarSectionService";
import { getServices } from "@/layout/OurServices/services/ourServicesService";
import { colors } from "@/config/colorConfig";

const DEFAULT_LINKS = [
  { label: "Home", href: "/", order: 0, isDropdown: false, openInNewTab: false, subLinks: [] },
  { label: "About Us", href: "/about", order: 1, isDropdown: false, openInNewTab: false, subLinks: [] },
  { label: "Services", href: "/digital-services", order: 2, isDropdown: true, openInNewTab: false, subLinks: [] },
  { label: "Our Products", href: "/shop", order: 3, isDropdown: false, openInNewTab: false, subLinks: [] },
  { label: "Portfolio", href: "/portfolio", order: 4, isDropdown: false, openInNewTab: false, subLinks: [] },
  { label: "Blog", href: "/blog", order: 5, isDropdown: false, openInNewTab: false, subLinks: [] },
  { label: "Contact", href: "/contact-us", order: 6, isDropdown: false, openInNewTab: false, subLinks: [] },
];

const DEFAULT_BUTTONS = [
  { label: "Login", href: "/login", variant: "primary", order: 0, openInNewTab: false },
];

const VARIANT_OPTIONS = [
  { value: "primary", label: "Primary" },
  { value: "secondary", label: "Secondary" },
  { value: "outline", label: "Outline" },
];

export default function NavbarSection() {
  const [navbarId, setNavbarId] = useState(null);
  const [logoImage, setLogoImage] = useState("");
  const [logoImageFile, setLogoImageFile] = useState(null);
  const [logoImagePreview, setLogoImagePreview] = useState(null);
  const [logoAlt, setLogoAlt] = useState("Inflix - IT solutions, website development and digital services");
  const [logoHref, setLogoHref] = useState("/");
  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [buttons, setButtons] = useState(DEFAULT_BUTTONS);
  const [mobileDrawerTagline, setMobileDrawerTagline] = useState("Dominate the Digital Arena");
  const [mobileDrawerEmail, setMobileDrawerEmail] = useState("hello@inflix.co.uk");
  const [activeTab, setActiveTab] = useState("logo");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [servicesList, setServicesList] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getNavbar();
        if (res?.data?.length > 0) {
          const d = res.data[0];
          setNavbarId(d._id);
          if (d.logoImage != null) setLogoImage(d.logoImage);
          if (d.logoAlt) setLogoAlt(d.logoAlt);
          if (d.logoHref) setLogoHref(d.logoHref);
          if (d.links?.length) setLinks(d.links.map((l, i) => ({ ...l, order: l.order ?? i, subLinks: Array.isArray(l.subLinks) ? l.subLinks : [] })));
          if (d.buttons?.length) setButtons(d.buttons.map((b, i) => ({ ...b, order: b.order ?? i })));
          if (d.mobileDrawerTagline) setMobileDrawerTagline(d.mobileDrawerTagline);
          if (d.mobileDrawerEmail) setMobileDrawerEmail(d.mobileDrawerEmail);
        }
      } catch (err) {
        console.error("Error loading navbar:", err);
        setError("Failed to load navbar config");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    getServices()
      .then((data) => setServicesList(Array.isArray(data) ? data : []))
      .catch(() => setServicesList([]));
  }, []);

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

  const handleLinkChange = (index, field, value) => {
    setLinks((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      next[index] = { ...next[index], [field]: value };
      if (field === "order") next[index].order = Number(value) || 0;
      if (field === "isDropdown" || field === "openInNewTab") next[index][field] = !!value;
      return next;
    });
  };

  const addLink = () => {
    setLinks((prev) => [
      ...prev,
      { label: "New Link", href: "#", order: prev.length, isDropdown: false, openInNewTab: false, subLinks: [] },
    ]);
  };

  const addSubLink = (linkIndex) => {
    setLinks((prev) => {
      const next = [...prev];
      if (!next[linkIndex]) return prev;
      const sub = next[linkIndex].subLinks || [];
      next[linkIndex] = { ...next[linkIndex], subLinks: [...sub, { label: "Sub link", href: "#" }] };
      return next;
    });
  };

  const removeSubLink = (linkIndex, subIndex) => {
    setLinks((prev) => {
      const next = [...prev];
      if (!next[linkIndex] || !next[linkIndex].subLinks) return prev;
      next[linkIndex] = {
        ...next[linkIndex],
        subLinks: next[linkIndex].subLinks.filter((_, i) => i !== subIndex),
      };
      return next;
    });
  };

  const handleSubLinkChange = (linkIndex, subIndex, field, value) => {
    setLinks((prev) => {
      const next = [...prev];
      if (!next[linkIndex] || !next[linkIndex].subLinks) return prev;
      const sub = [...(next[linkIndex].subLinks || [])];
      if (!sub[subIndex]) return prev;
      sub[subIndex] = { ...sub[subIndex], [field]: value };
      next[linkIndex] = { ...next[linkIndex], subLinks: sub };
      return next;
    });
  };

  const removeLink = (index) => {
    if (confirm("Remove this link?")) {
      setLinks((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const moveLink = (index, dir) => {
    if (dir === "up" && index === 0) return;
    if (dir === "down" && index === links.length - 1) return;
    const next = [...links];
    const swap = dir === "up" ? index - 1 : index + 1;
    [next[index], next[swap]] = [next[swap], next[index]];
    next.forEach((l, i) => (l.order = i));
    setLinks(next);
  };

  const handleButtonChange = (index, field, value) => {
    setButtons((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      next[index] = { ...next[index], [field]: value };
      if (field === "order") next[index].order = Number(value) || 0;
      if (field === "openInNewTab") next[index].openInNewTab = !!value;
      return next;
    });
  };

  const addButton = () => {
    setButtons((prev) => [
      ...prev,
      { label: "Button", href: "#", variant: "primary", order: prev.length, openInNewTab: false },
    ]);
  };

  const removeButton = (index) => {
    if (confirm("Remove this button?")) {
      setButtons((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const getPayload = () => ({
    logoImage,
    logoAlt,
    logoHref,
    links: links.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    buttons: buttons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    mobileDrawerTagline,
    mobileDrawerEmail,
  });

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const payload = getPayload();
      if (navbarId) {
        await updateNavbar(navbarId, payload, logoImageFile || undefined);
      } else {
        const res = await createNavbar(payload, logoImageFile || undefined);
        if (res?.data?._id) setNavbarId(res.data._id);
        if (res?.data?.logoImage) setLogoImage(res.data.logoImage);
      }
      setLogoImageFile(null);
      if (logoImagePreview) {
        URL.revokeObjectURL(logoImagePreview);
        setLogoImagePreview(null);
      }
      setSuccess("Navbar saved successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save navbar");
      setTimeout(() => setError(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p style={{ color: colors.text.primary }}>Loading navbar config...</p>
      </div>
    );
  }

  const TABS = [
    { id: "logo", label: "Logo & Branding" },
    { id: "links", label: "Navigation Links" },
    { id: "buttons", label: "Action Buttons" },
    { id: "mobile", label: "Mobile Menu" },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2 uppercase" style={{ color: colors.text.primary }}>
          Navbar
        </h2>
        <p className="text-sm" style={{ color: colors.neutral[500] }}>
          Configure the site header — logo, navigation links, call-to-action buttons, and mobile menu content.
        </p>
      </div>

      {success && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-md text-white" style={{ backgroundColor: colors.green[600] }}>
            {success}
          </div>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-md text-white" style={{ backgroundColor: colors.red[600] }}>
            {error}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b" style={{ borderColor: colors.neutral[200] }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors uppercase"
            style={{
              borderColor: activeTab === tab.id ? colors.blue[600] : "transparent",
              color: activeTab === tab.id ? colors.blue[600] : colors.neutral[500],
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── Logo & Branding ─── */}
      {activeTab === "logo" && (
        <div className="border rounded-lg p-6 space-y-6" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}>
          <div>
            <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>Logo & Branding</h3>
            <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
              Upload the site logo and set its alt text for accessibility. The logo link controls where clicking the logo redirects visitors.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>
                Logo Image
              </label>
              <p className="text-xs mb-2" style={{ color: colors.neutral[400] }}>
                Accepts JPG, PNG, GIF, or WebP. Recommended height ~40–48 px.
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleLogoFileChange}
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 file:cursor-pointer"
                style={{ borderColor: colors.neutral[300] }}
              />
              {(logoImagePreview || logoImage) && (
                <div className="mt-3 w-40 h-12 relative rounded border overflow-hidden bg-white" style={{ borderColor: colors.neutral[200] }}>
                  <Image
                    src={logoImagePreview || logoImage}
                    alt="Logo preview"
                    fill
                    className="object-contain"
                    unoptimized
                    sizes="160px"
                  />
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>
                  Alt Text (for SEO & accessibility)
                </label>
                <input
                  type="text"
                  value={logoAlt}
                  onChange={(e) => setLogoAlt(e.target.value)}
                  placeholder="e.g. Inflix - IT solutions"
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: colors.neutral[300] }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>
                  Logo Click Redirect
                </label>
                <p className="text-xs mb-1" style={{ color: colors.neutral[400] }}>
                  Where visitors go when they click the logo. Usually <code>/</code> (homepage).
                </p>
                <input
                  type="text"
                  value={logoHref}
                  onChange={(e) => setLogoHref(e.target.value)}
                  placeholder="/"
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: colors.neutral[300] }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t" style={{ borderColor: colors.neutral[200] }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm uppercase disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {saving ? "Saving..." : "Save Navbar"}
            </button>
          </div>
        </div>
      )}

      {/* ─── Navigation Links ─── */}
      {activeTab === "links" && (
        <div className="border rounded-lg p-6 space-y-5" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}>
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>Navigation Links</h3>
              <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
                These appear as the main menu items in the header. Use the arrows to reorder, toggle &ldquo;Dropdown&rdquo; to add sub-links, and &ldquo;New tab&rdquo; to open in a separate browser tab.
              </p>
            </div>
            <button
              type="button"
              onClick={addLink}
              className="px-4 py-2 rounded-lg text-white text-sm font-semibold uppercase shrink-0"
              style={{ backgroundColor: colors.blue[600] }}
            >
              + Add Link
            </button>
          </div>

          <div className="space-y-3">
            {links.map((link, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg space-y-3"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
              >
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>Order</span>
                    <input
                      type="number"
                      value={link.order ?? index}
                      onChange={(e) => handleLinkChange(index, "order", e.target.value)}
                      className="w-14 px-2 py-2 border rounded text-center text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>Label</span>
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => handleLinkChange(index, "label", e.target.value)}
                      placeholder="Link text"
                      className="w-32 px-3 py-2 border rounded text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <div className="flex flex-col flex-1 min-w-[140px]">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>URL / Path</span>
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => handleLinkChange(index, "href", e.target.value)}
                      placeholder="/about or https://..."
                      className="w-full px-3 py-2 border rounded text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <label className="flex items-center gap-1.5 text-sm pt-3.5 cursor-pointer select-none" style={{ color: colors.neutral[600] }}>
                    <input
                      type="checkbox"
                      checked={!!link.isDropdown}
                      onChange={(e) => handleLinkChange(index, "isDropdown", e.target.checked)}
                      className="accent-blue-600"
                    />
                    Dropdown
                  </label>
                  <label className="flex items-center gap-1.5 text-sm pt-3.5 cursor-pointer select-none" style={{ color: colors.neutral[600] }}>
                    <input
                      type="checkbox"
                      checked={!!link.openInNewTab}
                      onChange={(e) => handleLinkChange(index, "openInNewTab", e.target.checked)}
                      className="accent-blue-600"
                    />
                    New tab
                  </label>
                  <div className="flex gap-1 pt-3.5">
                    <button
                      type="button"
                      onClick={() => moveLink(index, "up")}
                      disabled={index === 0}
                      className="px-2 py-1.5 border rounded text-sm disabled:opacity-30"
                      style={{ borderColor: colors.neutral[300] }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(index, "down")}
                      disabled={index === links.length - 1}
                      className="px-2 py-1.5 border rounded text-sm disabled:opacity-30"
                      style={{ borderColor: colors.neutral[300] }}
                    >
                      ↓
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="px-3 py-2 rounded text-white text-sm cursor-pointer mt-3.5"
                    style={{ backgroundColor: colors.red[600] }}
                  >
                    Remove
                  </button>
                </div>

                {!!link.isDropdown && (
                  <div className="ml-2 pl-4 border-l-2 rounded-r p-3 space-y-3" style={{ borderColor: colors.blue[300], backgroundColor: "rgba(32, 61, 162, 0.04)" }}>
                    {link.href && String(link.href).includes("digital-services") && (
                      <div className="space-y-1">
                        <span className="text-sm font-semibold" style={{ color: colors.text.primary }}>
                          Auto-loaded Services (appear first in dropdown)
                        </span>
                        {servicesList.length === 0 ? (
                          <p className="text-xs" style={{ color: colors.neutral[400] }}>Loading services…</p>
                        ) : (
                          <ul className="text-xs list-disc list-inside space-y-0.5" style={{ color: colors.neutral[600] }}>
                            {servicesList.map((s, idx) => (
                              <li key={idx}>{s.title || s.label}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold" style={{ color: colors.text.primary }}>
                          {link.href && String(link.href).includes("digital-services")
                            ? "Custom Sub-Links (appear after services)"
                            : "Dropdown Items"}
                        </span>
                        <button
                          type="button"
                          onClick={() => addSubLink(index)}
                          className="text-sm font-semibold hover:underline"
                          style={{ color: colors.blue[600] }}
                        >
                          + Add sub-link
                        </button>
                      </div>
                      {(link.subLinks || []).length === 0 ? (
                        <p className="text-xs" style={{ color: colors.neutral[400] }}>
                          {link.href && String(link.href).includes("digital-services")
                            ? "Optional — any links added here appear after the auto-loaded services."
                            : "Add items to show when this link is hovered or clicked."}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {(link.subLinks || []).map((sub, subIndex) => (
                            <div key={subIndex} className="flex flex-wrap gap-2 items-center">
                              <input
                                type="text"
                                value={sub.label}
                                onChange={(e) => handleSubLinkChange(index, subIndex, "label", e.target.value)}
                                placeholder="Label"
                                className="w-32 px-2 py-1.5 border rounded text-sm"
                                style={{ borderColor: colors.neutral[300] }}
                              />
                              <input
                                type="text"
                                value={sub.href}
                                onChange={(e) => handleSubLinkChange(index, subIndex, "href", e.target.value)}
                                placeholder="/path or URL"
                                className="flex-1 min-w-[120px] px-2 py-1.5 border rounded text-sm"
                                style={{ borderColor: colors.neutral[300] }}
                              />
                              <button
                                type="button"
                                onClick={() => removeSubLink(index, subIndex)}
                                className="px-2 py-1.5 text-white rounded text-sm cursor-pointer"
                                style={{ backgroundColor: colors.red[600] }}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t" style={{ borderColor: colors.neutral[200] }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm uppercase disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {saving ? "Saving..." : "Save Navbar"}
            </button>
          </div>
        </div>
      )}

      {/* ─── Action Buttons ─── */}
      {activeTab === "buttons" && (
        <div className="border rounded-lg p-6 space-y-5" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}>
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>Action Buttons</h3>
              <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
                CTA buttons shown on the right side of the navbar (e.g. &ldquo;Login&rdquo;, &ldquo;Get Started&rdquo;). Choose a style variant for each.
              </p>
            </div>
            <button
              type="button"
              onClick={addButton}
              className="px-4 py-2 rounded-lg text-white text-sm font-semibold uppercase shrink-0 cursor-pointer"
              style={{ backgroundColor: colors.blue[600] }}
            >
              + Add Button
            </button>
          </div>

          {buttons.length === 0 && (
            <p className="text-sm py-4" style={{ color: colors.neutral[400] }}>
              No action buttons yet. Click &ldquo;+ Add Button&rdquo; to create one.
            </p>
          )}

          <div className="space-y-3">
            {buttons.map((btn, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
              >
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>Label</span>
                    <input
                      type="text"
                      value={btn.label}
                      onChange={(e) => handleButtonChange(index, "label", e.target.value)}
                      placeholder="Button text"
                      className="w-28 px-3 py-2 border rounded text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <div className="flex flex-col flex-1 min-w-[140px]">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>URL / Path</span>
                    <input
                      type="text"
                      value={btn.href}
                      onChange={(e) => handleButtonChange(index, "href", e.target.value)}
                      placeholder="/login or URL"
                      className="w-full px-3 py-2 border rounded text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-medium uppercase mb-0.5" style={{ color: colors.neutral[400] }}>Style</span>
                    <select
                      value={btn.variant || "primary"}
                      onChange={(e) => handleButtonChange(index, "variant", e.target.value)}
                      className="px-3 py-2 border rounded text-sm"
                      style={{ borderColor: colors.neutral[300] }}
                    >
                      {VARIANT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label className="flex items-center gap-1.5 text-sm pt-3.5 cursor-pointer select-none" style={{ color: colors.neutral[600] }}>
                    <input
                      type="checkbox"
                      checked={!!btn.openInNewTab}
                      onChange={(e) => handleButtonChange(index, "openInNewTab", e.target.checked)}
                      className="accent-blue-600"
                    />
                    New tab
                  </label>
                  <button
                    type="button"
                    onClick={() => removeButton(index)}
                    className="px-3 py-2 rounded text-white text-sm cursor-pointer mt-3.5"
                    style={{ backgroundColor: colors.red[600] }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t" style={{ borderColor: colors.neutral[200] }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm uppercase disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {saving ? "Saving..." : "Save Navbar"}
            </button>
          </div>
        </div>
      )}

      {/* ─── Mobile Menu ─── */}
      {activeTab === "mobile" && (
        <div className="border rounded-lg p-6 space-y-6" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}>
          <div>
            <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>Mobile Menu</h3>
            <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
              Content shown in the slide-out mobile drawer. The tagline appears at the top and the email is displayed as a contact link.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>
                Drawer Tagline
              </label>
              <p className="text-xs mb-1" style={{ color: colors.neutral[400] }}>
                A short slogan shown at the top of the mobile menu.
              </p>
              <input
                type="text"
                value={mobileDrawerTagline}
                onChange={(e) => setMobileDrawerTagline(e.target.value)}
                placeholder="Dominate the Digital Arena"
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ borderColor: colors.neutral[300] }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>
                Contact Email
              </label>
              <p className="text-xs mb-1" style={{ color: colors.neutral[400] }}>
                Displayed as a clickable mailto link in the mobile drawer.
              </p>
              <input
                type="text"
                value={mobileDrawerEmail}
                onChange={(e) => setMobileDrawerEmail(e.target.value)}
                placeholder="hello@inflix.co.uk"
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ borderColor: colors.neutral[300] }}
              />
            </div>
          </div>

          <div className="pt-4 border-t" style={{ borderColor: colors.neutral[200] }}>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm uppercase disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {saving ? "Saving..." : "Save Navbar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
