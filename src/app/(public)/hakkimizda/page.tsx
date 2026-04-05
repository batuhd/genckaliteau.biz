import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isPageAccessible } from '@/lib/page-access';
import { ArrowLeft, Users, Target, Eye, BookOpen, Linkedin, Instagram, Github, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { PageContent, TeamMember } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hakkımızda',
  description: 'Altınbaş Genç Kalite Kulübü hakkında bilgi edinin. Misyonumuz, vizyonumuz ve ekibimizle tanışın. Kalite bilinci ve liderlik gelişimine katkı sağlıyoruz.',
  keywords: ['hakkımızda', 'misyon', 'vizyon', 'ekip', 'Altınbaş', 'Genç Kalite Kulübü', 'yönetim kurulu'],
  alternates: {
    canonical: '/hakkimizda',
    languages: {
      'tr': '/hakkimizda',
      'en': '/hakkimizda?lang=en',
    },
  },
  openGraph: {
    title: 'Hakkımızda | Altınbaş Genç Kalite Kulübü',
    description: 'Misyonumuz, vizyonumuz ve ekibimizle tanışın.',
    url: '/hakkimizda',
    type: 'website',
  },
};

export const revalidate = 60;

const translations = {
  tr: {
    title: 'Hakkımızda',
    back: 'Anasayfaya Dön',
    notFound: 'Sayfa bulunamadı',
    sidebar: {
      about: 'Hakkımızda',
      mission: 'Misyonumuz',
      vision: 'Vizyonumuz',
      team: 'Ekibimiz',
    },
  },
  en: {
    title: 'About Us',
    back: 'Back to Home',
    notFound: 'Page not found',
    sidebar: {
      about: 'About Us',
      mission: 'Our Mission',
      vision: 'Our Vision',
      team: 'Our Team',
    },
  },
};

async function getAboutPage() {
  try {
    const supabase = await createClient();
    const { data: pageData, error: pageError } = await supabase
      .from('page_contents')
      .select('id, title_tr, title_en, content_tr, content_en')
      .eq('page_slug', 'hakkimizda')
      .eq('is_published', true)
      .single();

    if (pageError || !pageData) return null;

    // Fetch team members
    const { data: teamData } = await supabase
      .from('team_members')
      .select('id, name, role_tr, role_en, image_url, social_linkedin, social_instagram, social_github, social_website')
      .order('sort_order', { ascending: true });

    return {
      page: pageData as PageContent,
      team: (teamData || []) as TeamMember[],
    };
  } catch (error) {
    console.error('Error fetching about page:', error);
    return null;
  }
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  // Sayfa erişim kontrolü
  const accessCheck = await isPageAccessible('/hakkimizda');
  if (!accessCheck.accessible) {
    notFound();
  }

  const searchParamsData = await searchParams;
  const lang = searchParamsData.lang === 'en' ? 'en' : 'tr';
  const t = translations[lang];
  const langParam = lang === 'en' ? '?lang=en' : '';

  const data = await getAboutPage();

  if (!data) {
    notFound();
  }

  const { page, team } = data;
  const title = lang === 'tr' ? page.title_tr : (page.title_en || page.title_tr);
  const content = lang === 'tr' ? page.content_tr : (page.content_en || page.content_tr);

  const sidebarItems = [
    { id: 'about', label: t.sidebar.about, icon: Users, href: '#about' },
    { id: 'mission', label: t.sidebar.mission, icon: Target, href: '#mission' },
    { id: 'vision', label: t.sidebar.vision, icon: Eye, href: '#vision' },
    { id: 'team', label: t.sidebar.team, icon: BookOpen, href: '#team' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-r from-[#1B2A4A] to-[#2C3E5C] py-16 lg:py-20">
        <div className="container-altinbas relative z-10">
          <Link href={`/${langParam}`}>
            <Button variant="outline" className="mb-6 bg-white/10 border-white/20 text-white hover:bg-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.back}
            </Button>
          </Link>
          <h1 className="font-heading font-bold text-3xl lg:text-4xl text-white mb-4">
            {title}
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container-altinbas">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-xl p-6 sticky top-24">
                <h3 className="font-semibold text-[#1B2A4A] mb-4">
                  {lang === 'tr' ? 'İçindekiler' : 'Contents'}
                </h3>
                <nav className="space-y-2">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const isExternal = item.href.startsWith('/');
                    return isExternal ? (
                      <Link
                        key={item.id}
                        href={`${item.href}${langParam}`}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-white hover:text-[#1B2A4A] hover:shadow-sm transition-all"
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    ) : (
                      <a
                        key={item.id}
                        href={item.href}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-white hover:text-[#1B2A4A] hover:shadow-sm transition-all"
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-12">
              {/* Page Content */}
              <article className="prose prose-lg max-w-none">
                <div 
                  className="markdown-content text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ 
                    __html: content
                      .replace(/## (.*)/g, '<h2 id="$1" class="text-2xl font-bold text-[#1B2A4A] mt-8 mb-4">$1</h2>')
                      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#1B2A4A]">$1</strong>')
                      .replace(/\n/g, '<br/>') 
                  }}
                />
              </article>

              {/* Team Section */}
              {team.length > 0 && (
                <section id="team" className="pt-8 border-t border-gray-200">
                  <h2 className="text-2xl font-bold text-[#1B2A4A] mb-8">
                    {lang === 'tr' ? 'Yönetim Kurulumuz' : 'Our Team'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {team.map((member) => (
                      <div key={member.id} className="bg-gray-50 rounded-xl p-6 text-center">
                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 overflow-hidden">
                          {member.image_url ? (
                            <Image
                              src={member.image_url}
                              alt={member.name}
                              width={96}
                              height={96}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1B2A4A] to-[#003366]">
                              <Users className="w-8 h-8 text-white/50" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-semibold text-[#1B2A4A] mb-1">{member.name}</h3>
                        <p className="text-sm text-gray-500 mb-4">
                          {lang === 'tr' ? member.role_tr : (member.role_en || member.role_tr)}
                        </p>
                        <div className="flex items-center justify-center gap-2">
                          {member.social_linkedin && (
                            <a
                              href={member.social_linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-[#0077B5]/10 flex items-center justify-center text-[#0077B5] hover:bg-[#0077B5] hover:text-white transition-colors"
                            >
                              <Linkedin className="w-4 h-4" />
                            </a>
                          )}
                          {member.social_instagram && (
                            <a
                              href={member.social_instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-[#E4405F]/10 flex items-center justify-center text-[#E4405F] hover:bg-[#E4405F] hover:text-white transition-colors"
                            >
                              <Instagram className="w-4 h-4" />
                            </a>
                          )}
                          {member.social_github && (
                            <a
                              href={member.social_github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-gray-800/10 flex items-center justify-center text-gray-800 hover:bg-gray-800 hover:text-white transition-colors"
                            >
                              <Github className="w-4 h-4" />
                            </a>
                          )}
                          {member.social_website && (
                            <a
                              href={member.social_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
                            >
                              <Globe className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
