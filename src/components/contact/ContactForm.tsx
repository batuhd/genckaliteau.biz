'use client';

import { Send, CheckCircle, Loader2, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useEffect, useRef, useState } from 'react';

interface ContactFormProps {
  lang: 'tr' | 'en';
}

const translations = {
  tr: {
    name: 'Adınız',
    namePlaceholder: 'Adınız Soyadınız',
    email: 'E-posta Adresiniz',
    emailPlaceholder: 'email@example.com',
    phone: 'Telefon Numaranız',
    phonePlaceholder: '+90 5XX XXX XX XX',
    message: 'Mesajınız',
    messagePlaceholder: 'Mesajınızı yazın...',
    submit: 'Gönder',
    sending: 'Gönderiliyor...',
    successTitle: 'Teşekkürler!',
    successMessage: 'Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.',
    sendNew: 'Yeni Mesaj Gönder',
    required: '*',
    error: 'Bir hata oluştu. Lütfen tekrar deneyin.',
    turnstileError: 'Lütfen güvenlik doğrulamasını tamamlayın.',
  },
  en: {
    name: 'Your Name',
    namePlaceholder: 'Your Full Name',
    email: 'Email Address',
    emailPlaceholder: 'email@example.com',
    phone: 'Phone Number',
    phonePlaceholder: '+90 5XX XXX XX XX',
    message: 'Your Message',
    messagePlaceholder: 'Write your message...',
    submit: 'Send',
    sending: 'Sending...',
    successTitle: 'Thank You!',
    successMessage: 'Your message has been sent successfully. We will get back to you as soon as possible.',
    sendNew: 'Send New Message',
    required: '*',
    error: 'An error occurred. Please try again.',
    turnstileError: 'Please complete the security verification.',
  },
};

export function ContactForm({ lang }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSucceeded, setIsSucceeded] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [turnstileError, setTurnstileError] = useState<boolean>(false);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const t = translations[lang];

  // Load Turnstile script
  useEffect(() => {
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!sitekey || !turnstileRef.current) return;

    // Load script if not already loaded
    if (!document.querySelector('script[src="https://challenges.cloudflare.com/turnstile/v0/api.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.turnstile && turnstileRef.current) {
          window.turnstile.render(turnstileRef.current, {
            sitekey,
            callback: (token: string) => {
              setTurnstileToken(token);
              setTurnstileError(false);
              // Update the hidden input directly
              const hiddenInput = document.getElementById('cf-turnstile-response') as HTMLInputElement;
              if (hiddenInput) {
                hiddenInput.value = token;
              }
            },
            'error-callback': () => {
              setTurnstileError(true);
            },
          });
        }
      };
      document.body.appendChild(script);
    } else if (window.turnstile && turnstileRef.current) {
      // Script already loaded, render widget
      window.turnstile.render(turnstileRef.current, {
        sitekey,
        callback: (token: string) => {
          setTurnstileToken(token);
          setTurnstileError(false);
          // Update the hidden input directly
          const hiddenInput = document.getElementById('cf-turnstile-response') as HTMLInputElement;
          if (hiddenInput) {
            hiddenInput.value = token;
          }
        },
        'error-callback': () => {
          setTurnstileError(true);
        },
      });
    }
  }, []);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Check Turnstile
    if (!turnstileToken) {
      setTurnstileError(true);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      
      // Ensure Turnstile token is included
      formData.set('cf-turnstile-response', turnstileToken);

      const response = await fetch('https://formspree.io/f/mnjojyvp', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        setIsSucceeded(true);
      } else {
        const data = await response.json();
        console.error('Formspree error:', data);
        setErrorMessage(data.error || t.error);
      }
    } catch (error) {
      console.error('Submit error:', error);
      setErrorMessage(t.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSucceeded) {
    return (
      <div className="bg-green-50 rounded-xl p-8 text-center border-2 border-green-200 animate-fadeIn">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6 animate-bounce">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="font-heading font-bold text-2xl text-green-800 mb-3">
          {t.successTitle}
        </h3>
        <p className="text-green-700 mb-8 text-lg">
          {t.successMessage}
        </p>
        <Button
          onClick={() => window.location.reload()}
          variant="outline"
          className="border-green-500 text-green-700 hover:bg-green-100 font-medium px-6 py-3"
        >
          {t.sendNew}
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{errorMessage}</p>
        </div>
      )}

      {/* Hidden Turnstile Token Input */}
      <input 
        type="hidden" 
        id="cf-turnstile-response" 
        name="cf-turnstile-response" 
        value={turnstileToken}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            {t.name} <span className="text-red-500">{t.required}</span>
          </label>
          <Input
            id="name"
            type="text"
            name="name"
            placeholder={t.namePlaceholder}
            required
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            {t.email} <span className="text-red-500">{t.required}</span>
          </label>
          <Input
            id="email"
            type="email"
            name="email"
            placeholder={t.emailPlaceholder}
            required
          />
        </div>
      </div>

      {/* Phone (Optional) */}
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          {t.phone}
        </label>
        <Input
          id="phone"
          type="tel"
          name="phone"
          placeholder={t.phonePlaceholder}
        />
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
          {t.message} <span className="text-red-500">{t.required}</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder={t.messagePlaceholder}
          required
          className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 focus:border-[#E31837] resize-none"
        />
      </div>

      {/* Turnstile Widget */}
      <div className="space-y-2">
        <div ref={turnstileRef} className="flex justify-center"></div>
        {turnstileError && !turnstileToken && (
          <div className="flex items-center gap-2 text-red-600 text-sm justify-center">
            <Shield className="w-4 h-4" />
            <span>{t.turnstileError}</span>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <Button 
        type="submit"
        disabled={isSubmitting}
        className="bg-[#E31837] hover:bg-[#C41230] w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {t.sending}
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            {t.submit}
          </>
        )}
      </Button>
    </form>
  );
}
