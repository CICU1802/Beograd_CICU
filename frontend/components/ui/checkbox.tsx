import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    label: string;
    helperText?: string;
    error?: string;
};

export function Checkbox({ label, helperText, error, className, ...props }: CheckboxProps) {
    return (
        <label className={cn("flex cursor-pointer gap-3", className)}>
            <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-[color:var(--border)] text-[color:var(--brand)] focus:ring-[color:var(--ring)]"
                {...props}
            />
            <span className="space-y-0.5">
                <span className="block text-sm font-medium text-[color:var(--text-1)]">{label}</span>
                {helperText ? <span className="block text-xs text-[color:var(--text-3)]">{helperText}</span> : null}
                {error ? <span className="block text-xs text-[color:var(--danger)]">{error}</span> : null}
            </span>
        </label>
    );
}
