'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import EventPopupClient from '@/components/home/EventPopup';

interface EventPopupWrapperProps {
  lang: 'tr' | 'en';
}

export default function EventPopupWrapper({ lang }: EventPopupWrapperProps) {
  const [hasPopup, setHasPopup] = useState<boolean | null>(null);
  
  useEffect(() => {
    const checkPopup = async () => {
      try {
        const supabase = createClient();
        
        // Check if there's an active popup event
        const { data } = await supabase
          .from('events')
          .select('id')
          .eq('is_popup', true)
          .eq('is_published', true)
          .gte('event_date', new Date().toISOString())
          .limit(1)
          .single();

        setHasPopup(!!data);
      } catch (error) {
        // No popup event found or error
        setHasPopup(false);
      }
    };
    
    checkPopup();
  }, []);

  // If still loading or no popup, don't render
  if (hasPopup === null || !hasPopup) {
    return null;
  }

  // Render the client component
  return <EventPopupClient lang={lang} />;
}
