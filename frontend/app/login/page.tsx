"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEMO_PASSWORD, DEMO_USERNAME, isAuthenticated, loginDemoAccount } from "@/lib/auth";

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState(DEMO_USERNAME);
    const [password, setPassword] = useState(DEMO_PASSWORD);
    const [targetSemester, setTargetSemester] = useState(2);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isAuthenticated()) {
            router.replace("/thong-tin-sinh-vien");
        }
    }, [router]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const ok = loginDemoAccount(username.trim(), password, targetSemester);
        if (!ok) {
            setError("Sai tài khoản hoặc mật khẩu. Hiện chỉ hỗ trợ tài khoản demo/demo.");
            return;
        }

        router.replace("/thong-tin-sinh-vien");
    }

    return (
        <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,_rgba(18,72,119,0.1),_transparent_45%),linear-gradient(180deg,_var(--surface-2),_var(--surface-1))] p-4">
            <Card className="w-full max-w-md border-[color:var(--border)] shadow-card">
                <CardHeader className="space-y-3 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand)] text-[color:var(--brand-foreground)]">
                        <GraduationCap className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl">Đăng nhập hệ thống LMS</CardTitle>
                    <p className="text-sm text-[color:var(--text-2)]">
                        Tài khoản demo: <b>{DEMO_USERNAME}</b> / mật khẩu: <b>{DEMO_PASSWORD}</b>
                    </p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[color:var(--text-2)]">Tên đăng nhập</label>
                            <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="demo" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[color:var(--text-2)]">Mật khẩu</label>
                            <Input
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="demo"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[color:var(--text-2)]">
                                Dữ liệu muốn fill đến học kỳ
                            </label>
                            <div className="grid grid-cols-4 gap-2">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                                    <Button
                                        key={semester}
                                        type="button"
                                        variant={targetSemester === semester ? "primary" : "outline"}
                                        size="sm"
                                        onClick={() => setTargetSemester(semester)}
                                    >
                                        HK {semester}
                                    </Button>
                                ))}
                            </div>
                            <p className="text-xs text-[color:var(--text-3)]">
                                Ví dụ chọn HK {targetSemester}: hệ thống sẽ tạo điểm và môn học từ HK1 đến HK{targetSemester}.
                            </p>
                        </div>

                        {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

                        <Button type="submit" className="w-full">
                            <LogIn className="mr-2 h-4 w-4" />
                            Đăng nhập
                        </Button>
                    </form>

                    <p className="mt-4 text-xs text-[color:var(--text-3)]">
                        Mỗi lần đăng nhập mới sẽ tạo phiên mới, dữ liệu sinh viên và điểm số sẽ được random lại theo học kỳ bạn chọn.
                    </p>
                </CardContent>
            </Card>
        </main>
    );
}
