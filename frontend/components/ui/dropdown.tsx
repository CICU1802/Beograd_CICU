"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type DropdownItem = {
    label: string;
    onClick: () => void;
};

type DropdownProps = {
    label: string;
    items: DropdownItem[];
    icon?: ReactNode;
};

export function Dropdown({ label, items, icon }: DropdownProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function handleOutside(event: MouseEvent) {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen((value) => !value)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] px-3 text-sm font-medium text-[color:var(--text-1)]"
            >
                {icon}
                {label}
                <ChevronDown className="h-4 w-4" />
            </button>

            <div
                className={cn(
                    "absolute right-0 z-30 mt-2 min-w-48 origin-top-right rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] p-1 shadow-soft transition duration-200",
                    open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0",
                )}
            >
                {items.map((item) => (
                    <button
                        key={item.label}
                        onClick={() => {
                            item.onClick();
                            setOpen(false);
                        }}
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[color:var(--text-1)] hover:bg-[color:var(--surface-2)]"
                    >
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
