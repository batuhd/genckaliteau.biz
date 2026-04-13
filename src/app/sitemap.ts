import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

// Sitemap dinamik oluşturuluyor (Supabase bağlantısı nedeniyle)
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://gkau.com";

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/duyurular`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/etkinlikler`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/galeri`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/hakkimizda`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/iletisim`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/sss`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    {
      url: `${baseUrl}/gizlilik-politikasi`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/kullanim-kosullari`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
  ];

  try {
    const supabase = await createClient();

    // Fetch dynamic content
    const [{ data: announcements }, { data: events }, { data: albums }] =
      await Promise.all([
        supabase
          .from("announcements")
          .select("slug, updated_at")
          .eq("is_published", true)
          .order("published_at", { ascending: false }),
        supabase
          .from("events")
          .select("slug, updated_at")
          .eq("is_published", true)
          .order("event_date", { ascending: true }),
        supabase.from("albums").select("slug, created_at"),
      ]);

    // Generate dynamic URLs
    const announcementUrls = (announcements || []).map((item) => ({
      url: `${baseUrl}/duyurular/${item.slug}`,
      lastModified: new Date(item.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    const eventUrls = (events || []).map((item) => ({
      url: `${baseUrl}/etkinlikler/${item.slug}`,
      lastModified: new Date(item.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const galleryUrls = (albums || []).map((item) => ({
      url: `${baseUrl}/galeri/${item.slug}`,
      lastModified: new Date(item.created_at || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));

    return [...staticPages, ...announcementUrls, ...eventUrls, ...galleryUrls];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return staticPages;
  }
}
