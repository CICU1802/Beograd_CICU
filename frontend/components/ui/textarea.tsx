import { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            className={cn(
                "min-h-28 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] px-3 py-2.5 text-sm text-[color:var(--text-1)] placeholder:text-[color:var(--text-3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
                className,
            )}
            {...props}
        />
    );
}
