"use client";

import { useEffect, useState } from "react";
import { Fragment } from "react";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { getResults, type GradeRow, type ResultsResponse } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

function summarizeSemester(rows: GradeRow[]) {
    const credits = rows.reduce((sum, row) => sum + row.credit, 0);
    const passedCredits = rows.filter((row) => row.status === "Đạt").reduce((sum, row) => sum + row.credit, 0);
    const avg10 = rows.length > 0 ? (rows.reduce((sum, row) => sum + row.score10, 0) / rows.length).toFixed(2) : "0.00";
    const avg4 = rows.length > 0 ? (rows.reduce((sum, row) => sum + row.score4, 0) / rows.length).toFixed(2) : "0.00";
    return { credits, passedCredits, avg10, avg4 };
}

export default function ScoresPage() {
    const { pushToast } = useToast();
    const [data, setData] = useState<ResultsResponse | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setData(await getResults());
            } catch {
                pushToast("Không tải được kết quả học tập", "error");
            }
        }

        loadData();
    }, [pushToast]);

    if (!data) {
        return (
            <div className="space-y-5">
                <div className="flex items-center gap-2 text-[color:var(--brand)]">
                    <ChevronRight className="h-5 w-5" />
                    <h1 className="text-2xl font-bold">Kết quả học tập</h1>
                </div>
                <Card>
                    <CardContent className="py-8 text-sm text-[color:var(--text-2)]">Đang tải dữ liệu từ backend...</CardContent>
                </Card>
            </div>
        );
    }

    const groupedRows = data.rows.reduce<Record<string, GradeRow[]>>((accumulator, row) => {
        if (!accumulator[row.semester]) {
            accumulator[row.semester] = [];
        }
        accumulator[row.semester].push(row);
        return accumulator;
    }, {});

    const semesters = Object.keys(groupedRows).sort();

    return (
        <div className="space-y-5">
            <div className="flex items-center gap-2 text-[color:var(--brand)]">
                <ChevronRight className="h-5 w-5" />
                <h1 className="text-2xl font-bold">Kết quả học tập</h1>
            </div>

            <Card className="border-amber-200 bg-amber-50/70">
                <CardContent className="py-3 text-sm text-amber-800">{data.privacyNotice}</CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Bảng điểm tổng hợp</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-3">
                        <Select>
                            <option>Công nghệ thông tin</option>
                        </Select>
                        <Select>
                            <option>Tất cả năm học</option>
                        </Select>
                        <Select>
                            <option>Tất cả học kỳ</option>
                        </Select>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[color:var(--border)]">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#124877] text-white">
                                <tr>
                                    <th className="px-3 py-2 text-left">STT</th>
                                    <th className="px-3 py-2 text-left">Mã môn</th>
                                    <th className="px-3 py-2 text-left">Tên môn học</th>
                                    <th className="px-3 py-2 text-left">Số TC</th>
                                    <th className="px-3 py-2 text-left">Điểm hệ 10</th>
                                    <th className="px-3 py-2 text-left">Điểm hệ 4</th>
                                    <th className="px-3 py-2 text-left">Điểm chữ</th>
                                    <th className="px-3 py-2 text-left">Kết quả</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[color:var(--border)]">
                                {semesters.map((semester) => {
                                    const rows = groupedRows[semester];
                                    const semesterSummary = summarizeSemester(rows);

                                    return (
                                        <Fragment key={semester}>
                                            <tr key={`${semester}-header`} className="bg-emerald-100 font-semibold text-emerald-900">
                                                <td className="px-3 py-2" colSpan={8}>Học kỳ: {semester}</td>
                                            </tr>

                                            {rows.map((row, index) => (
                                                <tr key={`${semester}-${row.code}-${index}`} className="bg-[color:var(--surface-1)] hover:bg-[color:var(--surface-2)]">
                                                    <td className="px-3 py-2">{index + 1}</td>
                                                    <td className="px-3 py-2">{row.code}</td>
                                                    <td className="px-3 py-2">{row.course}</td>
                                                    <td className="px-3 py-2">{row.credit}</td>
                                                    <td className="px-3 py-2">{row.score10}</td>
                                                    <td className="px-3 py-2">{row.score4}</td>
                                                    <td className="px-3 py-2">{row.letter}</td>
                                                    <td className="px-3 py-2">
                                                        {row.status === "Đạt" ? (
                                                            <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Đạt</span>
                                                        ) : (
                                                            <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">Chưa đạt</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}

                                            <tr key={`${semester}-summary`} className="bg-[#f8e0aa] font-semibold">
                                                <td className="px-3 py-2" colSpan={2}>Số TC đạt học kỳ: {semesterSummary.passedCredits}</td>
                                                <td className="px-3 py-2" colSpan={2}>Tổng số tín chỉ học kỳ: {semesterSummary.credits}</td>
                                                <td className="px-3 py-2" colSpan={2}>Điểm TB học kỳ (hệ 10): {semesterSummary.avg10}</td>
                                                <td className="px-3 py-2" colSpan={2}>Điểm TB học kỳ (hệ 4): {semesterSummary.avg4}</td>
                                            </tr>
                                        </Fragment>
                                    );
                                })}

                                <tr className="bg-[#f8e0aa] font-semibold">
                                    <td className="px-3 py-2" colSpan={4}>Tín chỉ tích lũy: {data.summary.passedCredits}/{data.summary.totalCredits}</td>
                                    <td className="px-3 py-2" colSpan={2}>Điểm TB (hệ 10): {data.summary.avg10}</td>
                                    <td className="px-3 py-2" colSpan={2}>Xếp loại: {data.summary.ranking}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="rounded-xl border border-[color:var(--border)] p-3 text-sm text-[color:var(--text-2)]">
                        <p>Tổng số quan hệ tiên quyết trong chương trình: {data.prerequisiteCount}</p>
                        <p className="mt-1">Định hướng nghề nghiệp tham khảo: {data.jobPositions.join(", ")}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
