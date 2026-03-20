"use client";

import { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type ModalProps = {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
    return (
        <div
            className={cn(
                "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition",
                open ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div className="w-full max-w-lg rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-1)] p-6 shadow-soft">
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[color:var(--text-1)]">{title}</h3>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1 text-[color:var(--text-2)] hover:bg-[color:var(--surface-2)]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
