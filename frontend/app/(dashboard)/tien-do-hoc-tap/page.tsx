"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Download, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/table";
import { getStudyProgress, type StudyProgressResponse } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

export default function StudyProgressPage() {
    const { pushToast } = useToast();
    const [data, setData] = useState<StudyProgressResponse | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setData(await getStudyProgress());
            } catch {
                pushToast("Không tải được dữ liệu tiến độ học tập", "error");
            }
        }

        loadData();
    }, [pushToast]);

    const chartData = useMemo(() => {
        if (!data) {
            return [];
        }
        const grouped = new Map<string, number[]>();
        for (const row of data.rows) {
            const current = grouped.get(row.semester) ?? [];
            current.push(row.score4);
            grouped.set(row.semester, current);
        }

        return Array.from(grouped.entries()).map(([semester, values]) => ({
            semester,
            value: Number((values.reduce((sum, item) => sum + item, 0) / values.length).toFixed(2)),
        }));
    }, [data]);

    if (!data) {
        return (
            <div className="space-y-5">
                <div className="flex items-center gap-2 text-[color:var(--brand)]">
                    <ChevronRight className="h-5 w-5" />
                    <h1 className="text-2xl font-bold">Tiến độ học tập</h1>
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
                <h1 className="text-2xl font-bold">Tiến độ học tập</h1>
            </div>

            <Card>
                <CardContent className="space-y-4 pt-5">
                    <div className="flex flex-wrap gap-2">
                        <Badge>Niên khóa {data.academicYear}</Badge>
                        <Badge variant="warning">{data.semester}</Badge>
                        <Badge variant="success">Tín chỉ tích lũy: {data.summary.passedCredits}/{data.summary.totalCredits}</Badge>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-[color:var(--border)] p-4">
                            <p className="mb-2 text-sm font-semibold">Kết quả theo học kỳ</p>
                            <div className="h-44 rounded-lg bg-[color:var(--surface-2)] p-3">
                                <div className="flex h-full items-end gap-2">
                                    {chartData.map((item) => (
                                        <div key={item.semester} className="flex w-full flex-col items-center gap-1">
                                            <div className="w-full rounded-md bg-[#da3743]/80" style={{ height: `${item.value * 24}%` }} />
                                            <span className="text-[10px] text-[color:var(--text-3)]">{item.semester}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[color:var(--border)] p-4">
                            <p className="mb-2 text-sm font-semibold">Tổng quan tích lũy</p>
                            <ul className="space-y-2 text-sm">
                                <li className="flex items-center justify-between rounded-lg bg-[color:var(--surface-2)] px-3 py-2"><span>Điểm TB hệ 10</span><b>{data.summary.avg10}</b></li>
                                <li className="flex items-center justify-between rounded-lg bg-[color:var(--surface-2)] px-3 py-2"><span>Điểm TB hệ 4</span><b>{data.summary.avg4}</b></li>
                                <li className="flex items-center justify-between rounded-lg bg-[color:var(--surface-2)] px-3 py-2"><span>Tín chỉ đạt</span><b>{data.summary.passedCredits}</b></li>
                                <li className="flex items-center justify-between rounded-lg bg-[color:var(--surface-2)] px-3 py-2"><span>Xếp loại</span><b>{data.summary.ranking}</b></li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button variant="outline" size="sm"><Eye className="mr-1 h-4 w-4" />Xem chi tiết</Button>
                        <Button size="sm"><Download className="mr-1 h-4 w-4" />Xuất bảng điểm</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Bảng điểm chi tiết</CardTitle>
                </CardHeader>
                <CardContent>
                    <DataTable
                        title="Danh sách học phần đã học"
                        columns={[
                            { key: "semester", label: "Học kỳ", sortable: true },
                            { key: "code", label: "Mã môn", sortable: true },
                            { key: "course", label: "Tên môn", sortable: true },
                            { key: "credit", label: "Số TC", sortable: true },
                            { key: "score10", label: "Điểm hệ 10", sortable: true },
                            { key: "letter", label: "Điểm chữ", sortable: true },
                            { key: "status", label: "Kết quả", sortable: true },
                        ]}
                        rows={data.rows}
                        filterKey="status"
                        filterOptions={["Đạt", "Chưa đạt"]}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
