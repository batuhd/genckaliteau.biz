'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Users, Linkedin, Instagram, Github, Globe, X } from 'lucide-react';
import type { TeamMember } from '@/types';

interface TeamMemberModalProps {
  team: TeamMember[];
  lang: 'tr' | 'en';
}

export function TeamMemberModal({ team, lang }: TeamMemberModalProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const openModal = useCallback((member: TeamMember) => {
    setSelectedMember(member);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedMember(null);
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!selectedMember) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedMember, closeModal]);

  const socialLinks = selectedMember
    ? [
        { url: selectedMember.social_linkedin, icon: Linkedin, label: 'LinkedIn', color: '#0077B5' },
        { url: selectedMember.social_instagram, icon: Instagram, label: 'Instagram', color: '#E4405F' },
        { url: selectedMember.social_github, icon: Github, label: 'GitHub', color: '#333' },
        { url: selectedMember.social_website, icon: Globe, label: lang === 'tr' ? 'Web Sitesi' : 'Website', color: '#3B82F6' },
      ].filter((s) => s.url)
    : [];

  return (
    <>
      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => (
          <div
            key={member.id}
            onClick={(e) => {
              // Don't open modal if clicking on a social link
              if ((e.target as HTMLElement).closest('a')) return;
              openModal(member);
            }}
            className="group bg-gray-50 rounded-xl p-6 text-center cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-[#1B2A4A]/10 hover:-translate-y-1 hover:bg-white border border-transparent hover:border-[#1B2A4A]/10"
          >
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent group-hover:ring-[#1B2A4A]/20 transition-all duration-300">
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
                  onClick={(e) => e.stopPropagation()}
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
                  onClick={(e) => e.stopPropagation()}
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
                  onClick={(e) => e.stopPropagation()}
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
                  onClick={(e) => e.stopPropagation()}
                  className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Overlay */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
          style={{ animation: 'fadeIn 0.2s ease-out' }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal Content */}
          <div
            className="relative z-10 bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: 'modalSlideUp 0.3s ease-out' }}
          >
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors"
              aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col md:flex-row">
              {/* Left Side - Photo */}
              <div className="md:w-2/5 relative bg-gradient-to-br from-[#1B2A4A] to-[#003366] min-h-[280px] md:min-h-[420px]">
                {selectedMember.image_url ? (
                  <Image
                    src={selectedMember.image_url}
                    alt={selectedMember.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Users className="w-24 h-24 text-white/20" />
                  </div>
                )}
                {/* Gradient overlay at bottom for mobile */}
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#1B2A4A]/80 to-transparent md:hidden" />
              </div>

              {/* Right Side - Info */}
              <div className="md:w-3/5 p-8 md:p-10 flex flex-col justify-center">
                {/* Name */}
                <h2 className="text-2xl md:text-3xl font-bold text-[#1B2A4A] mb-2">
                  {selectedMember.name}
                </h2>

                {/* Role */}
                <div className="inline-flex items-center gap-2 mb-6">
                  <span className="px-4 py-1.5 rounded-full bg-[#1B2A4A]/10 text-[#1B2A4A] text-sm font-medium">
                    {lang === 'tr'
                      ? selectedMember.role_tr
                      : (selectedMember.role_en || selectedMember.role_tr)}
                  </span>
                </div>

                {/* Divider */}
                <div className="w-12 h-1 bg-gradient-to-r from-[#1B2A4A] to-[#003366] rounded-full mb-6" />

                {/* Social Links */}
                {socialLinks.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                      {lang === 'tr' ? 'Sosyal Medya' : 'Social Media'}
                    </h3>
                    <div className="space-y-3">
                      {socialLinks.map((social) => {
                        const Icon = social.icon;
                        return (
                          <a
                            key={social.label}
                            href={social.url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all duration-200 group/link"
                          >
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-transform duration-200 group-hover/link:scale-110"
                              style={{ backgroundColor: social.color }}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800">
                                {social.label}
                              </p>
                              <p className="text-xs text-gray-400 truncate">
                                {social.url}
                              </p>
                            </div>
                            <svg
                              className="w-4 h-4 text-gray-300 group-hover/link:text-gray-500 transition-colors"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                              />
                            </svg>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* No social links message */}
                {socialLinks.length === 0 && (
                  <p className="text-sm text-gray-400 italic">
                    {lang === 'tr'
                      ? 'Sosyal medya bilgisi bulunmamaktadır.'
                      : 'No social media information available.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Animation styles */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalSlideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  );
}
