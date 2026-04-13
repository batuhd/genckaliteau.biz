import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Globe,
  Send,
  Instagram,
  Linkedin,
  Facebook,
  Youtube,
  ExternalLink,
} from "lucide-react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";
import { ContactForm } from "@/components/contact/ContactForm";
import type { PageContent, ContactInfo, SocialLink, FooterLink } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Altınbaş Genç Kalite Kulübü ile iletişime geçin. Sorularınız, önerileriniz ve iş birliği talepleriniz için bize ulaşabilirsiniz.",
  keywords: [
    "iletişim",
    "bize ulaşın",
    "soru",
    "öneri",
    "iş birliği",
    "Altınbaş",
    "Genç Kalite Kulübü",
  ],
  alternates: {
    canonical: "/iletisim",
    languages: {
      tr: "/iletisim",
      en: "/iletisim?lang=en",
    },
  },
  openGraph: {
    title: "İletişim | Altınbaş Genç Kalite Kulübü",
    description: "Sorularınız ve iş birliği talepleriniz için bize ulaşın.",
    url: "/iletisim",
    type: "website",
  },
};

// Statik içerik için uzun cache (1 saat)
export const revalidate = 3600;

const translations = {
  tr: {
    title: "İletişim",
    back: "Anasayfaya Dön",
    notFound: "Sayfa bulunamadı",
    contactInfo: "Bize Ulaşın",
    formTitle: "Mesaj Gönder",
    socialMedia: "Sosyal Medya",
    quickLinks: "Hızlı Linkler",
  },
  en: {
    title: "Contact",
    back: "Back to Home",
    notFound: "Page not found",
    contactInfo: "Get in Touch",
    formTitle: "Send Message",
    socialMedia: "Social Media",
    quickLinks: "Quick Links",
  },
};

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    width="20"
    height="20"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

// Get icon component based on contact type
function getContactIcon(type: ContactInfo["type"]) {
  switch (type) {
    case "email":
      return Mail;
    case "phone":
      return Phone;
    case "address":
      return MapPin;
    case "whatsapp":
      return MessageCircle;
    case "maps":
      return Globe;
    default:
      return Mail;
  }
}

// Get icon component based on social platform
function getSocialIcon(platform: SocialLink["platform"]) {
  switch (platform) {
    case "instagram":
      return Instagram;
    case "linkedin":
      return Linkedin;
    case "facebook":
      return Facebook;
    case "youtube":
      return Youtube;
    case "twitter":
      return Globe;
    case "tiktok":
      return TikTokIcon;
    default:
      return Globe;
  }
}

async function getContactPage() {
  try {
    const supabase = await createClient();

    // Fetch page content
    const { data: pageData } = await supabase
      .from("page_contents")
      .select("id, title_tr, title_en, content_tr, content_en")
      .eq("page_slug", "iletisim")
      .eq("is_published", true)
      .single();

    // Fetch contact info from new table
    const { data: contactData } = await supabase
      .from("contact_info")
      .select("id, type, value_tr, value_en, icon, is_primary")
      .eq("is_active", true)
      .order("order_index", { ascending: true });

    // Fetch social links that should show on contact page
    const { data: socialData } = await supabase
      .from("social_links")
      .select("id, platform, url, order_index")
      .eq("is_active", true)
      .eq("show_on_contact_page", true)
      .order("order_index", { ascending: true });

    // Fetch footer links (legal) that should show on contact page
    const { data: footerLinksData } = await supabase
      .from("footer_links")
      .select("id, section, title_tr, title_en, url, order_index")
      .eq("is_active", true)
      .eq("show_on_contact_page", true)
      .order("order_index", { ascending: true });

    return {
      page: pageData as PageContent,
      contacts: (contactData || []) as ContactInfo[],
      socialLinks: (socialData || []) as SocialLink[],
      footerLinks: (footerLinksData || []) as FooterLink[],
    };
  } catch (error) {
    console.error("Error fetching contact page:", error);
    return null;
  }
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  // TODO: Middleware ile sayfa erişim kontrolü eklenecek
  const searchParamsData = await searchParams;
  const lang = searchParamsData.lang === "en" ? "en" : "tr";
  const t = translations[lang];
  const langParam = lang === "en" ? "?lang=en" : "";

  const data = await getContactPage();

  if (!data) {
    notFound();
  }

  const { page, contacts, socialLinks, footerLinks } = data;
  const title =
    lang === "tr" ? page?.title_tr : page?.title_en || page?.title_tr;
  const content =
    lang === "tr" ? page?.content_tr : page?.content_en || page?.content_tr;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-r from-[#1B2A4A] to-[#2C3E5C] py-16 lg:py-20">
        <div className="container-altinbas relative z-10">
          <Link href={`/${langParam}`}>
            <Button
              variant="outline"
              className="mb-6 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.back}
            </Button>
          </Link>
          <h1 className="font-heading font-bold text-3xl lg:text-4xl text-white mb-4">
            {title || t.title}
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container-altinbas">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar - Contact Info */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-xl p-6 sticky top-24 space-y-6">
                {/* Contact Details */}
                <div>
                  <h3 className="font-semibold text-[#1B2A4A] mb-4">
                    {t.contactInfo}
                  </h3>
                  <div className="space-y-4">
                    {contacts.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        {lang === "tr"
                          ? "İletişim bilgileri yakında eklenecek."
                          : "Contact information will be added soon."}
                      </p>
                    ) : (
                      contacts.map((contact) => {
                        const Icon = getContactIcon(contact.type);
                        const value =
                          lang === "tr"
                            ? contact.value_tr
                            : contact.value_en || contact.value_tr;

                        return (
                          <div
                            key={contact.id}
                            className="flex items-start gap-3"
                          >
                            <div className="w-10 h-10 rounded-lg bg-[#E31837]/10 flex items-center justify-center flex-shrink-0">
                              <Icon className="w-5 h-5 text-[#E31837]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500 capitalize">
                                {contact.type}
                              </p>
                              {contact.type === "email" ? (
                                <a
                                  href={`mailto:${value}`}
                                  className="text-sm font-medium text-[#1B2A4A] hover:text-[#E31837] break-words"
                                >
                                  {value}
                                </a>
                              ) : contact.type === "phone" ||
                                contact.type === "whatsapp" ? (
                                <a
                                  href={`tel:${value.replace(/\s/g, "")}`}
                                  className="text-sm font-medium text-[#1B2A4A] hover:text-[#E31837]"
                                >
                                  {value}
                                </a>
                              ) : contact.type === "maps" ? (
                                <a
                                  href={value}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm font-medium text-[#1B2A4A] hover:text-[#E31837]"
                                >
                                  {lang === "tr"
                                    ? "Haritada Göster"
                                    : "Show on Map"}
                                </a>
                              ) : (
                                <p className="text-sm font-medium text-[#1B2A4A]">
                                  {value}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Social Media */}
                {socialLinks.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-[#1B2A4A] mb-4">
                      {t.socialMedia}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map((link) => {
                        const Icon = getSocialIcon(link.platform);
                        return (
                          <a
                            key={link.id}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-lg bg-[#1B2A4A] flex items-center justify-center hover:bg-[#E31837] transition-colors"
                            title={link.platform}
                          >
                            <Icon className="w-5 h-5 text-white" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Links */}
                {footerLinks.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="font-semibold text-[#1B2A4A] mb-4">
                      {t.quickLinks}
                    </h3>
                    <div className="space-y-2">
                      {footerLinks.map((link) => {
                        const title =
                          lang === "tr"
                            ? link.title_tr
                            : link.title_en || link.title_tr;
                        const isExternal = link.url.startsWith("http");

                        return (
                          <Link
                            key={link.id}
                            href={link.url}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            className="flex items-center gap-2 text-sm text-[#1B2A4A] hover:text-[#E31837] transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {title}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {content && (
                <div className="mb-8">
                  <MarkdownRenderer content={content} />
                </div>
              )}

              {/* Contact Form */}
              <div className="bg-gray-50 rounded-xl p-8">
                <h2 className="font-heading font-bold text-xl text-[#1B2A4A] mb-6 flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  {t.formTitle}
                </h2>

                <ContactForm lang={lang} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
