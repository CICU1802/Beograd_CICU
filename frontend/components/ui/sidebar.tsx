"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, CalendarDays, ChartBarBig, GraduationCap, NotebookPen, ScrollText } from "lucide-react";
import { cn } from "@/lib/utils";

type SidebarProps = {
    mobile?: boolean;
    onNavigate?: () => void;
};

const navItems = [
    { href: "/thong-tin-sinh-vien", label: "Thông tin sinh viên", icon: ChartBarBig },
    { href: "/tien-do-hoc-tap", label: "Tiến độ học tập", icon: GraduationCap },
    { href: "/chuong-trinh-dao-tao", label: "Chương trình đào tạo", icon: ScrollText },
    { href: "/thoi-khoa-bieu", label: "Thời khóa biểu", icon: CalendarDays },
    { href: "/ket-qua-hoc-tap", label: "Kết quả học tập", icon: NotebookPen },
    { href: "/ai-agent", label: "AI Agent", icon: Bot },
];

export function Sidebar({ mobile = false, onNavigate }: SidebarProps) {
    const pathname = usePathname();

    return (
        <aside
            className={cn(
                "border-[color:var(--border)] bg-[color:var(--surface-1)] px-4 py-5",
                mobile ? "w-full rounded-xl border" : "hidden border-r lg:block lg:w-64",
            )}
        >
            <div className="mb-8 flex items-center gap-3 px-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--brand)] text-[color:var(--brand-foreground)]">
                    <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-xs uppercase tracking-wider text-[color:var(--text-3)]">LMS AI Agent</p>
                    <p className="text-sm font-semibold text-[color:var(--text-1)]">Beograd Demo</p>
                </div>
            </div>

            <nav className="space-y-1">
                {navItems.map((item, index) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                            "flex w-full animate-fade-in-up items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                            pathname === item.href
                                ? "bg-[color:var(--brand-soft)] text-[color:var(--brand)]"
                                : "text-[color:var(--text-2)] hover:bg-[color:var(--surface-2)] hover:text-[color:var(--text-1)]",
                        )}
                        style={{ animationDelay: `${index * 60}ms` }}
                    >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
