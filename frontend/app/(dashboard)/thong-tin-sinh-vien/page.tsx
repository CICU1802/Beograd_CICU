"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStudentInfo, type InfoRow, type StudentInfoResponse } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

function InfoBlock({ title, rows }: { title: string; rows: InfoRow[] }) {
    return (
        <Card>
            <CardHeader className="rounded-t-2xl bg-[#124877] py-3">
                <CardTitle className="text-base text-white">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ul>
                    {rows.map(([label, value]) => (
                        <li key={label} className="grid grid-cols-2 border-t border-[color:var(--border)] px-4 py-2 text-sm">
                            <p className="text-[color:var(--text-2)]">{label}</p>
                            <p className="text-[color:var(--text-1)]">{value}</p>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}

export default function StudentInfoPage() {
    const { pushToast } = useToast();
    const [data, setData] = useState<StudentInfoResponse | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setData(await getStudentInfo());
            } catch {
                pushToast("Không tải được dữ liệu thông tin sinh viên", "error");
            }
        }

        loadData();
    }, [pushToast]);

    const completedPercent = useMemo(() => {
        if (!data) {
            return 0;
        }
        return Math.round((data.creditStats.completed / Math.max(data.creditStats.total, 1)) * 100);
    }, [data]);

    if (!data) {
        return (
            <div className="space-y-5">
                <div className="flex items-center gap-2 text-[color:var(--brand)]">
                    <ChevronRight className="h-5 w-5" />
                    <h1 className="text-2xl font-bold">Thông tin sinh viên</h1>
                </div>
                <Card>
                    <CardContent className="py-8 text-sm text-[color:var(--text-2)]">Đang tải dữ liệu từ backend...</CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div className="flex items-center gap-2 text-[color:var(--brand)]">
                <ChevronRight className="h-5 w-5" />
                <h1 className="text-2xl font-bold">Thông tin sinh viên</h1>
            </div>

            <Card className="border-amber-200 bg-amber-50/70">
                <CardContent className="py-3 text-sm text-amber-800">{data.profile.privacyNotice}</CardContent>
            </Card>

            <div className="grid gap-4 xl:grid-cols-[0.9fr_1.4fr_1fr]">
                <Card>
                    <CardContent className="space-y-4 p-4">
                        <div className="rounded-xl bg-[color:var(--surface-2)] py-5">
                            <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                                <UserRound className="h-10 w-10" />
                            </div>
                            <p className="text-center text-sm font-semibold">{data.profile.fullName}</p>
                        </div>

                        <InfoBlock title="Thông tin sinh viên" rows={data.personalInfo} />

                        <Button className="w-full" variant="secondary">
                            Cập nhật thông tin cá nhân
                        </Button>
                    </CardContent>
                </Card>

                <div className="space-y-4 xl:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center">Tiến độ học tập</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-xl border border-[color:var(--border)] p-4">
                                    <p className="mb-3 text-sm text-[color:var(--text-2)]">Biểu đồ GPA theo học kỳ</p>
                                    <div className="h-52 rounded-lg bg-[color:var(--surface-2)] p-4">
                                        <div className="flex h-full items-end justify-between gap-2">
                                            {data.gpaTrend.map((item) => (
                                                <div key={item.semester} className="flex w-full flex-col items-center gap-1">
                                                    <div className="w-full rounded-md bg-[#124877]/80" style={{ height: `${item.value * 25}%` }} />
                                                    <span className="text-[10px] text-[color:var(--text-3)]">{item.semester}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-[color:var(--border)] p-4">
                                    <p className="mb-3 text-sm text-[color:var(--text-2)]">Tỉ lệ tín chỉ</p>
                                    <div className="flex h-52 items-center justify-center">
                                        <div
                                            className="relative h-40 w-40 rounded-full"
                                            style={{
                                                background: `conic-gradient(#da3743 0 ${completedPercent}%, #124877 ${completedPercent}% 100%)`,
                                            }}
                                        >
                                            <div className="absolute inset-6 flex items-center justify-center rounded-full bg-[color:var(--surface-1)] text-sm font-semibold">
                                                {completedPercent}%
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-2 flex items-center justify-center gap-4 text-xs">
                                        <p className="flex items-center gap-1">
                                            <span className="h-2 w-2 rounded-full bg-[#da3743]" /> Đã tích lũy: {data.creditStats.completed}
                                        </p>
                                        <p className="flex items-center gap-1">
                                            <span className="h-2 w-2 rounded-full bg-[#124877]" /> Còn lại: {data.creditStats.pending}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <InfoBlock title="Thông tin liên lạc" rows={data.contactInfo} />
                        <InfoBlock title="Thông tin khóa học" rows={data.courseInfo} />
                    </div>

                    <Card>
                        <CardHeader className="rounded-t-2xl bg-[#124877] py-3">
                            <CardTitle className="text-base text-white">Thông tin tài khoản</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 py-4 md:grid-cols-2">
                            <div className="rounded-xl border border-[color:var(--border)] p-3">
                                <p className="text-xs text-[color:var(--text-3)]">Avatar</p>
                                <div className="mt-2 flex items-center gap-2">
                                    <Avatar name={data.profile.fullName} className="h-10 w-10 text-sm" />
                                    <p className="text-sm font-semibold">{data.profile.avatarInitials}</p>
                                </div>
                            </div>
                            <div className="rounded-xl border border-[color:var(--border)] p-3">
                                <p className="text-xs text-[color:var(--text-3)]">Trạng thái tài khoản</p>
                                <p className="mt-2 text-sm font-semibold text-emerald-700">{data.accountStatus}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
