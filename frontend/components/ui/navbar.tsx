"use client";

import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown } from "@/components/ui/dropdown";

type NavbarProps = {
    darkMode: boolean;
    userName: string;
    onToggleTheme: () => void;
    onOpenMobileNav: () => void;
    onLogout: () => void;
};

export function Navbar({ darkMode, userName, onToggleTheme, onOpenMobileNav, onLogout }: NavbarProps) {
    return (
        <header className="sticky top-0 z-20 border-b border-[color:var(--border)] bg-[color:var(--surface-1)]/90 px-4 py-3 backdrop-blur md:px-6">
            <div className="flex items-center gap-3">
                <button
                    onClick={onOpenMobileNav}
                    className="rounded-lg p-2 text-[color:var(--text-2)] hover:bg-[color:var(--surface-2)] lg:hidden"
                    aria-label="Mở menu"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <div className="relative hidden flex-1 md:block">
                    <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[color:var(--text-3)]" />
                    <Input className="pl-9" placeholder="Tìm kiếm môn học, lộ trình, kỹ năng..." />
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <button
                        onClick={onToggleTheme}
                        className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] p-2 text-[color:var(--text-1)] transition hover:bg-[color:var(--surface-2)]"
                        aria-label="Đổi giao diện"
                    >
                        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>

                    <button className="relative rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] p-2 text-[color:var(--text-1)] hover:bg-[color:var(--surface-2)]">
                        <Bell className="h-4 w-4" />
                        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[color:var(--danger)]" />
                    </button>

                    <Dropdown
                        label={userName}
                        icon={<Avatar name={userName} />}
                        items={[
                            { label: "Hồ sơ", onClick: () => undefined },
                            { label: "Cài đặt", onClick: () => undefined },
                            { label: "Đăng xuất", onClick: onLogout },
                        ]}
                    />
                </div>
            </div>
        </header>
    );
}
