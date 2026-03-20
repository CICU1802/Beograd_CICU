import { cn } from "@/lib/utils";

type ProgressProps = {
    value: number;
    className?: string;
};

export function Progress({ value, className }: ProgressProps) {
    const clamped = Math.max(0, Math.min(100, value));

    return (
        <div className={cn("h-2 w-full rounded-full bg-[color:var(--surface-3)]", className)}>
            <div
                className="h-2 rounded-full bg-[color:var(--brand)] transition-all"
                style={{ width: `${clamped}%` }}
            />
        </div>
    );
}
