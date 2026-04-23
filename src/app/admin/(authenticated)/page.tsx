import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Megaphone,
  Calendar,
  Image as ImageIcon,
  Users,
  Settings,
  FileText,
  ArrowRight,
  BookOpen,
  ExternalLink,
} from "lucide-react";

const menuItems = [
  {
    label: "Duyurular",
    description: "Site duyurularını yönetin",
    icon: Megaphone,
    href: "/admin/duyurular",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    label: "Etkinlikler",
    description: "Etkinlikleri yönetin",
    icon: Calendar,
    href: "/admin/etkinlikler",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    label: "Galeri",
    description: "Fotoğraf albümlerini yönetin",
    icon: ImageIcon,
    href: "/admin/galeri",
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    label: "Ekip",
    description: "Yönetim kurulu üyelerini düzenleyin",
    icon: Users,
    href: "/admin/ekip",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  {
    label: "Sayfalar",
    description: "Hakkımızda, iletişim ve diğer sayfaları düzenleyin",
    icon: FileText,
    href: "/admin/icerikler",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
  },
  {
    label: "Ayarlar",
    description: "Site ayarlarını ve iletişim bilgilerini yönetin",
    icon: Settings,
    href: "/admin/ayarlar",
    color: "text-gray-600",
    bgColor: "bg-gray-50",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1B2A4A] to-[#003366] rounded-2xl p-8 text-white">
        <h1 className="font-heading font-bold text-3xl mb-2">Admin Paneli</h1>
        <p className="text-white/70">Site içeriklerini ve ayarlarını yönetin</p>
      </div>

      {/* Kullanım Kılavuzu Banner */}
      <a
        href="/gkau-manual.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5 hover:shadow-md transition-all group"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-200 transition-colors">
            <BookOpen className="w-7 h-7 text-amber-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-heading font-semibold text-lg text-amber-900 mb-1">
              Kullanım Kılavuzu
            </h2>
            <p className="text-sm text-amber-700">
              Admin panelinin nasıl kullanılacağını öğrenmek için kullanım
              kılavuzunu inceleyin
            </p>
          </div>
          <div className="flex items-center gap-2 text-amber-600 font-medium text-sm group-hover:text-amber-700 transition-colors">
            <span className="hidden sm:inline">Kılavuzu Aç</span>
            <ExternalLink className="w-5 h-5" />
          </div>
        </div>
      </a>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href}>
              <Card className="p-6 hover:shadow-lg transition-shadow h-full">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl ${item.bgColor} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-heading font-semibold text-lg text-text-primary mb-1">
                      {item.label}
                    </h3>
                    <p className="text-sm text-text-secondary mb-4">
                      {item.description}
                    </p>
                    <Button variant="outline" size="sm" className="gap-2">
                      Yönet
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
