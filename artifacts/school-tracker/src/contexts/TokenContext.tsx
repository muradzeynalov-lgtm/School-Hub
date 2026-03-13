import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TokenContextValue {
  tokens: number;
  earnTokens: (amount: number, reason?: string) => void;
  spendTokens: (amount: number, reason?: string) => boolean;
}

const TokenContext = createContext<TokenContextValue>({
  tokens: 0,
  earnTokens: () => {},
  spendTokens: () => false,
});

const TOKEN_KEY = "school_tracker_tokens";

function getStoredTokens(): number {
  try {
    return parseInt(localStorage.getItem(TOKEN_KEY) || "0", 10) || 0;
  } catch {
    return 0;
  }
}

function storeTokens(amount: number) {
  try {
    localStorage.setItem(TOKEN_KEY, String(amount));
  } catch {}
}

interface Toast {
  id: number;
  amount: number;
  reason: string;
  type: "earn" | "spend";
}

export function TokenProvider({ children }: { children: ReactNode }) {
  const [tokens, setTokens] = useState(getStoredTokens);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((amount: number, reason: string, type: "earn" | "spend") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, amount, reason, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  const earnTokens = useCallback((amount: number, reason = "Task completed") => {
    setTokens((prev) => {
      const next = prev + amount;
      storeTokens(next);
      return next;
    });
    showToast(amount, reason, "earn");
  }, [showToast]);

  const spendTokens = useCallback((amount: number, reason = "Purchase"): boolean => {
    let success = false;
    setTokens((prev) => {
      if (prev < amount) return prev;
      const next = prev - amount;
      storeTokens(next);
      success = true;
      return next;
    });
    if (success) showToast(amount, reason, "spend");
    return success;
  }, [showToast]);

  return (
    <TokenContext.Provider value={{ tokens, earnTokens, spendTokens }}>
      {children}
      <div className="fixed bottom-24 md:bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className={
                toast.type === "earn"
                  ? "bg-amber-400 text-amber-900 font-bold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm"
                  : "bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-sm"
              }
            >
              <span className="text-lg">{toast.type === "earn" ? "🪙" : "🛍️"}</span>
              <span>
                {toast.type === "earn" ? `+${toast.amount}` : `-${toast.amount}`} tokens — {toast.reason}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </TokenContext.Provider>
  );
}

export function useTokens() {
  return useContext(TokenContext);
}

export const PRIORITY_TOKENS: Record<string, number> = {
  high: 30,
  medium: 20,
  low: 10,
};

export const TYPE_BONUS_TOKENS: Record<string, number> = {
  exam: 20,
  project: 15,
  homework: 5,
  reading: 5,
  other: 5,
};
