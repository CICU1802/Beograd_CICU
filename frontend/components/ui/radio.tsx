import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type RadioOption = {
    value: string;
    label: string;
};

type RadioGroupProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    name: string;
    options: RadioOption[];
    helperText?: string;
    error?: string;
};

export function RadioGroup({
    name,
    options,
    helperText,
    error,
    className,
    ...props
}: RadioGroupProps) {
    return (
        <fieldset className={cn("space-y-2", className)}>
            <div className="flex flex-wrap gap-4">
                {options.map((option) => (
                    <label key={option.value} className="flex cursor-pointer items-center gap-2 text-sm text-[color:var(--text-1)]">
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            className="h-4 w-4 border-[color:var(--border)] text-[color:var(--brand)] focus:ring-[color:var(--ring)]"
                            {...props}
                        />
                        {option.label}
                    </label>
                ))}
            </div>
            {helperText ? <p className="text-xs text-[color:var(--text-3)]">{helperText}</p> : null}
            {error ? <p className="text-xs text-[color:var(--danger)]">{error}</p> : null}
        </fieldset>
    );
}
