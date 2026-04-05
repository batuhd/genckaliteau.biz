import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Camera } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { FadeIn } from '@/components/motion/FadeIn';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Galeri',
  description: 'Altınbaş Genç Kalite Kulübü galerisi. Etkinliklerimizden, projelerimizden ve çalışmalarımızdan kareler.',
  keywords: ['galeri', 'fotoğraflar', 'etkinlik görselleri', 'Altınbaş', 'Genç Kalite Kulübü'],
  alternates: {
    canonical: '/galeri',
    languages: {
      'tr': '/galeri',
      'en': '/galeri?lang=en',
    },
  },
  openGraph: {
    title: 'Galeri | Altınbaş Genç Kalite Kulübü',
    description: 'Etkinliklerimizden ve çalışmalarımızdan kareler.',
    url: '/galeri',
    type: 'website',
  },
};

interface AlbumWithPhotoCount {
  id: string;
  title_tr: string;
  title_en: string | null;
  slug: string;
  description_tr: string | null;
  description_en: string | null;
  cover_image_url: string | null;
  photo_count: number;
}

export default async function GaleriPage() {
  // Sayfa erişim kontrolü
  const accessCheck = await isPageAccessible('/galeri');
  if (!accessCheck.accessible) {
    notFound();
  }

  const supabase = await createClient();
  
  // Albümleri çek
  const { data: albums, error } = await supabase
    .from('albums')
    .select('id, title_tr, title_en, slug, description_tr, description_en, cover_image_url, created_at')
    .order('created_at', { ascending: false });

  // Her albüm için fotoğraf sayısını al
  const albumsWithCount: AlbumWithPhotoCount[] = [];
  
  if (albums) {
    for (const album of albums) {
      const { count } = await supabase
        .from('photos')
        .select('*', { count: 'exact', head: true })
        .eq('album_id', album.id);
      
      albumsWithCount.push({
        ...album,
        photo_count: count || 0,
      });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <FadeIn>
        <div className="mb-10">
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-text-primary mb-3">
            Galeri
          </h1>
          <p className="text-text-muted text-lg">
            Etkinliklerimizden ve çalışmalarımızdan kareler
          </p>
        </div>
      </FadeIn>

      {error ? (
        <FadeIn delay={0.1}>
          <div className="text-center py-16">
            <p className="text-red-500">Galeri yüklenirken bir hata oluştu.</p>
          </div>
        </FadeIn>
      ) : albumsWithCount.length === 0 ? (
        <FadeIn delay={0.1}>
          <div className="min-h-[40vh] flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-primary-dark/5 flex items-center justify-center mb-4">
              <Camera className="w-10 h-10 text-primary/30" />
            </div>
            <p className="text-text-muted">
              Henüz albüm bulunmuyor.
            </p>
          </div>
        </FadeIn>
      ) : (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {albumsWithCount.map((album) => (
              <Link
                key={album.id}
                href={`/galeri/${album.slug}`}
                className="group block bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                {/* Cover Image */}
                <div className="aspect-[4/3] relative overflow-hidden bg-gray-100">
                  {album.cover_image_url ? (
                    <Image
                      src={album.cover_image_url}
                      alt={album.title_tr}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-12 h-12 text-gray-300" />
                    </div>
                  )}
                  
                  {/* Photo Count Badge */}
                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-sm px-3 py-1 rounded-full">
                    {album.photo_count} fotoğraf
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-heading font-semibold text-lg text-text-primary mb-1 group-hover:text-primary transition-colors">
                    {album.title_tr}
                  </h3>
                  {album.description_tr && (
                    <p className="text-text-muted text-sm line-clamp-2">
                      {album.description_tr}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </FadeIn>
      )}
    </div>
  );
}
