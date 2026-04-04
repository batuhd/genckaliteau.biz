'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';

// Turnstile tip tanımlamaları
declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey?: string;
        callback?: (token: string) => void;
        theme?: string;
        'error-callback'?: () => void;
      }) => void;
    };
    turnstileToken?: string;
  }
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [turnstileError, setTurnstileError] = useState(false);
  const router = useRouter();

  // Load Turnstile script
  useEffect(() => {
    // Turnstile script'i yükle
    const existingScript = document.getElementById('turnstile-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        console.log('Turnstile script loaded successfully');
        setTurnstileReady(true);
      };
      script.onerror = () => {
        console.error('Turnstile script failed to load');
        toast.error('Doğrulama sistemi yüklenemedi. İnternet bağlantınızı kontrol edin.');
      };
      document.body.appendChild(script);
    } else {
      setTurnstileReady(true);
    }
  }, []);

  // Turnstile callback ve render
  useEffect(() => {
    if (turnstileReady && typeof window !== 'undefined') {
      const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
      
      if (!sitekey) {
        console.error('Turnstile site key not configured!');
        return;
      }

      // Widget'ı manuel olarak render et
      const turnstileContainer = document.getElementById('turnstile-widget');
      if (turnstileContainer && window.turnstile) {
        // Önceki widget'ı temizle
        turnstileContainer.innerHTML = '';
        console.log('Rendering Turnstile widget with sitekey:', sitekey.substring(0, 10) + '...');
        try {
          window.turnstile.render(turnstileContainer, {
            sitekey: sitekey,
            callback: (token: string) => {
              console.log('Turnstile verified successfully');
              window.turnstileToken = token;
              setTurnstileError(false);
            },
            'error-callback': () => {
              console.error('Turnstile widget error');
              setTurnstileError(true);
              toast.error('Doğrulama widget hatası. Adblocker kapatıp sayfayı yenileyin.');
            },
            theme: 'light',
          });
        } catch (renderError) {
          console.error('Turnstile render error:', renderError);
          setTurnstileError(true);
        }
      } else {
        console.error('Turnstile container or turnstile object not found', {
          container: !!turnstileContainer,
          turnstile: !!window.turnstile
        });
        setTurnstileError(true);
      }
    }
  }, [turnstileReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('E-posta ve şifre gereklidir');
      return;
    }

    const token = window.turnstileToken;
    
    console.log('Token check:', token ? 'Token exists' : 'No token');
    
    // Development mode bypass - widget hatası durumunda
    const isDev = process.env.NODE_ENV === 'development';
    
    if (!token && !isDev) {
      toast.error('Lütfen robot doğrulamasını tamamlayın (checkbox\'ı işaretleyin)');
      return;
    }
    
    if (!token && isDev) {
      console.log('Development mode: bypassing Turnstile');
    }

    setIsLoading(true);

    try {
      console.log('Verifying Turnstile...');
      
      // Verify Turnstile token
      const verifyRes = await fetch('/api/turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const verifyData = await verifyRes.json();
      console.log('Turnstile verify result:', verifyData);

      if (!verifyData.success) {
        toast.error('Robot doğrulaması başarısız oldu: ' + (verifyData.error || 'Bilinmeyen hata'));
        setIsLoading(false);
        return;
      }

      console.log('Signing in with Supabase...');
      
      const supabase = createClient();
      
      // Sign in with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        toast.error(error.message);
        return;
      }

      if (data.user) {
        console.log('Login successful:', data.user.email);
        console.log('Session:', data.session ? 'Valid' : 'Invalid');
        
        toast.success('Giriş başarılı! Yönlendiriliyorsunuz...');
        
        // Hard redirect - daha güvenli
        setTimeout(() => {
          window.location.href = '/admin';
        }, 500);
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error('Bir hata oluştu: ' + (error.message || 'Bilinmeyen hata'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">GK</span>
          </div>
          <h1 className="font-heading font-bold text-2xl text-white mb-1">
            Genç Kalite Kulübü
          </h1>
          <p className="text-white/60">Admin Paneli</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                E-posta
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="pl-10"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Cloudflare Turnstile */}
            <div className="flex flex-col items-center py-2">
              <div
                id="turnstile-widget"
                style={{ minHeight: '65px' }}
              />
              {turnstileError && (
                <p className="text-red-500 text-xs mt-2 text-center">
                  Doğrulama yüklenemedi. Adblocker veya güvenlik yazılımınızı kapatıp sayfayı yenileyin.
                </p>
              )}
              {!turnstileReady && !turnstileError && (
                <p className="text-gray-400 text-xs mt-2">Doğrulama yükleniyor...</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
            >
              Giriş Yap
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-text-muted hover:text-primary transition-colors"
            >
              Siteye Dön
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-sm mt-8">
          © 2026 Altınbaş Genç Kalite Kulübü
        </p>
      </div>
    </div>
  );
}
