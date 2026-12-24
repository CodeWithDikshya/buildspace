"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Trophy, X, type LucideIcon } from "lucide-react";
import type { Reward } from "@/lib/types";

type Tone = "success" | "error" | "achievement";
type Toast = { id: number; message: string; tone: Tone };

const MAX_TOASTS = 3;

const ICONS: Record<Tone, { icon: LucideIcon; className: string }> = {
  success: { icon: CheckCircle2, className: "text-green-600" },
  error: { icon: AlertCircle, className: "text-red-600" },
  achievement: { icon: Trophy, className: "text-yellow-500" },
};

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: Tone = "success") => {
      const id = nextId.current++;
      setToasts((all) => [...all.slice(1 - MAX_TOASTS), { id, message, tone }]);
      setTimeout(() => dismiss(id), tone === "error" ? 7000 : 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2"
      >
        {toasts.map(({ id, message, tone }) => {
          const { icon: Icon, className } = ICONS[tone];
          return (
            <div
              key={id}
              className="pointer-events-auto flex w-full max-w-sm animate-in items-center gap-3 rounded-lg border bg-white p-3 pl-4 text-sm text-gray-900 shadow-lg fade-in slide-in-from-top-4"
            >
              <Icon className={`size-5 shrink-0 ${className}`} />
              <p className="flex-1">{message}</p>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => dismiss(id)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast must be used inside ToastProvider");
  return toast;
}

/** Shows the XP and achievements that came back from an API call. */
export function useRewardToasts() {
  const toast = useToast();
  return useCallback(
    (reward: Reward) => {
      if (reward.courseCompleted) {
        toast("Course complete! Your certificate is ready.");
      }
      if (reward.pointsAwarded) toast(`+${reward.pointsAwarded} XP`);
      reward.newAchievements?.forEach((name) =>
        toast(`Achievement unlocked: ${name}`, "achievement")
      );
    },
    [toast]
  );
}
