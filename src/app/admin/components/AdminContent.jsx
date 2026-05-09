"use client";

import AboutSection from "../sections/AboutSection/AboutSection";
import NavbarSection from "../sections/NavbarSection/NavbarSection";
import ServicesSection from "../sections/ServicesSection/ServicesSection";
import ProductsSection from "../sections/ProductsSection/ProductsSection";
import PortfolioSection from "../sections/PortfolioSection/PortfolioSection";
import ProjectsSection from "../sections/ProjectsSection/ProjectsSection";
import ContactSection from "../sections/ContactSection/ContactSection";
import BlogSectionList from "../sections/BlogSection/BlogSectionList";
import HomeSection from "../sections/HomeSection/HomeSection";
import FooterSection from "../sections/FooterSection/FooterSection";
import SeoMetaSection from "../sections/SeoSection/SeoMetaSection";
import ScriptsSection from "../sections/ScriptsSection/ScriptsSection";
import Setting from "../sections/SettingsSection/Setting";

const AdminContent = ({ activeSection, userRole }) => {
  const renderContent = () => {
    switch (activeSection) {
      case "home":
        return <HomeSection />;
      case "navbar":
        return <NavbarSection />;
      case "about":
        return <AboutSection />;
      case "services":
        return <ServicesSection initialTab="services" />;
      case "services-cards":
        return <ServicesSection initialTab="services" />;
      case "services-header":
        return <ServicesSection initialTab="digital" initialDsSection="header" />;
      case "services-static":
        return <ServicesSection initialTab="digital" />;
      case "products":
        return <ProductsSection />;
      case "portfolio":
        return <PortfolioSection />;
      case "projects":
        return <ProjectsSection />;
      case "contact":
        return <ContactSection />;
      case "blog":
        return <BlogSectionList />;
      case "footer":
        return <FooterSection />;
      case "seo":
        return <SeoMetaSection />;
      case "scripts":
        return <ScriptsSection />;
      case "setting":
        return <Setting userRole={userRole} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-[85%] flex-1 h-screen overflow-y-auto p-4">
      {renderContent()}
    </div>
  );
};

export default AdminContent;
