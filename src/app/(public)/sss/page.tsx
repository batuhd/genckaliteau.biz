'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/context/language-context';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FAQListItem } from '@/types';

export default function SSSPage() {
  const { lang } = useLanguage();
  const supabase = createClient();
  const [faqs, setFaqs] = useState<FAQListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    fetchFAQs();
  }, []);

  const fetchFAQs = async () => {
    try {
      const { data, error } = await supabase
        .from('faqs')
        .select('id, question_tr, question_en, answer_tr, answer_en, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setFaqs(data || []);
    } catch (error) {
      console.error('SSS yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] pt-20">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E31837]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] pt-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1B2A4A] via-[#003366] to-[#1B2A4A] py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 mb-6">
            <HelpCircle className="w-8 h-8 text-[#E31837]" />
          </div>
          <h1 className="font-heading font-bold text-3xl md:text-4xl lg:text-5xl text-white mb-4">
            {lang === 'tr' ? 'Sıkça Sorulan Sorular' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            {lang === 'tr' 
              ? 'Kulübümüz hakkında merak ettiğiniz soruların cevaplarını burada bulabilirsiniz.' 
              : 'You can find answers to your questions about our club here.'}
          </p>
        </div>
      </section>

      {/* FAQ List */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          {faqs.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {lang === 'tr' ? 'Henüz soru eklenmemiş' : 'No questions added yet'}
              </h2>
              <p className="text-gray-500">
                {lang === 'tr' 
                  ? 'Yakında burada sorular olacak.' 
                  : 'Questions will be here soon.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq, index) => {
                const question = lang === 'tr' ? faq.question_tr : (faq.question_en || faq.question_tr);
                const answer = lang === 'tr' ? faq.answer_tr : (faq.answer_en || faq.answer_tr);
                const isOpen = openIndex === index;

                return (
                  <motion.div
                    key={faq.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl shadow-sm overflow-hidden"
                  >
                    <button
                      onClick={() => toggleFAQ(index)}
                      className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-semibold text-lg text-[#1B2A4A] pr-4">
                        {question}
                      </span>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0"
                      >
                        <ChevronDown className="w-6 h-6 text-[#E31837]" />
                      </motion.div>
                    </button>
                    
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-6">
                            <div className="pt-2 border-t border-gray-100">
                              <p className="text-gray-600 leading-relaxed pt-4">
                                {answer}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Contact CTA */}
          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">
              {lang === 'tr' 
                ? 'Cevabını bulamadığınız bir sorunuz mu var?' 
                : 'Have a question that is not answered?'}
            </p>
            <a
              href="/iletisim"
              className="inline-flex items-center gap-2 text-[#E31837] font-medium hover:underline"
            >
              {lang === 'tr' ? 'Bizimle iletişime geçin' : 'Contact us'}
              <ChevronDown className="w-4 h-4 -rotate-90" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
