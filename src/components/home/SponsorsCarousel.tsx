"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
}

interface SponsorsCarouselProps {
  sponsors: Sponsor[];
  title?: string;
}

export function SponsorsCarousel({ sponsors, title }: SponsorsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const updateVisibleCount = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(2);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(3);
      } else {
        setVisibleCount(4);
      }
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const maxIndex = Math.max(0, sponsors.length - visibleCount);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  // Otomatik geçiş
  useEffect(() => {
    if (isPaused || sponsors.length <= visibleCount) return;

    const timer = setInterval(nextSlide, 3000);
    return () => clearInterval(timer);
  }, [isPaused, sponsors.length, visibleCount, nextSlide]);

  if (sponsors.length === 0) {
    return null;
  }

  const handleSponsorClick = (websiteUrl: string | null) => {
    if (websiteUrl) {
      window.open(websiteUrl, "_blank", "noopener,noreferrer");
    }
  };

  // Her bir sponsor kartının genişliği (gap dahil hesaplanmış)
  const getSlideWidth = () => {
    if (typeof window === "undefined") return 25; // Default: 4 sponsor = 25%
    if (window.innerWidth < 640) return 50; // 2 sponsor = 50%
    if (window.innerWidth < 1024) return 33.333; // 3 sponsor = 33.33%
    return 25; // 4 sponsor = 25%
  };

  const [slideWidth, setSlideWidth] = useState(getSlideWidth());

  useEffect(() => {
    const updateSlideWidth = () => {
      if (window.innerWidth < 640) {
        setSlideWidth(50);
      } else if (window.innerWidth < 1024) {
        setSlideWidth(33.333);
      } else {
        setSlideWidth(25);
      }
    };

    updateSlideWidth();
    window.addEventListener("resize", updateSlideWidth);
    return () => window.removeEventListener("resize", updateSlideWidth);
  }, []);

  return (
    <section className="py-12 lg:py-16 border-t border-gray-100">
      <div className="container-altinbas">
        {title && (
          <h3 className="text-center text-lg font-medium text-gray-600 mb-8">
            {title}
          </h3>
        )}

        <div
          className="relative group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Carousel Container - Smooth Scrolling */}
          <div className="overflow-hidden">
            <div
              className="flex items-center transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${currentIndex * slideWidth}%)`,
              }}
            >
              {sponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  onClick={() => handleSponsorClick(sponsor.website_url)}
                  className={`
                    relative h-16 md:h-20
                    flex items-center justify-center
                    cursor-pointer
                    flex-shrink-0
                    ${sponsor.website_url ? "hover:scale-105" : ""}
                  `}
                  style={{
                    width: `${slideWidth}%`,
                    minWidth: `${slideWidth}%`,
                  }}
                  title={sponsor.name}
                >
                  <div className="w-full h-full px-4 md:px-6 lg:px-8 flex items-center justify-center">
                    {sponsor.logo_url ? (
                      <div className="relative w-full h-full max-w-[160px]">
                        <Image
                          src={sponsor.logo_url}
                          alt={sponsor.name}
                          fill
                          className="object-contain
                            grayscale opacity-50
                            transition-all duration-500 ease-out
                            hover:grayscale-0 hover:opacity-100
                          "
                          sizes="(max-width: 640px) 128px, (max-width: 1024px) 160px, 160px"
                        />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 font-medium text-center">
                        {sponsor.name}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Arrows */}
          {sponsors.length > visibleCount && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-4
                  w-8 h-8 md:w-10 md:h-10
                  flex items-center justify-center
                  rounded-full bg-white shadow-md
                  text-gray-400 hover:text-gray-600
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-300
                  focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/20"
                aria-label="Önceki sponsor"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-4
                  w-8 h-8 md:w-10 md:h-10
                  flex items-center justify-center
                  rounded-full bg-white shadow-md
                  text-gray-400 hover:text-gray-600
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-300
                  focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/20"
                aria-label="Sonraki sponsor"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Dots Indicator */}
          {sponsors.length > visibleCount && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: maxIndex + 1 }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "bg-[#1B2A4A] w-4"
                      : "bg-gray-300 hover:bg-gray-400"
                  }`}
                  aria-label={`Sponsor grubu ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
