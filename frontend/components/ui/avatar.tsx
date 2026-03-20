import { cn } from "@/lib/utils";

type AvatarProps = {
    name: string;
    className?: string;
};

export function Avatar({ name, className }: AvatarProps) {
    const initials = name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div
            className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--brand-soft)] text-xs font-bold text-[color:var(--brand)]",
                className,
            )}
            aria-label={name}
            title={name}
        >
            {initials}
        </div>
    );
}
