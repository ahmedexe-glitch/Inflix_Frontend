"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoIosArrowRoundForward, IoIosArrowDown } from "react-icons/io";
import { getServiceIcon } from "@/config/serviceIcons";
import Button from "@/ui/Button";

export default function OurServicesClient({ services, sectionHeader }) {
  const [hoveredServiceId, setHoveredServiceId] = useState(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="max-h-full bg-linear-to-b from-white to-slate-50 py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section – wider container for title area */}
        <motion.div
          className="mb-12 md:mb-16 lg:mb-20 text-center md:text-left w-full max-w-[1440px] mx-auto"
        >
          <motion.p className="text-xs md:text-base font-semibold text-blue-600 uppercase tracking-widest mb-3 md:mb-4">
            {sectionHeader.sectionSubtitle}
          </motion.p>

          <motion.h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
            {sectionHeader.sectionTitle}
          </motion.h2>

          <motion.p className="text-base sm:text-lg text-gray-600 max-w-4xl leading-relaxed">
            {sectionHeader.sectionDescription}
          </motion.p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="grid gap-6 sm:gap-7 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"
        >
          {services.length === 0 ? (
            <p className="text-neutral-600 col-span-full text-center">
              No services available.
            </p>
          ) : (
            services.map((service, index) => (
              <Link
                key={service._id || index}
                href={`/digital-services/${service.slug}`}
                className="h-full"
              >
                <motion.div
                  className="group relative h-full flex flex-col bg-white rounded-xl p-4 sm:p-5 md:p-6 shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-blue-300 cursor-pointer"
                  onMouseEnter={() => setHoveredServiceId(service._id)}
                  onMouseLeave={() => setHoveredServiceId(null)}
                  whileHover={{ y: -6, transition: { duration: 0.3 } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-linear-to-br from-blue-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    animate={{
                      opacity: hoveredServiceId === service._id ? 1 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                  />

                  <div className="relative z-10 flex flex-col h-full">
                    <motion.div
                      className="mb-3 md:mb-4 inline-flex"
                      animate={
                        hoveredServiceId === service._id
                          ? { scale: 1.1, rotate: 5 }
                          : { scale: 1, rotate: 0 }
                      }
                      transition={{ duration: 0.3 }}
                    >
                      <div
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shadow-lg transition-colors duration-300 ${hoveredServiceId === service._id ? "bg-inflix-white text-inflix-brand" : "bg-inflix-brand text-inflix-white"}`}
                      >
                        {mounted ? (() => {
                          const IconComponent = getServiceIcon(service.icon);
                          return <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden />;
                        })() : (
                          <span className="w-5 h-5 sm:w-6 sm:h-6 block" aria-hidden />
                        )}
                      </div>
                    </motion.div>

                    <motion.h3
                      className={`text-base sm:text-lg capitalize font-bold mb-1.5 md:mb-2 transition-colors duration-300 line-clamp-2 ${hoveredServiceId === service._id ? "text-inflix-white" : "text-inflix-primary"}`}
                    >
                      {service.title}
                    </motion.h3>

                    <motion.p
                      className={`text-xs sm:text-sm leading-relaxed capitalize transition-colors duration-300 grow mb-3 md:mb-4 line-clamp-3 ${hoveredServiceId === service._id ? "text-blue-50" : "text-inflix-muted"}`}
                    >
                      {service.tagline}
                    </motion.p>

                    <motion.div
                      className="h-1 bg-linear-to-r from-zinc-200 to-blue-600 rounded-full"
                      animate={{
                        width:
                          hoveredServiceId === service._id ? "100%" : "0%",
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>

                  <motion.div
                    className="absolute inset-0 rounded-xl transition-opacity duration-300 inflix-card-overlay"
                    animate={{
                      opacity: hoveredServiceId === service._id ? 1 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>
              </Link>
            ))
          )}
        </motion.div>

        {/* CTA buttons (admin-configurable) */}
        <div className="mt-12 flex justify-center gap-4">
          <Button
            variant="primary"
            size="md"
            icon={IoIosArrowRoundForward}
            onClick={() => {
              const url = (sectionHeader.sectionButton1Url || "").trim();
              if (url) {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                  window.location.href = url;
                } else {
                  router.push(url.startsWith("/") ? url : `/${url}`);
                }
              } else {
                router.push("/contact-us");
              }
            }}
          >
            {sectionHeader.sectionButton1Text || "Contact Us"}
          </Button>
          <Button
            variant="outline"
            size="md"
            icon={IoIosArrowDown}
            onClick={() => {
              const url = (sectionHeader.sectionButton2Url || "").trim();
              if (url) {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                  window.location.href = url;
                } else {
                  router.push(url.startsWith("/") ? url : `/${url}`);
                }
              } else {
                window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
              }
            }}
          >
            {sectionHeader.sectionButton2Text || "Explore More"}
          </Button>
        </div>
      </div>
    </section>
  );
}

