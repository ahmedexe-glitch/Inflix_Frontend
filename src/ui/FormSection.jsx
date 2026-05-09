"use client";

import React, { useState, useEffect } from "react";
import { FaMapMarkerAlt, FaEnvelope, FaPhone } from "react-icons/fa";
import Button from "./Button";
import {
  interestOptions,
  contactInfo,
  formBenefits as defaultFormBenefits,
} from "@/config/formOptions";
import { submitInterestForm } from "@/app/contact-us/services/contactService";
import { getFormSectionConfig } from "./services/formSectionService";

const defaultContent = {
  heading: "DOMINATE THE DIGITAL",
  headingLine2: "ARENA WITH INFLIX",
  description:
    "At INFLIX IT Solutions Company, we empower businesses with innovative strategies, ensuring growth, reliability, and excellence in every aspect of technology-driven endeavors. Your one-stop shop for cutting-edge IT solutions.",
  tagline: "Our IT experts will reach out to you within 24 hours!",
  formBenefits: defaultFormBenefits,
  contactAddress: contactInfo.address,
  contactEmail: contactInfo.email,
  contactPhone: contactInfo.phone,
  formHeading: "I'm interested in:",
};

export default function FormSection() {
  const [content, setContent] = useState(defaultContent);

  const [formData, setFormData] = useState({
    interest: "",
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getFormSectionConfig()
      .then((data) => {
        if (data) {
          setContent({
            heading: data.heading?.trim() || defaultContent.heading,
            headingLine2: data.headingLine2?.trim() || "",
            description: data.description?.trim() || defaultContent.description,
            tagline: data.tagline?.trim() || defaultContent.tagline,
            formBenefits:
              Array.isArray(data.formBenefits) && data.formBenefits.length > 0
                ? data.formBenefits
                : defaultContent.formBenefits,
            contactAddress: data.contactAddress?.trim() || defaultContent.contactAddress,
            contactEmail: data.contactEmail?.trim() || defaultContent.contactEmail,
            contactPhone: data.contactPhone?.trim() || defaultContent.contactPhone,
            formHeading: data.formHeading?.trim() || defaultContent.formHeading,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (!formData.interest || !formData.name || !formData.email) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError("Please enter a valid email address");
        setLoading(false);
        return;
      }

      await submitInterestForm(formData);

      setSuccess(
        "Thank you! Your interest form has been submitted successfully. We'll contact you within 24 hours.",
      );

      setFormData({
        interest: "",
        name: "",
        email: "",
        message: "",
      });

      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      console.error("Form submission error:", err);
      setError(err.message || "Failed to submit form. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const line1 = content.heading || defaultContent.heading;
  const line2 = content.headingLine2 || "";
  const benefits = content.formBenefits?.length ? content.formBenefits : defaultContent.formBenefits;

  return (
    <section
      className="w-full py-12 md:py-14 px-4 md:px-8 bg-[linear-gradient(135deg,#203DA2,#1A2F7F)]"
      aria-labelledby="form-section-heading"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center justify-between">
          {/* LEFT CONTENT – semantic h1, h2, p for accessibility and SEO */}
          <div className="space-y-5 md:space-y-6">
            <h1
              id="form-section-heading"
              className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight"
            >
              <span className="text-white">{line1}</span>
              {line2 ? (
                <>
                  <br />
                  <span className="text-white">{line2}</span>
                </>
              ) : null}
            </h1>

            <p className="text-base md:text-lg text-zinc-300 leading-relaxed max-w-xl">
              {content.description || defaultContent.description}
            </p>

            <p className="text-sm md:text-base text-zinc-300 font-medium">
              {content.tagline || defaultContent.tagline}
            </p>

            <ul className="space-y-2 md:space-y-3 max-w-xl" aria-label="Benefits">
              {benefits.map((benefit, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-zinc-300 text-sm md:text-base"
                >
                  <span className="text-inflix-brand" aria-hidden="true">•</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <address className="space-y-2 pt-4 not-italic">
              <div className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 text-white shrink-0" aria-hidden="true" />
                <span className="text-sm md:text-base text-zinc-300">
                  {content.contactAddress}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <FaEnvelope className="mt-1 text-white shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${content.contactEmail}`}
                  className="text-sm md:text-base text-zinc-300 transition hover:underline"
                >
                  {content.contactEmail}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <FaPhone className="mt-1 text-white shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${content.contactPhone.replace(/\s/g, "")}`}
                  className="text-sm md:text-base text-zinc-300 transition hover:underline"
                >
                  {content.contactPhone}
                </a>
              </div>
            </address>
          </div>

          {/* RIGHT FORM */}
          <div className="w-2/2 ml-auto lg:pl-2">
            <div className="bg-white rounded-3xl p-5 md:p-6 lg:p-7 shadow-lg">
              <h2 className="text-xl md:text-2xl font-bold mb-4">
                <span className="text-inflix-brand">
                  {content.formHeading || defaultContent.formHeading}
                </span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                {error && (
                  <div className="p-3 rounded-md text-sm font-medium bg-red-100 text-red-600" role="alert">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-3 rounded-md text-sm font-medium bg-green-100 text-green-600" role="status">
                    {success}
                  </div>
                )}

                <label htmlFor="interest-select" className="sr-only">
                  Select your area of interest
                </label>
                <select
                  id="interest-select"
                  name="interest"
                  value={formData.interest}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm md:text-base text-[#27272A] focus:border-inflix-brand focus:outline-none"
                  aria-label="Select your area of interest"
                >
                  {interestOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      disabled={option.value === ""}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>

                <label htmlFor="form-name" className="sr-only">Your Name</label>
                <input
                  id="form-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Your Name"
                  className="w-full px-0 py-2.5 border-b border-gray-300 text-sm md:text-base bg-transparent focus:border-inflix-brand focus:outline-none"
                  aria-label="Your Name"
                />

                <label htmlFor="form-email" className="sr-only">Your Email</label>
                <input
                  id="form-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Your Email"
                  className="w-full px-0 py-2.5 border-b border-gray-300 text-sm md:text-base bg-transparent focus:border-inflix-brand focus:outline-none"
                  aria-label="Your Email"
                />

                <label htmlFor="form-message" className="sr-only">Your Message (Optional)</label>
                <textarea
                  id="form-message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Your Message (Optional)"
                  rows={3}
                  className="w-full px-0 py-2.5 border-b border-gray-300 text-sm md:text-base bg-transparent resize-none focus:border-inflix-brand focus:outline-none"
                  aria-label="Your Message (Optional)"
                />

                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  className={`w-full mt-4 justify-center ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Send message"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
