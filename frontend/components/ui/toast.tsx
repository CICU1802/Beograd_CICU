"use client";

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "warning" | "info";

type ToastItem = {
    id: string;
    type: ToastType;
    message: string;
};

type ToastContextValue = {
    pushToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const styleByType: Record<ToastType, { icon: ReactNode; className: string }> = {
    success: {
        icon: <CheckCircle2 className="h-4 w-4" />,
        className: "border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
    },
    error: {
        icon: <XCircle className="h-4 w-4" />,
        className: "border-rose-500/40 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200",
    },
    warning: {
        icon: <TriangleAlert className="h-4 w-4" />,
        className: "border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    },
    info: {
        icon: <Info className="h-4 w-4" />,
        className: "border-sky-500/40 bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
    },
};

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const pushToast = useCallback((message: string, type: ToastType = "info") => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((item) => item.id !== id));
        }, 3200);
    }, []);

    const value = useMemo(() => ({ pushToast }), [pushToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[320px] max-w-[90vw] flex-col gap-2">
                {toasts.map((toast) => {
                    const style = styleByType[toast.type];
                    return (
                        <div
                            key={toast.id}
                            className={cn(
                                "pointer-events-auto animate-fade-in-up rounded-xl border px-3 py-2 text-sm shadow-soft",
                                style.className,
                            )}
                        >
                            <div className="flex items-start gap-2">
                                <span className="mt-0.5">{style.icon}</span>
                                <p>{toast.message}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast phải được dùng trong ToastProvider");
    }
    return context;
}
