"use client";

import { colors } from "@/config/colorConfig";
import {
  FiHome,
  FiInfo,
  FiGrid,
  FiShoppingCart,
  FiBriefcase,
  FiLayers,
  FiMail,
  FiBook,
  FiSettings,
  FiTag,
  FiCode,
  FiMenu,
  FiChevronDown,
  FiChevronRight,
} from "react-icons/fi";
import { FaRegFileAlt } from "react-icons/fa";
import { useState, useEffect } from "react";

const SERVICES_CHILD_IDS = ["services-cards", "services-static"];

const AdminSidebar = ({ activeSection, onSectionChange, userRole }) => {
  const [expandedSectionId, setExpandedSectionId] = useState(null);

  // Auto-expand Services dropdown when navigating to one of its sub-sections (e.g. from URL)
  useEffect(() => {
    if (SERVICES_CHILD_IDS.includes(activeSection)) {
      setExpandedSectionId("services");
    }
  }, [activeSection]);

  const sections = [
    { id: "home", label: "Home", icon: FiHome },
    { id: "navbar", label: "Navbar", icon: FiMenu },
    { id: "about", label: "About", icon: FiInfo },
    {
      id: "services",
      label: "Services",
      icon: FiGrid,
      children: [
        { id: "services-cards", label: "Dynamic Services" },
        { id: "services-static", label: "Static Service Page" },
      ],
    },
    { id: "products", label: "Products", icon: FiShoppingCart },
    { id: "portfolio", label: "Portfolio", icon: FiBriefcase },
    { id: "projects", label: "Projects", icon: FiLayers },
    { id: "blog", label: "Blog", icon: FiBook },
    { id: "contact", label: "Contact", icon: FiMail },
    { id: "footer", label: "Footer", icon: FaRegFileAlt },
    { id: "seo", label: "Global Site SEO", icon: FiTag },
    { id: "scripts", label: "Scripts", icon: FiCode },
    { id: "setting", label: "Setting", icon: FiSettings },
  ];

  return (
    <div
      className="w-[18%] h-screen shadow-lg overflow-y-auto shrink-0"
      style={{ backgroundColor: colors.background.white }}
    >
      <div
        className="p-4 border-b"
        style={{ borderColor: colors.neutral[200] }}
      ></div>

      <nav className="p-3 space-y-1.5">
        {sections.map((section) => {
          const Icon = section.icon;
          const hasChildren = Array.isArray(section.children) && section.children.length > 0;
          const isChildActive =
            hasChildren &&
            section.children.some((child) => child.id === activeSection);
          const isActive = activeSection === section.id || isChildActive;
          const isExpanded = expandedSectionId === section.id;

          if (!hasChildren) {
            return (
              <button
                key={section.id}
                onClick={() => onSectionChange(section.id)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm cursor-pointer rounded-lg transition-all duration-300"
                style={{
                  backgroundColor: isActive ? colors.blue[600] : "transparent",
                  color: isActive ? colors.text.white : colors.text.primary,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = colors.blue[600];
                    e.currentTarget.style.color = colors.text.white;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = colors.text.primary;
                  }
                }}
              >
                <Icon className="text-base shrink-0" />
                <span className="font-semibold">{section.label}</span>
              </button>
            );
          }

          return (
            <div key={section.id}>
              <button
                onClick={() => {
                  const nextExpanded =
                    expandedSectionId === section.id ? null : section.id;
                  setExpandedSectionId(nextExpanded);
                  if (nextExpanded) {
                    onSectionChange("services-cards");
                  }
                }}
                className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-sm cursor-pointer rounded-lg transition-all duration-300"
                style={{
                  backgroundColor: isActive ? colors.blue[600] : "transparent",
                  color: isActive ? colors.text.white : colors.text.primary,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = colors.blue[600];
                    e.currentTarget.style.color = colors.text.white;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = colors.text.primary;
                  }
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="text-base shrink-0" />
                  <span className="font-semibold">{section.label}</span>
                </div>
                {isExpanded ? (
                  <FiChevronDown className="text-sm" />
                ) : (
                  <FiChevronRight className="text-sm" />
                )}
              </button>

              {isExpanded && (
                <div className="mt-1 space-y-0.5 pl-7">
                  {section.children.map((child) => {
                    const childIsActive = activeSection === child.id;
                    return (
                      <button
                        key={child.id}
                        onClick={() => onSectionChange(child.id)}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[13px] rounded-lg cursor-pointer transition-all duration-300"
                        style={{
                          backgroundColor: childIsActive
                            ? colors.blue[600]
                            : "transparent",
                          color: childIsActive
                            ? colors.text.white
                            : colors.text.primary,
                        }}
                        onMouseEnter={(e) => {
                          if (!childIsActive) {
                            e.currentTarget.style.backgroundColor =
                              colors.blue[600];
                            e.currentTarget.style.color = colors.text.white;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!childIsActive) {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                            e.currentTarget.style.color = colors.text.primary;
                          }
                        }}
                      >
                        <span className="font-medium">{child.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
};

export default AdminSidebar;
