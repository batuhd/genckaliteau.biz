import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-gray-200',
        className
      )}
    />
  );
}

/** Temel kart skeleton */
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
      <Skeleton className="h-44 w-full rounded-lg" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

/** Hero section skeleton */
export function HeroSkeleton() {
  return (
    <div className="relative bg-gradient-to-br from-[#1B2A4A] via-[#003366] to-[#1E4D8C] py-20 lg:py-28 overflow-hidden">
      <div className="container-altinbas relative z-10">
        <div className="max-w-3xl space-y-4">
          <Skeleton className="h-6 w-32 rounded-full bg-white/20" />
          <Skeleton className="h-12 w-3/4 bg-white/20" />
          <Skeleton className="h-6 w-full bg-white/20" />
          <Skeleton className="h-6 w-2/3 bg-white/20" />
        </div>
      </div>
    </div>
  );
}

/** Duyuru kart skeleton */
export function AnnouncementCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <Skeleton className="h-48 w-full" />
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="pt-2">
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    </div>
  );
}

/** Etkinlik kart skeleton - Tarih kutulu */
export function EventCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <Skeleton className="w-14 h-14 rounded-xl" />
        </div>
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
    </div>
  );
}

/** Galeri albüm kart skeleton */
export function GalleryCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <div className="flex items-center gap-2 pt-1">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    </div>
  );
}

/** Ekip üyesi kart skeleton */
export function TeamMemberSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
      <Skeleton className="w-24 h-24 rounded-full mx-auto mb-4" />
      <Skeleton className="h-5 w-32 mx-auto mb-2" />
      <Skeleton className="h-4 w-24 mx-auto mb-4" />
      <div className="flex justify-center gap-3">
        <Skeleton className="w-8 h-8 rounded-full" />
        <Skeleton className="w-8 h-8 rounded-full" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
    </div>
  );
}

/** Sponsor carousel skeleton */
export function SponsorsSkeleton() {
  return (
    <div className="py-12 lg:py-16 border-t border-gray-100">
      <div className="container-altinbas">
        <Skeleton className="h-5 w-48 mx-auto mb-8" />
        <div className="flex items-center justify-center gap-8 md:gap-12 lg:gap-16">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 md:h-20 w-32 md:w-40 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** İstatistikler skeleton */
export function StatsSkeleton() {
  return (
    <div className="py-16 lg:py-20 bg-[#F7F9FC]">
      <div className="container-altinbas">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center py-6">
              <Skeleton className="w-8 h-8 rounded-full mb-3" />
              <Skeleton className="h-12 w-24 mb-1" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Hero slider skeleton - Ana sayfa için */
export function HeroSliderSkeleton() {
  return (
    <div className="relative h-[70vh] min-h-[500px] max-h-[800px] bg-gray-200">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-6 w-96 mx-auto" />
          <Skeleton className="h-12 w-32 mx-auto rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Hakkımızda sayfası skeleton */
export function AboutPageSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <HeroSkeleton />
      
      <div className="container-altinbas py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="sticky top-24 space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          </div>
          
          {/* Content */}
          <div className="lg:col-span-9 space-y-8">
            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            
            <div className="pt-8">
              <Skeleton className="h-8 w-32 mb-6" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <TeamMemberSkeleton key={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Duyurular sayfası skeleton */
export function AnnouncementsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <HeroSkeleton />
      
      <div className="container-altinbas py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Featured */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <Skeleton className="h-64 md:h-80 w-full" />
              <div className="p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-10 w-32 rounded-lg mt-4" />
              </div>
            </div>
            
            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <AnnouncementCardSkeleton key={i} />
              ))}
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-xl p-6 sticky top-24">
              <Skeleton className="h-6 w-32 mb-4" />
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-3 w-3 rounded-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Etkinlikler sayfası skeleton */
export function EventsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <HeroSkeleton />
      
      <div className="container-altinbas py-12">
        {/* Featured Event */}
        <div className="mb-12">
          <Skeleton className="h-6 w-48 mb-6" />
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <Skeleton className="h-64 lg:h-full min-h-[300px]" />
              <div className="p-6 lg:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center gap-2 pt-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="h-12 w-40 rounded-lg mt-4" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Other Events */}
        <div>
          <Skeleton className="h-6 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Galeri sayfası skeleton */
export function GalleryPageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-10 space-y-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-6 w-64" />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <GalleryCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Ana sayfa skeleton */
export function HomePageSkeleton() {
  return (
    <>
      {/* Hero Slider */}
      <HeroSliderSkeleton />
      
      {/* About + Stats */}
      <div className="py-16 lg:py-20 bg-[#F7F9FC]">
        <div className="container-altinbas">
          <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
            <Skeleton className="h-10 w-48 mx-auto" />
            <Skeleton className="h-5 w-full mx-auto" />
            <Skeleton className="h-5 w-2/3 mx-auto" />
            <Skeleton className="h-12 w-32 mx-auto rounded-lg" />
          </div>
          
          {/* Stats */}
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center py-6">
                  <Skeleton className="w-8 h-8 rounded-full mb-3" />
                  <Skeleton className="h-12 w-24 mb-1" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Announcements */}
      <div className="py-16 lg:py-20">
        <div className="container-altinbas">
          <div className="flex items-center justify-between mb-10">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-24 hidden sm:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <AnnouncementCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
      
      {/* Events */}
      <div className="py-16 lg:py-20 bg-[#F7F9FC]">
        <div className="container-altinbas">
          <div className="flex items-center justify-between mb-10">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-24 hidden sm:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
      
      {/* Gallery */}
      <div className="py-16 lg:py-20">
        <div className="container-altinbas">
          <div className="flex items-center justify-between mb-10">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-24 hidden sm:block" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>
      </div>
      
      {/* Sponsors */}
      <SponsorsSkeleton />
    </>
  );
}

/** Genel sayfa skeleton - fallback */
export function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
