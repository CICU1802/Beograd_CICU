"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight, CalendarDays, Eye, Printer, Rows4 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { getSchedule, type ScheduleResponse } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

export default function SchedulePage() {
    const { pushToast } = useToast();
    const [data, setData] = useState<ScheduleResponse | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setData(await getSchedule());
            } catch {
                pushToast("Không tải được dữ liệu thời khóa biểu", "error");
            }
        }

        loadData();
    }, [pushToast]);

    const days = useMemo(() => {
        if (!data) {
            return [];
        }
        return Array.from(new Set(data.events.map((item) => item.day)));
    }, [data]);

    if (!data) {
        return (
            <div className="space-y-5">
                <div className="flex items-center gap-2 text-[color:var(--brand)]">
                    <ChevronRight className="h-5 w-5" />
                    <h1 className="text-2xl font-bold">Thời khóa biểu</h1>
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
                <h1 className="text-2xl font-bold">Thời khóa biểu</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5" />
                        TKB thứ - tiết
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto_auto]">
                        <Select>
                            <option>{data.academicYear}</option>
                        </Select>
                        <Select>
                            <option>{data.semester}</option>
                        </Select>
                        <Select>
                            <option>{data.weekRange}</option>
                        </Select>
                        <Button variant="outline" size="sm">Hiện tại</Button>
                        <Button variant="outline" size="sm">Tuần tới</Button>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Button variant="outline" size="sm"><Eye className="mr-1 h-4 w-4" />Xem chi tiết</Button>
                        <Button variant="outline" size="sm"><Printer className="mr-1 h-4 w-4" />In lịch thi</Button>
                        <Button size="sm"><Rows4 className="mr-1 h-4 w-4" />Kết quả đăng ký học phần</Button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[color:var(--border)]">
                        <table className="min-w-full divide-y divide-[color:var(--border)] text-sm">
                            <thead className="bg-[#124877] text-white">
                                <tr>
                                    <th className="px-3 py-2 text-left">Thứ</th>
                                    <th className="px-3 py-2 text-left">Thời gian</th>
                                    <th className="px-3 py-2 text-left">Mã môn</th>
                                    <th className="px-3 py-2 text-left">Tên môn</th>
                                    <th className="px-3 py-2 text-left">Phòng</th>
                                    <th className="px-3 py-2 text-left">Giảng viên</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[color:var(--border)] bg-[color:var(--surface-1)]">
                                {days.map((day) => (
                                    data.events
                                        .filter((event) => event.day === day)
                                        .map((event) => (
                                            <tr key={`${event.day}-${event.code}-${event.period}`} className="hover:bg-[color:var(--surface-2)]">
                                                <td className="px-3 py-2">{event.day}</td>
                                                <td className="px-3 py-2">{event.period}</td>
                                                <td className="px-3 py-2">{event.code}</td>
                                                <td className="px-3 py-2">{event.course}</td>
                                                <td className="px-3 py-2">{event.room}</td>
                                                <td className="px-3 py-2">{event.lecturer}</td>
                                            </tr>
                                        ))
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
