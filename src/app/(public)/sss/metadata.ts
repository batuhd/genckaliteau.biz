import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sıkça Sorulan Sorular',
  description: 'Altınbaş Genç Kalite Kulübü hakkında sıkça sorulan sorular ve cevapları. Üyelik, etkinlikler ve daha fazlası hakkında bilgi alın.',
  keywords: ['sss', 'sıkça sorulan sorular', 'faq', 'yardım', 'soru cevap', 'Altınbaş', 'Genç Kalite Kulübü'],
  alternates: {
    canonical: '/sss',
    languages: {
      'tr': '/sss',
      'en': '/sss?lang=en',
    },
  },
  openGraph: {
    title: 'Sıkça Sorulan Sorular | Altınbaş Genç Kalite Kulübü',
    description: 'Hakkımızda merak edilen sorular ve cevapları.',
    url: '/sss',
    type: 'website',
  },
};
