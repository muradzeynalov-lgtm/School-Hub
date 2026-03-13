import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Coins, ShoppingBag, CheckCircle2, Shirt, Glasses, Crown, Palette } from "lucide-react";
import { ACCESSORIES, AccessorySlot } from "@/data/accessories";
import { useCharacter } from "@/contexts/CharacterContext";
import { useTokens } from "@/contexts/TokenContext";
import { Character } from "@/components/Character";
import { cn } from "@/lib/utils";

interface CharacterShopProps {
  isOpen: boolean;
  onClose: () => void;
}

const SLOT_TABS: { slot: AccessorySlot; label: string; icon: React.ElementType }[] = [
  { slot: "hat", label: "Hats", icon: Crown },
  { slot: "glasses", label: "Glasses", icon: Glasses },
  { slot: "body", label: "Body", icon: Shirt },
  { slot: "color", label: "Color", icon: Palette },
];

export function CharacterShop({ isOpen, onClose }: CharacterShopProps) {
  const { tokens, spendTokens } = useTokens();
  const { character, own, equip, isOwned, isEquipped } = useCharacter();
  const [activeSlot, setActiveSlot] = useState<AccessorySlot>("hat");
  const [buying, setBuying] = useState<string | null>(null);

  const handleBuy = (id: string, cost: number) => {
    if (tokens < cost || isOwned(id)) return;
    setBuying(id);
    setTimeout(() => {
      const ok = spendTokens(cost, `Bought ${ACCESSORIES.find(a => a.id === id)?.name ?? "accessory"}`);
      if (ok) own(id);
      setBuying(null);
    }, 400);
  };

  const handleEquip = (slot: AccessorySlot, id: string) => {
    if (!isOwned(id)) return;
    const current = character.equipped[slot];
    equip(slot, current === id ? null : id);
  };

  const filtered = ACCESSORIES.filter(a => a.slot === activeSlot);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="fixed z-50 inset-x-4 top-1/2 -translate-y-1/2 md:inset-auto md:left-1/2 md:-translate-x-1/2 md:w-[520px] bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="text-base font-bold">Character Shop</h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full">
                  <Coins className="w-3.5 h-3.5" />
                  <span className="text-sm font-bold">{tokens}</span>
                </div>
                <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex">
              {/* Character preview */}
              <div className="w-36 border-r border-border bg-gradient-to-b from-sky-50 to-indigo-50 flex flex-col items-center justify-center py-6 shrink-0">
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}>
                  <Character
                    hat={character.equipped.hat}
                    glasses={character.equipped.glasses}
                    body={character.equipped.body}
                    color={character.equipped.color}
                    size={100}
                  />
                </motion.div>
                <p className="text-xs text-muted-foreground mt-3 font-medium">Your Character</p>
                {/* Remove buttons */}
                <div className="mt-2 flex flex-col gap-1 w-full px-3">
                  {(Object.entries(character.equipped) as [AccessorySlot, string | null][]).map(([slot, val]) =>
                    val ? (
                      <button
                        key={slot}
                        onClick={() => equip(slot, null)}
                        className="text-[10px] text-red-400 hover:text-red-600 hover:bg-red-50 rounded px-2 py-0.5 transition-colors text-left truncate"
                      >
                        ✕ {slot}
                      </button>
                    ) : null
                  )}
                </div>
              </div>

              {/* Shop items */}
              <div className="flex-1 flex flex-col min-h-0">
                {/* Slot tabs */}
                <div className="flex border-b border-border">
                  {SLOT_TABS.map(({ slot, label, icon: Icon }) => (
                    <button
                      key={slot}
                      onClick={() => setActiveSlot(slot)}
                      className={cn(
                        "flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold uppercase tracking-wide transition-colors",
                        activeSlot === slot
                          ? "text-primary border-b-2 border-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Item grid */}
                <div className="grid grid-cols-3 gap-2 p-3 overflow-y-auto max-h-72">
                  {filtered.map((acc) => {
                    const owned = isOwned(acc.id);
                    const equipped = isEquipped(acc.id);
                    const canAfford = tokens >= acc.cost;
                    const isBuying = buying === acc.id;

                    return (
                      <motion.button
                        key={acc.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => owned ? handleEquip(acc.slot, acc.id) : handleBuy(acc.id, acc.cost)}
                        disabled={!owned && !canAfford}
                        className={cn(
                          "relative flex flex-col items-center gap-1 p-2 rounded-xl border text-center transition-all",
                          equipped
                            ? "border-primary bg-primary/8 shadow-sm"
                            : owned
                            ? "border-green-300 bg-green-50 hover:bg-green-100"
                            : canAfford
                            ? "border-border hover:border-primary hover:bg-primary/5"
                            : "border-border bg-secondary/50 opacity-50 cursor-not-allowed"
                        )}
                      >
                        {equipped && (
                          <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <motion.span
                          animate={isBuying ? { rotate: [0, 10, -10, 0], scale: [1, 1.3, 1] } : {}}
                          className="text-2xl"
                        >
                          {acc.emoji}
                        </motion.span>
                        <span className="text-[10px] font-semibold text-foreground leading-tight">{acc.name}</span>
                        {owned ? (
                          <span className="text-[10px] text-green-600 font-medium">
                            {equipped ? "Equipped ✓" : "Tap to equip"}
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
                            🪙 {acc.cost === 0 ? "Free" : acc.cost}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
