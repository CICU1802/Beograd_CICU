import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            className={cn(
                "h-11 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] px-3 text-sm text-[color:var(--text-1)] placeholder:text-[color:var(--text-3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
                className,
            )}
            {...props}
        />
    );
}
