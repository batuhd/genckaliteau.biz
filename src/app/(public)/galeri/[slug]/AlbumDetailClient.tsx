"use client";

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Camera } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";
import { Button } from "@/components/ui/Button";
import { Lightbox } from "@/components/gallery/Lightbox";
import { useState, useCallback } from "react";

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

interface AlbumDetailClientProps {
  album: Album;
  photos: Photo[];
}

export default function AlbumDetailClient({
  album,
  photos,
}: AlbumDetailClientProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const openLightbox = useCallback((index: number) => {
    setCurrentPhotoIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const goToNext = useCallback(() => {
    setCurrentPhotoIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const goToPrev = useCallback(() => {
    setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  // Sort photos by sort_order
  const sortedPhotos = [...photos].sort(
    (a, b) => (a.sort_order || 0) - (b.sort_order || 0),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <FadeIn>
        {/* Header */}
        <div className="mb-8">
          <Link href="/galeri">
            <Button variant="outline" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Galeriye Dön
            </Button>
          </Link>

          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-text-primary mb-3">
            {album.title_tr}
          </h1>
          {album.description_tr && (
            <p className="text-text-muted text-lg">{album.description_tr}</p>
          )}
        </div>
      </FadeIn>

      {/* Photos Grid */}
      {sortedPhotos.length > 0 ? (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sortedPhotos.map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => openLightbox(index)}
                className="group relative aspect-square overflow-hidden rounded-xl bg-gray-100 cursor-pointer"
              >
                <Image
                  src={photo.url}
                  alt={photo.caption_tr || album.title_tr}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
                {photo.caption_tr && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-white text-sm">{photo.caption_tr}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </FadeIn>
      ) : (
        <FadeIn delay={0.1}>
          <div className="min-h-[40vh] flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-primary-dark/5 flex items-center justify-center mb-4">
              <Camera className="w-10 h-10 text-primary/30" />
            </div>
            <p className="text-text-muted">
              Bu albümde henüz fotoğraf bulunmuyor.
            </p>
          </div>
        </FadeIn>
      )}

      {/* Lightbox */}
      <Lightbox
        isOpen={lightboxOpen}
        photos={sortedPhotos}
        currentIndex={currentPhotoIndex}
        onClose={closeLightbox}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    </div>
  );
}
