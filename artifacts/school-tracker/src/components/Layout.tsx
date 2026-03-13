import { Link, useLocation } from "wouter";
import { LayoutDashboard, CheckSquare, BookOpen, Library, GraduationCap, Coins } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTokens } from "@/contexts/TokenContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/notes", label: "Notes", icon: BookOpen },
  { href: "/subjects", label: "Subjects", icon: Library },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { tokens } = useTokens();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-56 bg-white border-r border-border z-40 hidden md:flex flex-col">
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-border gap-2.5">
          <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-foreground tracking-tight">ManageSchool</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">Navigation</p>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn("sidebar-nav-item", isActive && "active")}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Token display */}
        <div className="px-3 py-4 border-t border-border">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
              <Coins className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs text-amber-700 font-medium">Your Tokens</p>
              <p className="text-lg font-bold text-amber-800 leading-none">{tokens.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-56 w-full flex flex-col">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-border flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 md:hidden">
            <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-foreground">ManageSchool</span>
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-bold text-amber-700">{tokens.toLocaleString()} tokens</span>
            </div>
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-primary">S</span>
            </div>
          </div>
        </header>

        <div className="flex-1 p-6 max-w-5xl w-full mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border z-40 flex justify-around py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className="flex flex-col items-center gap-1 px-4 py-1 cursor-pointer">
                <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[10px] font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
