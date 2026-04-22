import React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  School, 
  UserPlus, 
  FileText, 
  CalendarCheck
} from "lucide-react";

const NAV_ITEMS = [
  { title: "لوحة التحكم", href: "/", icon: LayoutDashboard },
  { title: "الطلاب", href: "/students", icon: Users },
  { title: "المعلمون", href: "/teachers", icon: GraduationCap },
  { title: "المواد الدراسية", href: "/subjects", icon: BookOpen },
  { title: "الفصول الدراسية", href: "/classes", icon: School },
  { title: "التسجيلات", href: "/enrollments", icon: UserPlus },
  { title: "الدرجات", href: "/grades", icon: FileText },
  { title: "الحضور والغياب", href: "/attendance", icon: CalendarCheck },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-sidebar border-l border-sidebar-border hidden md:flex flex-col h-screen sticky top-0 right-0">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border/50">
        <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center ml-3">
          <School className="w-5 h-5 text-sidebar-primary-foreground" />
        </div>
        <h1 className="text-lg font-bold text-sidebar-foreground">مدارس المستقبل</h1>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-sidebar-border/50 mt-auto">
        <div className="flex items-center gap-3 px-3 py-2 text-sidebar-foreground/70">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center shrink-0">
            <span className="text-xs font-bold">م</span>
          </div>
          <div className="flex flex-col text-sm">
            <span className="font-semibold text-sidebar-foreground truncate">مدير النظام</span>
            <span className="text-xs opacity-70">admin@school.edu</span>
          </div>
        </div>
      </div>
    </aside>
  );
}