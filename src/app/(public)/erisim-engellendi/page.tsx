import Link from 'next/link';
import { AlertTriangle, Home, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const metadata = {
  title: 'Erişim Engellendi | Genç Kalite Kulübü',
  description: 'Site şu anda erişime kapalıdır.',
};

export default function AccessDeniedPage() {
  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
          <AlertTriangle className="w-12 h-12 text-red-600" />
        </div>

        {/* Title */}
        <h1 className="font-heading font-bold text-3xl text-[#1B2A4A] mb-4">
          Erişim Engellendi
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Site şu anda erişime kapalıdır. Bakım çalışmaları veya güvenlik nedeniyle 
          geçici olarak hizmet dışıdır.
        </p>

        {/* Contact Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
            <Mail className="w-5 h-5" />
            <span>Destek için:</span>
          </div>
          <a 
            href="mailto:genckalitekulubu@altinbas.edu.tr" 
            className="text-[#E31837] font-medium hover:underline"
          >
            genckalitekulubu@altinbas.edu.tr
          </a>
        </div>

        {/* Back to Home */}
        <Link href="/">
          <Button className="gap-2 bg-[#E31837] hover:bg-[#C41230]">
            <Home className="w-4 h-4" />
            Ana Sayfaya Dön
          </Button>
        </Link>

        {/* Footer */}
        <p className="mt-8 text-sm text-gray-400">
          Altınbaş Genç Kalite Kulübü
        </p>
      </div>
    </div>
  );
}
