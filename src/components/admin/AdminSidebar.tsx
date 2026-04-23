"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Megaphone,
  Calendar,
  Image as ImageIcon,
  Users,
  Home,
  FileText,
  Settings,
  Menu,
  X,
  ChevronDown,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Star,
  Link2,
  PanelBottom,
  HelpCircle,
  Scale,
  Instagram,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuItem {
  label: string;
  href: string;
  icon: React.ElementType;
  submenu?: { label: string; href: string }[];
}

interface MenuGroup {
  title?: string;
  items: MenuItem[];
}

/**
 * Yeniden düzenlenmiş admin menü yapısı
 * Daha sezgisel ve kullanıcı dostu
 */
const menuGroups: MenuGroup[] = [
  {
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "📝 İçerik",
    items: [
      {
        label: "Duyurular",
        href: "/admin/duyurular",
        icon: Megaphone,
        submenu: [
          { label: "Tüm Duyurular", href: "/admin/duyurular" },
          { label: "Yeni Duyuru", href: "/admin/duyurular/yeni" },
        ],
      },
      {
        label: "Etkinlikler",
        href: "/admin/etkinlikler",
        icon: Calendar,
        submenu: [
          { label: "Tüm Etkinlikler", href: "/admin/etkinlikler" },
          { label: "Yeni Etkinlik", href: "/admin/etkinlikler/yeni" },
        ],
      },
      {
        label: "Galeri",
        href: "/admin/galeri",
        icon: ImageIcon,
      },
      {
        label: "Ekip Üyeleri",
        href: "/admin/ekip",
        icon: Users,
      },
    ],
  },
  {
    title: "🎨 Anasayfa",
    items: [
      {
        label: "Hero Slider",
        href: "/admin/anasayfa/slider",
        icon: Sparkles,
      },
      {
        label: "Sponsorlar",
        href: "/admin/anasayfa/sponsorlar",
        icon: Star,
      },
      {
        label: "Hızlı Linkler",
        href: "/admin/anasayfa/hizli-erisim",
        icon: Link2,
      },
      {
        label: "Sosyal Medya",
        href: "/admin/anasayfa/sosyal-medya",
        icon: Instagram,
      },
    ],
  },
  {
    title: "📄 Sayfalar",
    items: [
      {
        label: "Hakkımızda",
        href: "/admin/icerikler/hakkimizda",
        icon: FileText,
      },
      {
        label: "İletişim",
        href: "/admin/icerikler/iletisim",
        icon: FileText,
      },
      {
        label: "SSS",
        href: "/admin/sss",
        icon: HelpCircle,
      },
      {
        label: "Yasal",
        href: "/admin/icerikler/yasal",
        icon: Scale,
        submenu: [
          {
            label: "Gizlilik Politikası",
            href: "/admin/icerikler/gizlilik-politikasi",
          },
          {
            label: "Kullanım Koşulları",
            href: "/admin/icerikler/kullanim-kosullari",
          },
        ],
      },
      {
        label: "Footer",
        href: "/admin/icerikler/footer",
        icon: PanelBottom,
      },
    ],
  },
  {
    title: "⚙️ Ayarlar",
    items: [
      {
        label: "Site Ayarları",
        href: "/admin/ayarlar",
        icon: Settings,
        submenu: [
          { label: "Genel Ayarlar", href: "/admin/ayarlar" },
          { label: "Sayfa Erişimleri", href: "/admin/ayarlar/erisim" },
        ],
      },
    ],
  },
];

interface AdminSidebarProps {
  onLogout: () => void;
}

/**
 * Admin panel sidebar bileşeni
 * Yeniden düzenlenmiş menü yapısı ile daha sezgisel
 */
export function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const toggleMenu = (href: string) => {
    setExpandedMenus((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href],
    );
  };

  const isActive = (
    href: string,
    submenu?: { label: string; href: string }[],
  ) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    if (submenu) {
      const isSubmenuActive = submenu.some(
        (sub) => pathname === sub.href || pathname.startsWith(sub.href),
      );
      if (isSubmenuActive) return true;
    }
    return pathname.startsWith(href);
  };

  const isMenuExpanded = (
    href: string,
    submenu?: { label: string; href: string }[],
  ) => {
    return expandedMenus.includes(href) || isActive(href, submenu);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#1B2A4A] text-white rounded-lg shadow-lg"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full bg-[#1B2A4A] text-white z-50 transition-all duration-300",
          collapsed ? "w-20" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-3">
              <div className="relative w-8 h-8">
                <Image
                  src="/images/logo.png"
                  alt="Logo"
                  fill
                  className="brightness-0 invert object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold">ALTINBAŞ</span>
                <span className="text-[10px] text-white/60">ADMIN</span>
              </div>
            </Link>
          )}
          {collapsed && (
            <div className="relative w-8 h-8 mx-auto">
              <Image
                src="/images/logo.png"
                alt="Logo"
                fill
                className="brightness-0 invert object-contain"
              />
            </div>
          )}

          {/* Toggle Button (Desktop) */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          {/* Close Button (Mobile) */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {menuGroups.map((group, groupIndex) => (
            <div key={groupIndex}>
              {/* Group Title */}
              {!collapsed && group.title && (
                <div className="px-4 pt-4 pb-2">
                  <span className="text-[11px] font-bold tracking-wider text-white/50">
                    {group.title}
                  </span>
                </div>
              )}

              {/* Group Items */}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.submenu);
                const expanded = isMenuExpanded(item.href, item.submenu);

                return (
                  <div key={item.href}>
                    <Link
                      href={item.submenu ? "#" : item.href}
                      onClick={(e) => {
                        if (item.submenu) {
                          e.preventDefault();
                          toggleMenu(item.href);
                        }
                      }}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-all",
                        active
                          ? "bg-[#E31837] text-white shadow-md"
                          : "text-white/70 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-sm font-medium">
                            {item.label}
                          </span>
                          {item.submenu && (
                            <ChevronDown
                              className={cn(
                                "w-4 h-4 transition-transform duration-200",
                                expanded ? "rotate-180" : "",
                              )}
                            />
                          )}
                        </>
                      )}
                    </Link>

                    {/* Submenu */}
                    {!collapsed && item.submenu && expanded && (
                      <div className="ml-4 mt-1 space-y-0.5">
                        {item.submenu.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={cn(
                              "flex items-center gap-3 px-4 py-2 mx-2 rounded-lg text-sm transition-colors",
                              pathname === sub.href
                                ? "text-white bg-white/10 font-medium"
                                : "text-white/50 hover:text-white hover:bg-white/5",
                            )}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-4 space-y-2">
          {/* Kullanım Kılavuzu */}
          <a
            href="/gkau-manual.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex items-center gap-3 text-white/70 hover:text-white transition-colors",
              collapsed && "justify-center",
            )}
          >
            <BookOpen className="w-5 h-5" />
            {!collapsed && <span className="text-sm">Kullanım Kılavuzu</span>}
          </a>

          {/* Siteye Dön */}
          <Link
            href="/"
            className={cn(
              "flex items-center gap-3 text-white/70 hover:text-white transition-colors",
              collapsed && "justify-center",
            )}
          >
            <ArrowLeft className="w-5 h-5" />
            {!collapsed && <span className="text-sm">Siteye Dön</span>}
          </Link>

          {/* Çıkış Yap */}
          <button
            onClick={onLogout}
            className={cn(
              "w-full flex items-center gap-3 text-white/70 hover:text-white transition-colors",
              collapsed && "justify-center",
            )}
          >
            <LogOut className="w-5 h-5" />
            {!collapsed && <span className="text-sm">Çıkış Yap</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Spacer */}
      <div
        className={cn(
          "hidden lg:block transition-all duration-300",
          collapsed ? "w-20" : "w-64",
        )}
      />
    </>
  );
}
