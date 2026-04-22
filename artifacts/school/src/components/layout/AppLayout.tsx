import React from "react";
import { Sidebar } from "./Sidebar";
import { Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLocation, Link } from "wouter";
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

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background font-sans" dir="rtl">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden shrink-0">
                  <Menu className="w-5 h-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0 bg-sidebar border-sidebar-border">
                <div className="h-16 flex items-center px-6 border-b border-sidebar-border/50">
                  <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center ml-3">
                    <School className="w-5 h-5 text-sidebar-primary-foreground" />
                  </div>
                  <h1 className="text-lg font-bold text-sidebar-foreground">مدارس المستقبل</h1>
                </div>
                <div className="p-4 overflow-y-auto">
                  <nav className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                      const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                      const Icon = item.icon;
                      
                      return (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          onClick={() => setOpen(false)}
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
              </SheetContent>
            </Sheet>
            
            <div className="relative max-w-md hidden md:flex">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="بحث..." 
                className="pl-4 pr-9 w-64 bg-muted/50 border-none focus-visible:ring-1"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 left-2 w-2 h-2 rounded-full bg-accent"></span>
            </Button>
          </div>
        </header>
        
        <main className="flex-1 p-6 overflow-x-hidden">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}