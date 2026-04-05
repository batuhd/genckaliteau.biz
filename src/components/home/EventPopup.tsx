'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface EventPopupProps {
  lang: 'tr' | 'en';
}

interface PopupEvent {
  id: string;
  title_tr: string;
  title_en: string | null;
  description_tr: string;
  description_en: string | null;
  slug: string;
  event_date: string;
  location: string | null;
  image_url: string | null;
}

export default function EventPopup({ lang }: EventPopupProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [event, setEvent] = useState<PopupEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Check if popup was already dismissed in this session
    const isDismissed = sessionStorage.getItem('popup_dismissed');
    if (isDismissed) {
      setIsLoading(false);
      return;
    }

    fetchPopupEvent();
  }, []);

  const fetchPopupEvent = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_popup', true)
        .eq('is_published', true)
        .gte('event_date', new Date().toISOString())
        .order('event_date', { ascending: true })
        .limit(1)
        .single();

      if (error) {
        // No popup event found
        setIsLoading(false);
        return;
      }

      if (data) {
        setEvent(data);
        // Small delay for better UX
        setTimeout(() => {
          setIsVisible(true);
        }, 1500);
      }
    } catch (error) {
      console.error('Error fetching popup event:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('popup_dismissed', 'true');
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (isLoading || !event) return null;

  const title = lang === 'tr' ? event.title_tr : (event.title_en || event.title_tr);
  const description = lang === 'tr' 
    ? event.description_tr.slice(0, 150) 
    : (event.description_en || event.description_tr).slice(0, 150);

  const eventDate = new Date(event.event_date);
  const langParam = lang === 'en' ? '?lang=en' : '';

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-md z-50"
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Close Button */}
              <button
                onClick={handleDismiss}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Image */}
              <div className="relative h-48 bg-gradient-to-br from-primary-dark to-primary-light">
                {event.image_url ? (
                  <Image
                    src={event.image_url}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Calendar className="w-16 h-16 text-white/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                {/* Date Badge */}
                <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
                  <div className="bg-accent-gold text-primary-dark px-3 py-1 rounded-lg font-bold">
                    {eventDate.getDate()}
                  </div>
                  <div className="text-sm">
                    {eventDate.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="font-heading font-bold text-xl text-text-primary mb-2">
                  {title}
                </h3>
                
                {event.location && (
                  <div className="flex items-center gap-2 text-text-muted text-sm mb-3">
                    <MapPin className="w-4 h-4" />
                    {event.location}
                  </div>
                )}

                <p className="text-text-secondary text-sm leading-relaxed mb-6">
                  {description}...
                </p>

                <Link href={`/etkinlikler/${event.slug}${langParam}`} onClick={handleDismiss}>
                  <Button variant="accent" className="w-full">
                    {lang === 'tr' ? 'Detayları Gör' : 'View Details'}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
