import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AlbumDetailClient from "./AlbumDetailClient";
import type { Metadata } from "next";

interface Photo {
  id: string;
  url: string;
  caption_tr: string | null;
  caption_en: string | null;
  sort_order: number;
}

interface Album {
  id: string;
  title_tr: string;
  title_en: string | null;
  slug: string;
  description_tr: string | null;
  description_en: string | null;
  cover_image_url: string | null;
}

// Dinamik metadata oluştur
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const { data: album } = await supabase
      .from("albums")
      .select(
        "title_tr, title_en, description_tr, description_en, cover_image_url",
      )
      .eq("slug", slug)
      .single();

    if (!album) {
      return {
        title: "Albüm Bulunamadı | Altınbaş GKÜ",
      };
    }

    return {
      title: `${album.title_tr} | Galeri | Altınbaş GKÜ`,
      description: album.description_tr || "",
      openGraph: {
        title: album.title_tr,
        description: album.description_tr || "",
        images: album.cover_image_url ? [album.cover_image_url] : undefined,
      },
    };
  } catch {
    return {
      title: "Albüm | Altınbaş GKÜ",
    };
  }
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  // Albümü çek
  const { data: album, error: albumError } = await supabase
    .from("albums")
    .select(
      "id, title_tr, title_en, slug, description_tr, description_en, cover_image_url",
    )
    .eq("slug", slug)
    .single();

  if (albumError || !album) {
    notFound();
  }

  // Fotoğrafları çek
  const { data: photos, error: photosError } = await supabase
    .from("photos")
    .select("id, url, caption_tr, caption_en, sort_order")
    .eq("album_id", album.id)
    .order("sort_order", { ascending: true });

  if (photosError) {
    console.error("Error fetching photos:", photosError);
  }

  return <AlbumDetailClient album={album} photos={photos || []} />;
}
