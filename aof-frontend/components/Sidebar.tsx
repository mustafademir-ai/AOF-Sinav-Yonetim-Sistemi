"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, GraduationCap, Users, CalendarDays, Megaphone } from "lucide-react";

// Veritabanı mimarisine (Portallar, Sınavlar ve İçerik) tam uygun menü yapısı
const menuItems = [
  { name: "Ana Sayfa", path: "/", icon: LayoutDashboard },
  { name: "Öğrenci Portalı", path: "/ogrenci/login", icon: GraduationCap },
  { name: "Gözetmen Portalı", path: "/gozetmen/login", icon: Users },
  { name: "Sınav Oturumları", path: "/sinavlar", icon: CalendarDays },
  { name: "Duyuru ve Haberler", path: "/duyurular", icon: Megaphone },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">A</div>
        AÖF PRO
      </div>
      
      <nav className="nav-menu">
        <div className="nav-label">Ana Menü</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          // Alt sayfalara girildiğinde de menünün aktif kalmasını sağlayan mantık
          const isActive = pathname === item.path || (item.path !== "/" && pathname?.startsWith(item.path));
          
          return (
            <Link key={item.path} href={item.path} className={`nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}