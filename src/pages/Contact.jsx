// src/pages/Contact.jsx
import { useState, useRef } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import emailjs from "@emailjs/browser";
import Footer from "../components/Footer";
import { Toast } from "primereact/toast";
import {
  StyledColoredDiv,
  StyledPrimaryButton,
} from "../components/styled-components";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";

function Contact() {
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useRef(null);

  // ✅ Real-time Validation on Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    let newErrors = { ...errors };

    if (name === "fullname") {
      if (!value.trim()) {
        newErrors.fullname = "Full Name is required.";
      } else if (!/^[A-Za-z\s]+$/.test(value.trim())) {
        newErrors.fullname = "Full Name should contain only letters.";
      } else {
        delete newErrors.fullname;
      }
    }

    if (name === "email") {
      if (!value.trim()) {
        newErrors.email = "Email is required.";
      } else if (
        !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value.trim())
      ) {
        newErrors.email = "Enter a valid email address. Eg. name@gmail.com";
      } else {
        delete newErrors.email;
      }
    }

    if (name === "subject") {
      if (!value.trim()) {
        newErrors.subject = "Subject is required.";
      } else {
        delete newErrors.subject;
      }
    }

    setErrors(newErrors);
  };

  // ✅ Button Disable Logic
  const isFormValid =
    !errors.fullname &&
    !errors.email &&
    !errors.subject &&
    formData.fullname.trim() &&
    formData.email.trim() &&
    formData.subject.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid) {
      toast.current.show({
        severity: "warn",
        summary: "Validation",
        detail: "Please correct the highlighted fields.",
        life: 3000,
      });
      return;
    }

    setLoading(true);

    try {
      // 🔹 Save to Firestore
      await addDoc(collection(db, "enquiries"), {
        ...formData,
        timestamp: new Date(),
      });

      // 🔹 Send Email
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          fullname: formData.fullname,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Form submitted successfully!",
        life: 3000,
      });

      setFormData({
        fullname: "",
        email: "",
        subject: "",
        message: "",
      });

      setErrors({});
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Something went wrong. Please try again.",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toast ref={toast} position="top-right" />

      <div className="py-4 px-4">
        <div className="mb-6">
          <h1 className="text-6xl space-grotesk text-center card">
            Get in Touch
          </h1>
          <p className="mb-3 text-muted-foreground text-center">
            Have questions? We're here to help.
          </p>
        </div>

        <div style={{ maxWidth: "896px", margin: "auto" }}>
          <StyledColoredDiv className="grid grid-nogutter radius border-1">

            {/* Contact Info (UNCHANGED) */}
            <div className="p-4 col-12 md:col-6">
              <div className="mb-4">
                <h3 className="text-2xl line-height-1 space-grotesk tracking-tight">
                  Contact Information
                </h3>
                <p className="text-muted-foreground mt-2">
                  You can also reach us directly through the channels below.
                </p>
              </div>

              <div className="flex gap-3">
                <div>
                  <p className="font-semibold">Email</p>
                  <a
                    href="mailto:reach_visistata@outlook.com"
                    className="text-muted-foreground"
                  >
                    reach_visistata@outlook.com
                  </a>
                </div>
              </div>

              <div className="flex gap-3 mt-4 mb-4">
                <div>
                  <p className="font-semibold">Office Address</p>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=63+Muddinapalya+Main+Road+Muneshwara+Layout+Gidadakonenahalli+Bengaluru+Karnataka+560091"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground"
                  >
                    #63, Muddinapalya Main Road, Muneshwara Layout,
                    Gidadakonenahalli, Bengaluru, Karnataka 560091
                  </a>
                </div>
              </div>
            </div>

            {/* Form Section (UNCHANGED LAYOUT) */}
            <div className="p-4 col-12 border-left-1 md:border-left-none md:col-6">
              <div className="mb-4">
                <h3 className="text-2xl line-height-1 space-grotesk tracking-tight">
                  Send us a Message
                </h3>
                <p className="text-muted-foreground mt-2">
                  Fill out the form and our team will get back to you within 24 hours.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Full Name */}
                <div className="flex flex-column gap-2">
                  <label className="font-semibold">Full Name</label>
                  <InputText
                    className={`pt-2 pb-2 pl-3 ${errors.fullname ? "p-invalid" : ""}`}
                    name="fullname"
                    value={formData.fullname}
                    onChange={handleChange}
                  />
                  {errors.fullname && (
                    <small className="p-error">{errors.fullname}</small>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-column gap-2 mt-3">
                  <label className="font-semibold">Email</label>
                  <InputText
                    className={`pt-2 pb-2 pl-3 ${errors.email ? "p-invalid" : ""}`}
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && (
                    <small className="p-error">{errors.email}</small>
                  )}
                </div>

                {/* Subject */}
                <div className="flex flex-column gap-2 mt-3">
                  <label className="font-semibold">Subject</label>
                  <InputText
                    className={`pt-2 pb-2 pl-3 ${errors.subject ? "p-invalid" : ""}`}
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                  {errors.subject && (
                    <small className="p-error">{errors.subject}</small>
                  )}
                </div>

                {/* Message */}
                <div className="flex flex-column gap-2 mt-3">
                  <label className="font-semibold">Message</label>
                  <InputTextarea
                    className="pt-2 pb-2 pl-3"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                  />
                </div>

                <StyledPrimaryButton
                  type="submit"
                  className="w-full mt-3"
                  label={loading ? "Submitting..." : "Submit"}
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  disabled={!isFormValid || loading}
                />
              </form>
            </div>

          </StyledColoredDiv>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Contact;

