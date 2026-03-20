"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { getCurriculum, type CurriculumResponse } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

export default function CurriculumPage() {
    const { pushToast } = useToast();
    const [data, setData] = useState<CurriculumResponse | null>(null);
    const [semesterFilter, setSemesterFilter] = useState("all");

    useEffect(() => {
        async function loadData() {
            try {
                setData(await getCurriculum());
            } catch {
                pushToast("Không tải được dữ liệu chương trình đào tạo", "error");
            }
        }

        loadData();
    }, [pushToast]);

    const semesterOptions = useMemo(() => {
        if (!data) {
            return [];
        }
        return Array.from(new Set(data.rows.map((row) => row.semester))).sort();
    }, [data]);

    const visibleRows = useMemo(() => {
        if (!data) {
            return [];
        }
        if (semesterFilter === "all") {
            return data.rows;
        }
        return data.rows.filter((row) => row.semester === semesterFilter);
    }, [data, semesterFilter]);

    if (!data) {
        return (
            <div className="space-y-5">
                <div className="flex items-center gap-2 text-[color:var(--brand)]">
                    <ChevronRight className="h-5 w-5" />
                    <h1 className="text-2xl font-bold">Chương trình đào tạo</h1>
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
                <h1 className="text-2xl font-bold">Chương trình đào tạo</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Năm học - Học kỳ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                        <Select>
                            <option>{data.program.name}</option>
                        </Select>
                        <Select value={semesterFilter} onChange={(event) => setSemesterFilter(event.target.value)}>
                            <option value="all">Tất cả học kỳ</option>
                            {semesterOptions.map((semester) => (
                                <option key={semester} value={semester}>
                                    {semester}
                                </option>
                            ))}
                        </Select>
                        <Button>
                            <Download className="mr-2 h-4 w-4" />
                            Xuất CTĐT
                        </Button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[color:var(--border)]">
                        <table className="min-w-full divide-y divide-[color:var(--border)] text-sm">
                            <thead className="bg-[#124877] text-white">
                                <tr>
                                    <th className="px-3 py-2 text-left">Học kỳ</th>
                                    <th className="px-3 py-2 text-left">Mã học phần</th>
                                    <th className="px-3 py-2 text-left">Tên học phần</th>
                                    <th className="px-3 py-2 text-left">Số TC</th>
                                    <th className="px-3 py-2 text-left">Khoa/Bộ môn</th>
                                    <th className="px-3 py-2 text-left">Loại</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[color:var(--border)] bg-[color:var(--surface-1)]">
                                {visibleRows.map((row) => (
                                    <tr key={`${row.semester}-${row.code}`} className="hover:bg-[color:var(--surface-2)]">
                                        <td className="px-3 py-2">{row.semester}</td>
                                        <td className="px-3 py-2">{row.code}</td>
                                        <td className="px-3 py-2">{row.course}</td>
                                        <td className="px-3 py-2">{row.credit}</td>
                                        <td className="px-3 py-2">{row.department}</td>
                                        <td className="px-3 py-2">{row.isElective ? "Tự chọn" : "Bắt buộc"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader className="rounded-t-2xl bg-emerald-700 py-3">
                        <CardTitle className="text-white">Nhóm học phần tự chọn</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#124877] text-white">
                                <tr>
                                    <th className="px-3 py-2 text-left">Mã học phần</th>
                                    <th className="px-3 py-2 text-left">Tên học phần</th>
                                    <th className="px-3 py-2 text-left">Số TC</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[color:var(--border)]">
                                {data.electiveRows.map((row) => (
                                    <tr key={`elective-${row.code}`}>
                                        <td className="px-3 py-2">{row.code}</td>
                                        <td className="px-3 py-2">{row.course}</td>
                                        <td className="px-3 py-2">{row.credit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="rounded-t-2xl bg-[#124877] py-3">
                        <CardTitle className="text-white">Ghi chú học vụ</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 py-4 text-sm text-[color:var(--text-2)]">
                        {data.notes.map((note) => (
                            <p key={note}>- {note}</p>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
