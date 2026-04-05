import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Camera } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { FadeIn } from '@/components/motion/FadeIn';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

interface Photo {
  id: string;
  url: string;
  caption_tr: string | null;
  caption_en: string | null;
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
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const { data: album } = await supabase
      .from('albums')
      .select('title_tr, title_en, description_tr, description_en, cover_image_url')
      .eq('slug', slug)
      .single();
    
    if (!album) {
      return {
        title: 'Albüm Bulunamadı | Altınbaş GKÜ',
      };
    }
    
    return {
      title: `${album.title_tr} | Galeri | Altınbaş GKÜ`,
      description: album.description_tr || '',
      openGraph: {
        title: album.title_tr,
        description: album.description_tr || '',
        images: album.cover_image_url ? [album.cover_image_url] : undefined,
      },
    };
  } catch {
    return {
      title: 'Albüm | Altınbaş GKÜ',
    };
  }
}

// Build-time static generation için tüm albüm slug'larını üret
export async function generateStaticParams() {
  try {
    const supabase = await createClient();
    const { data: albums } = await supabase
      .from('albums')
      .select('slug');
    
    return (albums || []).map((album) => ({
      slug: album.slug,
    }));
  } catch (error) {
    console.error('Error generating static params for albums:', error);
    return [];
  }
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Sayfa erişim kontrolü - galeri kapatıldıysa albüm sayfaları da erişilemez
  const accessCheck = await isPageAccessible('/galeri');
  if (!accessCheck.accessible) {
    notFound();
  }

  const { slug } = await params;
  const supabase = await createClient();
  
  // Albümü çek
  const { data: album, error: albumError } = await supabase
    .from('albums')
    .select('id, title_tr, title_en, description_tr, description_en, cover_image_url')
    .eq('slug', slug)
    .single();

  if (albumError || !album) {
    notFound();
  }

  // Fotoğrafları çek
  const { data: photos, error: photosError } = await supabase
    .from('photos')
    .select('id, url, caption_tr, caption_en, sort_order')
    .eq('album_id', album.id)
    .order('sort_order', { ascending: true });

  if (photosError) {
    console.error('Error fetching photos:', photosError);
  }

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
            <p className="text-text-muted text-lg">
              {album.description_tr}
            </p>
          )}
        </div>
      </FadeIn>

      {/* Photos Grid */}
      {photos && photos.length > 0 ? (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo: Photo) => (
              <div
                key={photo.id}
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
    </div>
  );
}
