"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/ui/navbar";
import { Sidebar } from "@/components/ui/sidebar";
import { Modal } from "@/components/ui/modal";
import { ToastProvider } from "@/components/ui/toast";
import { logoutDemoAccount, readAuthState } from "@/lib/auth";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const router = useRouter();
    const [darkMode, setDarkMode] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [authChecked, setAuthChecked] = useState(false);
    const [userName, setUserName] = useState("demo");

    useEffect(() => {
        const authState = readAuthState();
        if (!authState) {
            router.replace("/login");
            return;
        }

        setUserName(authState.username);
        // Khôi phục lựa chọn giao diện của người dùng từ localStorage.
        const storedTheme = window.localStorage.getItem("lms-theme");
        const useDark = storedTheme ? storedTheme === "dark" : false;
        setDarkMode(useDark);
        setAuthChecked(true);
    }, [router]);

    useEffect(() => {
        if (!authChecked) {
            return;
        }
        document.documentElement.classList.toggle("dark", darkMode);
        window.localStorage.setItem("lms-theme", darkMode ? "dark" : "light");
    }, [authChecked, darkMode]);

    function handleLogout() {
        logoutDemoAccount();
        router.replace("/login");
    }

    if (!authChecked) {
        return null;
    }

    return (
        <ToastProvider>
            <div className="min-h-screen lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
                <Sidebar />

                <div className="min-w-0">
                    <Navbar
                        darkMode={darkMode}
                        userName={userName}
                        onToggleTheme={() => setDarkMode((previous) => !previous)}
                        onOpenMobileNav={() => setMobileNavOpen(true)}
                        onLogout={handleLogout}
                    />

                    <main className="space-y-6 p-4 md:p-6">{children}</main>
                </div>

                <Modal open={mobileNavOpen} title="Điều hướng" onClose={() => setMobileNavOpen(false)}>
                    <Sidebar mobile onNavigate={() => setMobileNavOpen(false)} />
                </Modal>
            </div>
        </ToastProvider>
    );
}
