'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MaintenanceBannerProps {
  message?: string;
}

export function MaintenanceBanner({ message = 'Site geçici olarak bakımdadır.' }: MaintenanceBannerProps) {
  const [countdown, setCountdown] = useState(5);
  const [isVisible, setIsVisible] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Geri sayım
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // 5 saniye sonra ana sayfaya yönlendir
      router.push('/');
    }
  }, [countdown, router]);

  // Sayfa değişiminde countdown'u resetle (ama ana sayfadaysak yönlendirme yapma)
  useEffect(() => {
    if (pathname === '/' || pathname === '') {
      // Ana sayfadaysak countdown'u durdur
      return;
    }
    setCountdown(5);
    setIsVisible(true);
  }, [pathname]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium">{message}</p>
                <p className="text-sm text-white/80">
                  {countdown} saniye içinde ana sayfaya yönlendiriliyorsunuz...
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Bildirimi kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
