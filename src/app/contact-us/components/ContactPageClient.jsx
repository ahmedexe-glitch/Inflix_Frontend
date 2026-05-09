"use client";

import React, { useState, useEffect } from "react";
import Button from "@/ui/Button";
import { IoIosArrowRoundForward } from "react-icons/io";
import {
  HiLocationMarker,
  HiOutlinePhone,
  HiOutlineMail,
} from "react-icons/hi";
import { getContact, submitContactForm } from "../services/contactService";

/** Initial contact data from server (SSR). When provided, no client fetch. */
function ContactPageClient({
  initialContactData = null,
  initialError = null,
}) {
  const [sectionTitle, setSectionTitle] = useState(
    initialContactData?.sectionTitle ?? ""
  );
  const [sectionDescription, setSectionDescription] = useState(
    initialContactData?.sectionDescription ?? ""
  );
  const [offices, setOffices] = useState(
    initialContactData?.offices ?? []
  );
  const [loading, setLoading] = useState(initialContactData === null && !initialError);
  const [error, setError] = useState(initialError ?? null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState(null);

  // Only fetch on client when server did not provide data (e.g. soft nav)
  useEffect(() => {
    if (initialContactData !== null || initialError !== null) {
      setLoading(false);
      return;
    }
    const fetchContactData = async () => {
      try {
        setLoading(true);
        const data = await getContact();
        if (data && data.length > 0) {
          const contact = data[0];
          setSectionTitle(contact.sectionTitle || "");
          setSectionDescription(contact.sectionDescription || "");
          setOffices(contact.offices || []);
        }
        setError(null);
      } catch (err) {
        console.error("Failed to load contact data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchContactData();
  }, [initialContactData, initialError]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formError) setFormError(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setFormError("Please enter your name");
      return;
    }
    if (!formData.email.trim()) {
      setFormError("Please enter your email");
      return;
    }
    if (!formData.subject.trim()) {
      setFormError("Please enter a subject");
      return;
    }
    if (!formData.message.trim()) {
      setFormError("Please enter a message");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormError("Please enter a valid email address");
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);

      await submitContactForm(formData);

      setFormSuccess(true);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });

      setTimeout(() => setFormSuccess(false), 5000);
    } catch (err) {
      console.error("Error submitting form:", err);
      setFormError(
        err.message || "Failed to submit the form. Please try again.",
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-24 space-y-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div
          className="rounded-2xl sm:p-6 bg-inflix-white"
        >
          <h1 className="text-3xl font-bold mb-6 text-inflix-primary">
            Contact Us
          </h1>

          {formSuccess && (
            <div className="mb-6 p-4 rounded-lg text-green-700 bg-green-100">
              ✓ Thank you! Your message has been sent successfully. We'll get
              back to you soon.
            </div>
          )}

          {formError && (
            <div className="mb-6 p-4 rounded-lg text-red-700 bg-red-100">
              ✗ {formError}
            </div>
          )}

          <form className="flex flex-col space-y-5" onSubmit={handleFormSubmit}>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={formSubmitting}
                className="w-full border border-inflix rounded-lg px-4 py-3 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={formSubmitting}
                className="w-full border border-inflix rounded-lg px-4 py-3 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                placeholder="Subject"
                value={formData.subject}
                onChange={handleInputChange}
                disabled={formSubmitting}
                className="w-full border border-inflix rounded-lg px-4 py-3 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Message
              </label>
              <textarea
                rows="5"
                name="message"
                placeholder="Your Message"
                value={formData.message}
                onChange={handleInputChange}
                disabled={formSubmitting}
                className="w-full border border-inflix rounded-lg px-4 py-3 focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <Button
              variant="primary"
              size="md"
              icon={IoIosArrowRoundForward}
              onClick={handleFormSubmit}
              disabled={formSubmitting}
            >
              {formSubmitting ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold leading-snug text-inflix-brand">
            {sectionTitle && sectionDescription ? sectionTitle : "Empowering Your Business with IT Services & Consultation"}
          </h2>
          <p className="text-lg leading-relaxed text-inflix-muted">
            {sectionDescription}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-inflix-muted">
          Loading contact information...
        </div>
      ) : error ? (
        <div className="text-center py-12 p-4 rounded-lg bg-red-100 text-red-600">
          Failed to load contact data
        </div>
      ) : offices.length > 0 ? (
        <div
          className="rounded-2xl sm:p-6 bg-inflix-white"
        >
          <h2 className="text-3xl font-bold mb-8 text-center text-inflix-primary">
            Our Worldwide Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {offices.map((office, idx) => (
              <div
                key={idx}
                className="border border-inflix rounded-xl p-6 hover:shadow-lg transition"
              >
                <h3 className="text-xl font-semibold mb-4 text-inflix-primary">
                  {office.title || `Office ${idx + 1}`}
                </h3>

                {office.address && (
                  <p className="flex gap-2 mb-2 text-inflix-muted leading-[1.4]">
                    <HiLocationMarker size={22} className="shrink-0 text-inflix-brand" aria-hidden />
                    {office.address}
                  </p>
                )}

                {office.phone && (
                  <p className="flex gap-2 mb-2">
                    <HiOutlinePhone size={22} className="shrink-0 text-inflix-brand" aria-hidden />
                    <a href={`tel:${office.phone}`} className="hover:underline text-inflix-muted">{office.phone}</a>
                  </p>
                )}

                {office.email && (
                  <p className="flex gap-2">
                    <HiOutlineMail size={22} className="shrink-0 text-inflix-brand" aria-hidden />
                    <a href={`mailto:${office.email}`} className="hover:underline text-inflix-muted">{office.email}</a>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ContactPageClient;
