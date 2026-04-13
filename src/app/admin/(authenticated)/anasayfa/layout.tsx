"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Link2, Instagram } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  {
    id: "slider",
    label: "Hero Slider",
    href: "/admin/anasayfa/slider",
    icon: Sparkles,
  },
  {
    id: "hizli-erisim",
    label: "Hızlı Erişim",
    href: "/admin/anasayfa/hizli-erisim",
    icon: Link2,
  },
  {
    id: "sosyal-medya",
    label: "Sosyal Medya",
    href: "/admin/anasayfa/sosyal-medya",
    icon: Instagram,
  },
];

export default function AnasayfaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#1B2A4A]">Anasayfa Yönetimi</h1>
        <p className="text-gray-500 mt-1">
          Anasayfa içeriğini ve bileşenlerini düzenleyin
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={cn(
                "flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 -mb-[2px]",
                isActive
                  ? "border-[#E31837] text-[#E31837]"
                  : "border-transparent text-gray-600 hover:text-gray-800",
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Content */}
      {children}
    </div>
  );
}
