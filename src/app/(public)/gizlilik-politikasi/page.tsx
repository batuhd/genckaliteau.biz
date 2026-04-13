"use client";

import { LegalPageTemplate } from "@/components/shared/LegalPageTemplate";
import { Shield } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageTemplate
      pageSlug="gizlilik-politikasi"
      icon={Shield}
      fallbackTitle={{
        tr: "Gizlilik Politikası",
        en: "Privacy Policy",
      }}
    />
  );
}
