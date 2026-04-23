"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/language-context";

interface HeroSlide {
  id: string;
  title_tr: string | null;
  title_en: string | null;
  subtitle_tr: string | null;
  subtitle_en: string | null;
  image_url: string | null;
  media_type?: "image" | "video";
  video_url?: string | null;
  show_logo?: boolean;
  cta_text_tr: string | null;
  cta_text_en: string | null;
  cta_link: string | null;
  order_index: number;
}

interface HeroSliderProps {
  slides: HeroSlide[];
  imageInterval?: number; // Fotoğraflar için süre (ms)
}

export function HeroSlider({ slides, imageInterval = 6000 }: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const { lang } = useLanguage();
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  // Clear timer helper
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Auto-play logic based on current slide type
  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) {
      clearTimer();
      return;
    }

    const currentSlide = slides[currentIndex];
    const isVideo =
      currentSlide.media_type === "video" && currentSlide.video_url;

    if (isVideo) {
      // Video için timer kullanma, video ended event'i kullanılacak
      clearTimer();
    } else {
      // Fotoğraflar için sabit süre
      timerRef.current = setTimeout(() => {
        goToNext();
      }, imageInterval);
    }

    return () => clearTimer();
  }, [
    isAutoPlaying,
    currentIndex,
    slides,
    imageInterval,
    goToNext,
    clearTimer,
  ]);

  // Handle video playback when slide changes
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (index === currentIndex) {
        video.currentTime = 0;
        video.play().catch(() => {
          /* autoplay may be blocked */
        });
      } else {
        video.pause();
      }
    });
  }, [currentIndex]);

  // Handle video ended event
  const handleVideoEnded = useCallback(() => {
    if (isAutoPlaying && slides.length > 1) {
      goToNext();
    }
  }, [isAutoPlaying, slides.length, goToNext]);

  // Pause auto-play on hover
  const handleMouseEnter = () => setIsAutoPlaying(false);
  const handleMouseLeave = () => setIsAutoPlaying(true);

  if (slides.length === 0) {
    return null;
  }

  // Tek video varsa loop aktif
  const isSingleSlide = slides.length === 1;

  const currentSlide = slides[currentIndex];
  const getHref = (href: string) => {
    return lang === "en" ? `${href}?lang=en` : href;
  };

  return (
    <section
      className="hero-slider relative w-full h-[60vh] sm:h-[65vh] lg:h-[70vh] overflow-hidden"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Slides */}
      {slides.map((slide, index) => {
        const isVideo = slide.media_type === "video" && slide.video_url;
        const isImage = slide.image_url;
        return (
          <div
            key={slide.id}
            className={`hero-slide ${index === currentIndex ? "active" : ""}`}
          >
            {/* Background Media */}
            {isVideo ? (
              <video
                ref={(el) => {
                  if (el) videoRefs.current.set(index, el);
                  else videoRefs.current.delete(index);
                }}
                className="hero-slide-video"
                src={slide.video_url!}
                muted
                loop={isSingleSlide} // Tek slide varsa loop, yoksa loop yok
                playsInline
                preload="metadata"
                onEnded={handleVideoEnded}
              />
            ) : isImage ? (
              <Image
                src={slide.image_url!}
                alt={
                  lang === "tr"
                    ? slide.title_tr || ""
                    : slide.title_en || slide.title_tr || ""
                }
                fill
                sizes="100vw"
                priority={index === 0}
                quality={80}
                className={`object-cover ${index === currentIndex ? "animate-hero-zoom" : ""}`}
              />
            ) : (
              <div className="absolute inset-0 gradient-hero" />
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 gradient-overlay" />

            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="container-altinbas text-center px-4">
                <div
                  className={`max-w-4xl mx-auto transition-all duration-700 ${
                    index === currentIndex
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-8"
                  }`}
                >
                  {/* Logo Overlay */}
                  {slide.show_logo && (
                    <div className="mb-6">
                      <Image
                        src="/images/logo.png"
                        alt="Genç Kalite Kulübü"
                        width={120}
                        height={120}
                        className="mx-auto drop-shadow-2xl brightness-0 invert"
                        priority={index === 0}
                      />
                    </div>
                  )}

                  {/* Title */}
                  {((lang === "tr" && slide.title_tr) ||
                    (lang === "en" && (slide.title_en || slide.title_tr))) && (
                    <h1 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-tight mb-4 drop-shadow-lg">
                      {lang === "tr"
                        ? slide.title_tr
                        : slide.title_en || slide.title_tr}
                    </h1>
                  )}

                  {/* Subtitle */}
                  {((lang === "tr" && slide.subtitle_tr) ||
                    (lang === "en" && slide.subtitle_en)) && (
                    <p className="text-lg sm:text-xl md:text-2xl text-white/80 mb-8 max-w-2xl mx-auto drop-shadow-md">
                      {lang === "tr"
                        ? slide.subtitle_tr
                        : slide.subtitle_en || slide.subtitle_tr}
                    </p>
                  )}

                  {/* CTA Button */}
                  {slide.cta_link &&
                    ((lang === "tr" && slide.cta_text_tr) ||
                      (lang === "en" &&
                        (slide.cta_text_en || slide.cta_text_tr))) && (
                      <Link
                        href={getHref(slide.cta_link)}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-[#E31837] text-white font-semibold rounded-lg hover:bg-[#C41230] transition-all duration-300 hover:transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        {lang === "tr"
                          ? slide.cta_text_tr
                          : slide.cta_text_en || slide.cta_text_tr}
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Navigation Arrows (only show if more than 1 slide) */}
      {slides.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 hover:scale-110"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 hover:scale-110"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Dot Indicators (only show if more than 1 slide) */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentIndex
                  ? "w-8 h-2 bg-[#E31837]"
                  : "w-2 h-2 bg-white/50 hover:bg-white/80"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-8 left-8 z-10 hidden lg:block">
        <div className="flex flex-col items-center gap-2 text-white/60">
          <span className="text-xs tracking-widest uppercase rotate-90 origin-center translate-y-8">
            Scroll
          </span>
          <div className="w-px h-16 bg-white/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-4 bg-white animate-[slide-down_1.5s_ease-in-out_infinite]" />
          </div>
        </div>
      </div>
    </section>
  );
}
