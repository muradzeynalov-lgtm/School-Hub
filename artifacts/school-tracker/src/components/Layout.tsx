import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, CheckSquare, BookOpen, Library, GraduationCap, Coins, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTokens } from "@/contexts/TokenContext";
import { useCharacter } from "@/contexts/CharacterContext";
import { Character } from "@/components/Character";
import { CharacterShop } from "@/components/CharacterShop";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/notes", label: "Notes", icon: BookOpen },
  { href: "/subjects", label: "Subjects", icon: Library },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { tokens } = useTokens();
  const { character } = useCharacter();
  const [shopOpen, setShopOpen] = useState(false);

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
        <nav className="px-3 py-4 space-y-0.5">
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

        {/* Character Section */}
        <div className="px-3 py-4 border-t border-border flex flex-col items-center gap-2">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider self-start px-1">My Character</p>

          {/* Character display */}
          <div className="relative w-full bg-gradient-to-b from-sky-50 to-indigo-50 rounded-xl py-3 flex flex-col items-center">
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
            >
              <Character
                hat={character.equipped.hat}
                glasses={character.equipped.glasses}
                body={character.equipped.body}
                color={character.equipped.color}
                size={88}
              />
            </motion.div>
          </div>

          {/* Customize button */}
          <button
            onClick={() => setShopOpen(true)}
            className="w-full flex items-center justify-center gap-1.5 bg-primary text-white text-xs font-semibold py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Customize
          </button>
        </div>

        {/* Token display */}
        <div className="px-3 py-3 border-t border-border mt-auto">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
            <div className="w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
              <Coins className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <p className="text-[10px] text-amber-700 font-medium">Tokens</p>
              <p className="text-base font-bold text-amber-800 leading-none">{tokens.toLocaleString()}</p>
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
            {/* Mobile character button */}
            <button
              onClick={() => setShopOpen(true)}
              className="md:hidden flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full"
            >
              <Sparkles className="w-3 h-3" />
              Customize
            </button>
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-bold text-amber-700">{tokens.toLocaleString()} tokens</span>
            </div>
            <div className="w-8 h-8 rounded-full overflow-hidden border border-border cursor-pointer" onClick={() => setShopOpen(true)}>
              <Character
                hat={character.equipped.hat}
                glasses={character.equipped.glasses}
                body={character.equipped.body}
                color={character.equipped.color}
                size={32}
              />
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

      {/* Character Shop Modal */}
      <CharacterShop isOpen={shopOpen} onClose={() => setShopOpen(false)} />
    </div>
  );
}
