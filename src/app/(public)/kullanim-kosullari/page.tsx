"use client";

import { LegalPageTemplate } from "@/components/shared/LegalPageTemplate";
import { FileCheck } from "lucide-react";

export default function TermsOfUsePage() {
  return (
    <LegalPageTemplate
      pageSlug="kullanim-kosullari"
      icon={FileCheck}
      fallbackTitle={{
        tr: "Kullanım Koşulları",
        en: "Terms of Use",
      }}
    />
  );
}
