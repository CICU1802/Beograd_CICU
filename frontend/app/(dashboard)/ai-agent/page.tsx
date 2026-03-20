"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Activity, Bot, ChevronRight, GraduationCap, Route, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { getHealth, getStudyProgress, listTools, sendChatMessage } from "@/lib/api";
import { formatTime } from "@/lib/utils";
import type { Message } from "@/types";

const INITIAL_MESSAGE_DATE = new Date("2025-01-01T00:00:00.000Z");
const INITIAL_SESSION_ID = "demo-session";

export default function AIAgentPage() {
    const { pushToast } = useToast();
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "seed",
            role: "assistant",
            text: "Xin chào, mình là LMS AI Agent. Bạn có thể hỏi về lộ trình học, môn tiên quyết hoặc cách tối ưu GPA.",
            createdAt: INITIAL_MESSAGE_DATE,
        },
    ]);
    const [chatInput, setChatInput] = useState("");
    const [sessionId] = useState(INITIAL_SESSION_ID);
    const [loadingChat, setLoadingChat] = useState(false);
    const [health, setHealth] = useState<{ status: string; model: string; provider: string } | null>(null);
    const [tools, setTools] = useState<string[]>([]);
    const [suggestedCourses, setSuggestedCourses] = useState<Array<{ code: string; name: string; status: string }>>([]);

    useEffect(() => {
        async function bootstrap() {
            try {
                const [healthResult, toolsResult, progressResult] = await Promise.all([
                    getHealth(),
                    listTools(),
                    getStudyProgress(),
                ]);
                setHealth(healthResult);
                setTools(toolsResult.tools);
                setSuggestedCourses(
                    progressResult.rows.slice(0, 5).map((row) => ({
                        code: row.code,
                        name: row.course,
                        status: row.status === "Đạt" ? "Đã qua" : "Cần cải thiện",
                    })),
                );
            } catch {
                pushToast("Không thể kết nối backend, hãy kiểm tra API đang chạy", "warning");
            }
        }

        bootstrap();
    }, [pushToast]);

    async function handleSubmitChat(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!chatInput.trim()) {
            return;
        }

        const userText = chatInput.trim();
        setChatInput("");
        setLoadingChat(true);

        // Lưu câu hỏi trước để tạo cảm giác hội thoại thời gian thực.
        setMessages((previous) => [
            ...previous,
            { id: crypto.randomUUID(), role: "user", text: userText, createdAt: new Date() },
        ]);

        try {
            const result = await sendChatMessage({ session_id: sessionId, message: userText });
            setMessages((previous) => [
                ...previous,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: result.response,
                    createdAt: new Date(),
                },
            ]);
        } catch {
            pushToast("Gọi AI Agent thất bại, vui lòng thử lại", "error");
        } finally {
            setLoadingChat(false);
        }
    }

    const completedRate = useMemo(() => {
        if (suggestedCourses.length === 0) {
            return 0;
        }
        const done = suggestedCourses.filter((row) => row.status === "Đã qua").length;
        return Math.round((done / suggestedCourses.length) * 100);
    }, [suggestedCourses]);

    return (
        <div className="space-y-5">
            <div className="flex items-center gap-2 text-[color:var(--brand)]">
                <ChevronRight className="h-5 w-5" />
                <h1 className="text-2xl font-bold">AI Agent</h1>
            </div>

            <div className="grid gap-4 xl:grid-cols-4">
                <Card>
                    <CardContent className="space-y-1 pt-5">
                        <p className="text-xs uppercase text-[color:var(--text-3)]">Trạng thái hệ thống</p>
                        <p className="text-xl font-bold">{health?.status === "ok" ? "Online" : "Checking"}</p>
                        <p className="text-xs text-[color:var(--text-3)]">{health ? `${health.provider} • ${health.model}` : "Đang lấy dữ liệu"}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="space-y-1 pt-5">
                        <p className="text-xs uppercase text-[color:var(--text-3)]">Lượt chat hôm nay</p>
                        <p className="text-xl font-bold">{messages.length}</p>
                        <p className="text-xs text-[color:var(--text-3)]">Đã ghi nhận hội thoại trong phiên</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="space-y-1 pt-5">
                        <p className="text-xs uppercase text-[color:var(--text-3)]">Lộ trình hiện tại</p>
                        <p className="text-xl font-bold">{completedRate}%</p>
                        <Progress value={completedRate} className="mt-2" />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="space-y-2 pt-5">
                        <p className="text-xs uppercase text-[color:var(--text-3)]">Tools khả dụng</p>
                        <div className="flex flex-wrap gap-1.5">
                            {tools.length === 0 ? <Badge>Đang tải</Badge> : tools.map((tool) => <Badge key={tool}>{tool}</Badge>)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bot className="h-5 w-5 text-[color:var(--brand)]" />
                            Trợ lý AI học tập
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4 h-[420px] space-y-3 overflow-y-auto rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-2)] p-3">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm md:max-w-[86%] ${message.role === "user"
                                            ? "ml-auto bg-[color:var(--brand)] text-[color:var(--brand-foreground)]"
                                            : "bg-[color:var(--surface-1)] text-[color:var(--text-1)]"
                                        }`}
                                >
                                    <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                                    <p className="mt-1 text-right text-[10px] opacity-70">{formatTime(message.createdAt)}</p>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleSubmitChat} className="flex flex-col gap-2 sm:flex-row">
                            <Input
                                value={chatInput}
                                onChange={(event) => setChatInput(event.target.value)}
                                placeholder="Ví dụ: Mình muốn học AI Engineer thì kỳ tới nên chọn môn nào?"
                            />
                            <Button type="submit" disabled={loadingChat}>
                                <Send className="mr-2 h-4 w-4" />
                                {loadingChat ? "Đang gửi" : "Gửi"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Route className="h-4 w-4 text-[color:var(--brand)]" />
                                Gợi ý tác vụ nhanh
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button variant="outline" className="w-full justify-start">Phân tích môn tiên quyết</Button>
                            <Button variant="outline" className="w-full justify-start">Đề xuất lộ trình 2 học kỳ</Button>
                            <Button variant="outline" className="w-full justify-start">Dự báo GPA nếu rớt 1 môn</Button>
                            <Button variant="outline" className="w-full justify-start">So sánh 2 định hướng nghề nghiệp</Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Activity className="h-4 w-4 text-[color:var(--brand)]" />
                                Mục tiêu học tập
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Textarea
                                placeholder="Mục tiêu ví dụ: Hoàn thành 18 tín chỉ, GPA >= 3.2, ưu tiên các môn liên quan AI/ML."
                                rows={7}
                            />
                            <Button className="w-full">Lưu mục tiêu cho AI theo dõi</Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="space-y-2 pt-5 text-sm">
                            <p className="flex items-center gap-2 font-semibold">
                                <GraduationCap className="h-4 w-4 text-[color:var(--brand)]" />
                                Gợi ý môn hiện tại
                            </p>
                            {suggestedCourses.map((course) => (
                                <div key={course.code} className="flex items-center justify-between rounded-lg border border-[color:var(--border)] px-3 py-2">
                                    <div>
                                        <p className="font-medium">{course.code}</p>
                                        <p className="text-xs text-[color:var(--text-3)]">{course.name}</p>
                                    </div>
                                    <Badge>{course.status}</Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
