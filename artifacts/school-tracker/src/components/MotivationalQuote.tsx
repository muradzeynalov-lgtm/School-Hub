import { useMemo } from "react";
import { Sparkles } from "lucide-react";

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Education is the most powerful weapon you can use to change the world.", author: "Nelson Mandela" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Learning is not attained by chance. It must be sought for with ardor.", author: "Abigail Adams" },
  { text: "The beautiful thing about learning is that nobody can take it away from you.", author: "B.B. King" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Work hard in silence, let your success be your noise.", author: "Frank Ocean" },
  { text: "Study now so you can live the life others only dream of.", author: "Unknown" },
];

export function MotivationalQuote() {
  const quote = useMemo(() => {
    const today = new Date();
    const dayIndex = (today.getFullYear() * 365 + today.getMonth() * 31 + today.getDate()) % QUOTES.length;
    return QUOTES[dayIndex];
  }, []);

  return (
    <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl px-5 py-4 flex items-start gap-3 text-white shadow-sm">
      <Sparkles className="w-5 h-5 mt-0.5 shrink-0 text-amber-300" />
      <div>
        <p className="text-sm font-medium leading-relaxed">"{quote.text}"</p>
        <p className="text-xs text-indigo-200 mt-1">— {quote.author}</p>
      </div>
    </div>
  );
}
