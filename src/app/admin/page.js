"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { colors } from "@/config/colorConfig";
import AdminSidebar from "./components/AdminSidebar";
import AdminContent from "./components/AdminContent";
import LoadingSpinner from "@/ui/LoadingSpinner";
import { FiLogOut } from "react-icons/fi";
import { verifyAdminToken } from "@/app/login/services/loginApi";

const VALID_ADMIN_SECTIONS = new Set([
  "home",
  "navbar",
  "about",
  "services",
  "services-cards",
  "services-header",
  "services-static",
  "products",
  "portfolio",
  "projects",
  "blog",
  "contact",
  "footer",
  "seo",
  "scripts",
  "setting",
]);

export default function AdminPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("home");

  const clearAuth = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("adminId");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminRole");
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("adminToken");
      const loggedIn = localStorage.getItem("isLoggedIn");
      const email = localStorage.getItem("userEmail");

      if (!token || loggedIn !== "true") {
        clearAuth();
        router.push("/login");
        setIsLoading(false);
        return;
      }

      const result = await verifyAdminToken();
      if (result.success && result.data) {
        setIsAuthenticated(true);
        setUserEmail(result.data.email || email || "");
        const role = result.data.role || localStorage.getItem("adminRole") || "admin";
        setUserRole(role);
        if (role) localStorage.setItem("adminRole", role);
      } else {
        clearAuth();
        router.push("/login");
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [router]);

  useEffect(() => {
    const sectionFromQuery = searchParams.get("section");
    let normalizedSection = sectionFromQuery;

    if (normalizedSection === "services") {
      normalizedSection = "services-cards";
    }

    if (normalizedSection && VALID_ADMIN_SECTIONS.has(normalizedSection)) {
      setActiveSection(normalizedSection);
      if (normalizedSection !== sectionFromQuery) {
        router.replace(`/admin?section=${normalizedSection}`, { scroll: false });
      }
    } else {
      setActiveSection("home");
      if (!normalizedSection || !VALID_ADMIN_SECTIONS.has(normalizedSection)) {
        router.replace("/admin?section=home", { scroll: false });
      }
    }
  }, [searchParams, router]);

  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);
    router.push(`/admin?section=${sectionId}`, { scroll: false });
  };

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  if (isLoading) {
    return <LoadingSpinner text="Verifying credentials..." />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: colors.background.light }}
    >
      <div
        className="h-16 px-8 flex items-center justify-between shadow-md"
        style={{ backgroundColor: colors.background.white }}
      >
        <div className="flex items-center">
          {/* <img
            src="/logo.png"
            alt="Admin Panel Logo"
            className="h-32 w-auto object-contain"
          /> */}
          <h1
            className="sm:text-2xl font-bold"
            style={{ color: colors.text.primary }}
          >
          Admin Panel  
          </h1>
       
        </div>
        <div className="flex items-center gap-6">
          <span style={{ color: colors.text.primary }}>
            Logged in as: <strong>{userEmail}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center cursor-pointer gap-2 px-4 py-2 rounded-md transition-colors"
            style={{
              color: colors.text.white,
              backgroundColor: colors.blue[600],
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = colors.blue[500];
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.blue[600];
            }}
          >
            <FiLogOut />
            Logout
          </button>
        </div>
      </div>

      <div className="flex flex-1">
        <AdminSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          userRole={userRole}
        />
        <AdminContent activeSection={activeSection} userRole={userRole} />
      </div>
    </div>
  );
}
