"""
agent.py
========
Agent tối ưu lộ trình học tập truy xuất trực tiếp từ Neo4j Knowledge Graph.
Dùng llm7.io / Groq — OpenAI-compatible free API.

Chạy terminal : python agent.py
Chạy API      : uvicorn agent:app --reload --port 8000
"""

import os
import json
import time
import random
import hashlib
from typing import Any
from dotenv import load_dotenv

load_dotenv()

from openai import OpenAI

from neo4j_tools import (
    get_learning_path,
    check_prerequisites,
    optimize_semester_plan,
    get_program_overview,
    get_course_details,
    get_job_opportunities,
    close_driver,
)

# ── Config ────────────────────────────────────────────────────────────────────
LLM_BASE_URL = os.environ.get("LLM_BASE_URL", "https://api.groq.com/openai/v1")
LLM_API_KEY  = os.environ.get("LLM_API_KEY",  "")           # lấy tại console.groq.com
LLM_MODEL    = os.environ.get("LLM_MODEL",    "llama-3.3-70b-versatile")

TOOL_FUNCTIONS = {
    "get_learning_path":      get_learning_path,
    "check_prerequisites":    check_prerequisites,
    "optimize_semester_plan": optimize_semester_plan,
    "get_program_overview":   get_program_overview,
    "get_course_details":     get_course_details,
    "get_job_opportunities":  get_job_opportunities,
}

SYSTEM_PROMPT = """Bạn là trợ lý tư vấn học tập thông minh của trường HCMUE -
Khoa Công nghệ thông tin. Bạn có khả năng truy cập Knowledge Graph chương trình
đào tạo để:
1. Gợi ý lộ trình học phù hợp với mục tiêu nghề nghiệp của sinh viên
2. Kiểm tra điều kiện tiên quyết trước khi đăng ký môn học
3. Lên kế hoạch học tập tối ưu theo số tín chỉ mong muốn
4. Cung cấp thông tin tổng quan về chương trình học
5. Tra cứu thông tin chi tiết của từng môn học cụ thể
6. Tư vấn về các cơ hội việc làm sau khi tốt nghiệp

Hãy luôn trả lời bằng tiếng Việt, thân thiện và dễ hiểu.
Dùng tool để lấy dữ liệu thực từ hệ thống Knowledge Graph (Neo4j) trước khi trả lời.
Nếu thiếu thông tin (ví dụ danh sách môn đã học), hãy hỏi lại người dùng."""

# ── Tool schema (OpenAI format) ───────────────────────────────────────────────
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "get_learning_path",
            "description": (
                "Gợi ý lộ trình học tập theo mục tiêu nghề nghiệp. "
                "Dùng khi người dùng muốn trở thành lập trình viên, kỹ sư AI, "
                "quản trị mạng, v.v."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "goal": {
                        "type": "string",
                        "description": "Mục tiêu nghề nghiệp, ví dụ: 'lập trình viên', 'AI', 'mạng'",
                    }
                },
                "required": ["goal"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "check_prerequisites",
            "description": (
                "Kiểm tra điều kiện tiên quyết của một môn học. "
                "Dùng khi hỏi có thể đăng ký môn X không, cần học gì trước môn X."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "course_id": {
                        "type": "string",
                        "description": "Mã môn học, ví dụ: 'COMP1001'",
                    },
                    "completed_courses": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Danh sách mã các môn đã hoàn thành",
                    },
                },
                "required": ["course_id"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "optimize_semester_plan",
            "description": (
                "Tối ưu kế hoạch học các môn còn lại theo số tín chỉ mỗi học kỳ. "
                "Dùng khi muốn sắp xếp lịch học dựa trên môn đã hoàn thành."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "completed_courses": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Danh sách mã các môn đã hoàn thành",
                    },
                    "target_credits_per_semester": {
                        "type": "integer",
                        "description": "Số tín chỉ mục tiêu mỗi học kỳ (mặc định 18)",
                    },
                    "max_credits_per_semester": {
                        "type": "integer",
                        "description": "Số tín chỉ tối đa mỗi học kỳ (mặc định 21)",
                    },
                },
                "required": ["completed_courses"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_program_overview",
            "description": (
                "Lấy thông tin tổng quan về chương trình đào tạo "
                "(tổng số tín chỉ, thời gian học, mã ngành)."
            ),
            "parameters": {
                "type": "object",
                "properties": {},
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_course_details",
            "description": (
                "Tra cứu chi tiết một môn học cụ thể (tín chỉ, học kỳ, điều kiện tiên quyết, phân loại)."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "course_name": {
                        "type": "string",
                        "description": "Tên hoặc mã môn học (VD: Lập trình Python, COMP1001)"
                    }
                },
                "required": ["course_name"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_job_opportunities",
            "description": (
                "Lấy danh sách các cơ hội nghề nghiệp và vị trí việc làm sau khi tốt nghiệp."
            ),
            "parameters": {
                "type": "object",
                "properties": {},
            },
        },
    },
]


# ╔══════════════════════════════════════════════════════════════════════════════╗
# ║  LEARNING PATH AGENT                                                        ║
# ╚══════════════════════════════════════════════════════════════════════════════╝

class LearningPathAgent:

    def __init__(self):
        self.client  = OpenAI(base_url=LLM_BASE_URL, api_key=LLM_API_KEY)
        self.history = [{"role": "system", "content": SYSTEM_PROMPT}]
        print(f"✓ LearningPathAgent sẵn sàng ({LLM_MODEL} via Groq)")

    def _execute_tool(self, tool_name: str, tool_args: dict) -> str:
        fn = TOOL_FUNCTIONS.get(tool_name)
        if not fn:
            return json.dumps({"error": f"Tool '{tool_name}' không tồn tại"})
        try:
            return json.dumps(fn(**tool_args), ensure_ascii=False, indent=2)
        except Exception as e:
            return json.dumps({"error": str(e)})

    def chat(self, user_message: str) -> str:
        self.history.append({"role": "user", "content": user_message})

        # Vòng lặp agentic
        while True:
            # Retry khi bị rate limit
            for attempt in range(3):
                try:
                    response = self.client.chat.completions.create(
                        model=LLM_MODEL,
                        messages=self.history,
                        tools=TOOLS,
                        tool_choice="auto",
                        temperature=0.2,
                    )
                    break
                except Exception as e:
                    if "429" in str(e) and attempt < 2:
                        wait = 15 * (attempt + 1)
                        print(f"   ⏳ Rate limit, chờ {wait}s...")
                        time.sleep(wait)
                    else:
                        raise

            msg        = response.choices[0].message
            tool_calls = msg.tool_calls

            if not tool_calls:
                # Câu trả lời cuối
                self.history.append({"role": "assistant", "content": msg.content})
                return msg.content or ""

            # Lưu assistant turn
            self.history.append(msg)

            # Thực thi từng tool
            for tc in tool_calls:
                tool_name = tc.function.name
                tool_args = json.loads(tc.function.arguments)
                print(f"   🔧 Tool: {tool_name}({list(tool_args.keys())})")

                result = self._execute_tool(tool_name, tool_args)
                self.history.append({
                    "role":         "tool",
                    "tool_call_id": tc.id,
                    "content":      result,
                })

    def reset(self):
        self.history = [{"role": "system", "content": SYSTEM_PROMPT}]
        print("✓ Đã reset lịch sử hội thoại")


# ╔══════════════════════════════════════════════════════════════════════════════╗
# ║  TERMINAL CHAT                                                              ║
# ╚══════════════════════════════════════════════════════════════════════════════╝

def run_terminal():
    print("\n" + "=" * 60)
    print("  TRỢ LÝ TƯ VẤN HỌC TẬP — HCMUE CNTT (NEO4J KG)")
    print("  Gõ 'quit' để thoát | 'reset' để bắt đầu lại")
    print("=" * 60)

    agent = LearningPathAgent()

    print("\nXin chào! Tôi có thể giúp bạn:")
    print("  • Gợi ý lộ trình học theo mục tiêu nghề nghiệp")
    print("  • Kiểm tra điều kiện tiên quyết môn học")
    print("  • Lên kế hoạch học tập tối ưu")
    print("  • Trả lời câu hỏi về chương trình đào tạo, việc làm, v.v.\n")

    while True:
        try:
            user_input = input("Bạn: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n👋 Tạm biệt!")
            break

        if not user_input:
            continue
        if user_input.lower() == "quit":
            print("👋 Tạm biệt!")
            break
        if user_input.lower() == "reset":
            agent.reset()
            continue

        print("Agent: ", end="", flush=True)
        try:
            print(agent.chat(user_input))
        except Exception as e:
            print(f"❌ Lỗi: {e}")
        print()

    close_driver()


# ╔══════════════════════════════════════════════════════════════════════════════╗
# ║  FASTAPI                                                                    ║
# ╚══════════════════════════════════════════════════════════════════════════════╝

try:
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
    from import_data import COURSES, JOB_POSITIONS, PROGRAM_INFO, PREREQUISITES, SEMESTERS

    app = FastAPI(
        title="Learning Path Agent API",
        description="API tư vấn lộ trình học tập HCMUE CNTT (Dùng Knowledge Graph)",
        version="2.0.0",
    )
    app.add_middleware(CORSMiddleware, allow_origins=["*"],
                       allow_methods=["*"], allow_headers=["*"])

    _sessions: dict[str, LearningPathAgent] = {}

    class ChatRequest(BaseModel):
        session_id: str = "default"
        message:    str

    class ChatResponse(BaseModel):
        session_id: str
        message:    str
        response:   str

    def _session_rng(session_id: str | None, scope: str) -> random.Random:
        session_key = session_id or "default"
        seed_text = f"{session_key}:{scope}"
        seed = int(hashlib.sha256(seed_text.encode("utf-8")).hexdigest(), 16) % (2 ** 32)
        return random.Random(seed)

    def _normalize_target_semester(target_semester: int | None) -> int:
        max_semester = max((int(semester["number"]) for semester in SEMESTERS.values()), default=8)
        if target_semester is None:
            return min(2, max_semester)
        return max(1, min(int(target_semester), max_semester))

    def _prerequisite_index() -> dict[str, set[str]]:
        mapping: dict[str, set[str]] = {}
        for item in PREREQUISITES:
            course = item.get("course")
            prerequisite = item.get("prerequisite")
            if not course or not prerequisite:
                continue
            if course not in COURSES or prerequisite not in COURSES:
                continue
            mapping.setdefault(course, set()).add(prerequisite)
        return mapping

    _PREREQ_MAP = _prerequisite_index()

    def _is_course_eligible(course_id: str, completed: set[str]) -> bool:
        required = _PREREQ_MAP.get(course_id, set())
        return required.issubset(completed)

    def _deterministic_score(course_id: str, session_id: str | None) -> float:
        rng = _session_rng(session_id, f"score:{course_id}")
        base = rng.uniform(4.1, 9.4)
        if rng.random() < 0.1:
            return round(rng.uniform(3.4, 3.9), 1)
        if rng.random() < 0.12:
            return round(rng.uniform(8.7, 9.6), 1)
        return round(min(9.4, base), 1)

    def _to_score4(score10: float) -> float:
        if score10 >= 8.5:
            return 4.0
        if score10 >= 8.0:
            return 3.5
        if score10 >= 7.0:
            return 3.0
        if score10 >= 6.5:
            return 2.5
        if score10 >= 5.5:
            return 2.0
        if score10 >= 5.0:
            return 1.5
        if score10 >= 4.0:
            return 1.0
        return 0.0

    def _to_letter(score4: float) -> str:
        if score4 == 4.0:
            return "A"
        if score4 == 3.5:
            return "B+"
        if score4 == 3.0:
            return "B"
        if score4 == 2.5:
            return "C+"
        if score4 == 2.0:
            return "C"
        if score4 == 1.5:
            return "D+"
        if score4 == 1.0:
            return "D"
        return "F"

    def _build_grade_rows(session_id: str | None, target_semester: int | None = None) -> list[dict[str, Any]]:
        normalized_target = _normalize_target_semester(target_semester)
        rng = _session_rng(session_id, f"grade-plan:{normalized_target}")
        rows: list[dict[str, Any]] = []
        sorted_semesters = sorted(SEMESTERS.values(), key=lambda sem: sem["number"])

        semester_by_code: dict[str, int] = {}
        for semester in sorted_semesters:
            semester_number = int(semester["number"])
            if semester_number > normalized_target:
                continue
            for course_id in semester["courses"]:
                if course_id in COURSES:
                    semester_by_code.setdefault(course_id, semester_number)

        completed: set[str] = set()
        hk1_courses = [
            course_id
            for course_id, semester_number in semester_by_code.items()
            if semester_number == 1
        ]

        if hk1_courses:
            minimum_hk1 = max(3, int(len(hk1_courses) * 0.6))
            take_hk1 = rng.randint(minimum_hk1, len(hk1_courses))
            for course_id in rng.sample(hk1_courses, take_hk1):
                course = COURSES[course_id]
                score10 = _deterministic_score(course_id, session_id)
                score4 = _to_score4(score10)
                rows.append({
                    "semester": "HK01",
                    "code": course_id,
                    "course": course["name"],
                    "credit": course["credits"],
                    "score10": score10,
                    "score4": score4,
                    "letter": _to_letter(score4),
                    "status": "Đạt" if score10 >= 4.0 else "Chưa đạt",
                })
                completed.add(course_id)

        for semester_number in range(2, normalized_target + 1):
            remaining = [code for code in semester_by_code if code not in completed and code not in hk1_courses]
            eligible = [code for code in remaining if _is_course_eligible(code, completed)]

            if not eligible:
                continue

            max_take = min(len(eligible), 8)
            min_take = 1 if max_take <= 3 else 3
            take_count = rng.randint(min_take, max_take)

            for course_id in rng.sample(eligible, take_count):
                course = COURSES[course_id]
                score10 = _deterministic_score(course_id, session_id)
                score4 = _to_score4(score10)
                rows.append({
                    "semester": f"HK{semester_number:02d}",
                    "code": course_id,
                    "course": course["name"],
                    "credit": course["credits"],
                    "score10": score10,
                    "score4": score4,
                    "letter": _to_letter(score4),
                    "status": "Đạt" if score10 >= 4.0 else "Chưa đạt",
                })
                completed.add(course_id)

            if len(rows) >= 36:
                break

        rows.sort(key=lambda row: (row["semester"], row["code"]))
        return rows

    def _grade_summary(rows: list[dict[str, Any]]) -> dict[str, Any]:
        total_credits = sum(int(row["credit"]) for row in rows)
        passed_credits = sum(int(row["credit"]) for row in rows if row["status"] == "Đạt")
        avg10 = round(sum(float(row["score10"]) for row in rows) / max(len(rows), 1), 2)
        avg4 = round(sum(float(row["score4"]) for row in rows) / max(len(rows), 1), 2)

        ranking = "Xuất sắc" if avg4 >= 3.6 else "Giỏi" if avg4 >= 3.2 else "Khá" if avg4 >= 2.5 else "Trung bình"
        return {
            "totalCredits": total_credits,
            "passedCredits": passed_credits,
            "avg10": avg10,
            "avg4": avg4,
            "ranking": ranking,
        }

    def _build_curriculum_rows() -> list[dict[str, Any]]:
        rows: list[dict[str, Any]] = []
        sorted_semesters = sorted(SEMESTERS.values(), key=lambda sem: sem["number"])
        for semester in sorted_semesters:
            semester_label = f"HK{semester['number']}"
            for course_id in semester["courses"]:
                course = COURSES.get(course_id)
                if not course:
                    continue
                rows.append({
                    "semester": semester_label,
                    "code": course_id,
                    "course": course["name"],
                    "credit": course["credits"],
                    "department": course["department"],
                    "isElective": course["is_elective"],
                    "category": course["category"],
                })
        return rows

    def _build_schedule_rows(session_id: str | None, target_semester: int | None = None) -> list[dict[str, Any]]:
        normalized_target = _normalize_target_semester(target_semester)
        rng = _session_rng(session_id, "schedule")
        days = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]
        slots = ["07:20-10:50", "09:10-11:40", "13:00-16:30", "18:00-20:30"]
        rows: list[dict[str, Any]] = []

        grade_rows = _build_grade_rows(session_id, normalized_target)
        latest_semester_label = f"HK{normalized_target:02d}"
        source_codes = [row["code"] for row in grade_rows if row["semester"] == latest_semester_label]
        if not source_codes:
            source_codes = [row["code"] for row in grade_rows][-8:]
        source_courses = source_codes[:8]

        for index, course_id in enumerate(source_courses):
            course = COURSES[course_id]
            rows.append({
                "day": days[index % len(days)],
                "period": slots[index % len(slots)],
                "code": course_id,
                "course": course["name"],
                "room": f"{rng.choice(['A', 'B', 'C'])}.{rng.randint(100, 420)}",
                "lecturer": "GV phụ trách theo phân công khoa",
            })
        return rows

    @app.post("/chat", response_model=ChatResponse)
    async def chat_endpoint(req: ChatRequest):
        if req.session_id not in _sessions:
            _sessions[req.session_id] = LearningPathAgent()
        try:
            resp = _sessions[req.session_id].chat(req.message)
            return ChatResponse(session_id=req.session_id,
                                message=req.message, response=resp)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.delete("/chat/{session_id}")
    async def reset_session(session_id: str):
        if session_id in _sessions:
            _sessions[session_id].reset()
        return {"status": "ok", "session_id": session_id}

    @app.get("/health")
    async def health():
        return {"status": "ok", "model": LLM_MODEL, "provider": "groq"}

    @app.get("/tools")
    async def list_tools():
        return {"tools": list(TOOL_FUNCTIONS.keys())}

    @app.get("/lms/student-info")
    async def student_info(session_id: str | None = None, target_semester: int | None = None):
        normalized_target = _normalize_target_semester(target_semester)
        rng = _session_rng(session_id, "student")
        summary = _grade_summary(_build_grade_rows(session_id, normalized_target))

        fake_names = [
            "Nguyễn Minh An",
            "Trần Gia Huy",
            "Lê Khánh Linh",
            "Phạm Quốc Bảo",
            "Đặng Hoài Thương",
            "Vũ Nhật Nam",
        ]
        student_name = rng.choice(fake_names)
        student_code = f"SV-{rng.randint(2400, 2599)}-{rng.randint(1000, 9999)}"
        phone_masked = f"09{rng.randint(10, 99)} xxx xxx"
        profile = {
            "studentId": student_code,
            "fullName": student_name,
            "cohort": "Khóa 50 (2024)",
            "major": PROGRAM_INFO["program_name"],
            "status": "Còn học",
            "avatarInitials": "".join(part[0] for part in student_name.split()[:2]).upper(),
            "privacyNotice": "Dữ liệu đã được ẩn danh và mô phỏng từ nguồn import_data.py để bảo mật.",
        }

        personal_info = [
            ["Mã sinh viên", profile["studentId"]],
            ["Họ tên", profile["fullName"]],
            ["Trạng thái", profile["status"]],
            ["Ngành", profile["major"]],
            ["Khóa", profile["cohort"]],
        ]
        contact_info = [
            ["Email sinh viên", f"student{rng.randint(1000, 9999)}@hcmue.edu.vn"],
            ["Số điện thoại", phone_masked],
            ["Địa chỉ", "Thông tin đã ẩn danh"],
            ["Liên hệ khẩn", "Thông tin đã ẩn danh"],
        ]
        course_info = [
            ["Chương trình", PROGRAM_INFO["program_name"]],
            ["Bậc đào tạo", PROGRAM_INFO["degree_level"]],
            ["Hình thức", PROGRAM_INFO["training_form"]],
            ["Tổng tín chỉ", str(PROGRAM_INFO["total_credits"])],
            ["Niên khóa", f"{PROGRAM_INFO['year']} - {int(PROGRAM_INFO['year']) + 4}"],
        ]

        completed = summary["passedCredits"]
        total = summary["totalCredits"]
        pending = max(total - completed, 0)

        return {
            "profile": profile,
            "personalInfo": personal_info,
            "contactInfo": contact_info,
            "courseInfo": course_info,
            "creditStats": {
                "completed": completed,
                "pending": pending,
                "total": total,
            },
            "gpaTrend": [
                {
                    "semester": f"HK{semester_number}",
                    "value": summary["avg4"] if semester_number == normalized_target else round(rng.uniform(2.1, 3.2), 2),
                }
                for semester_number in range(1, normalized_target + 1)
            ],
            "accountStatus": "Đang hoạt động",
        }

    @app.get("/lms/study-progress")
    async def study_progress(session_id: str | None = None, target_semester: int | None = None):
        normalized_target = _normalize_target_semester(target_semester)
        rows = _build_grade_rows(session_id, normalized_target)
        summary = _grade_summary(rows)
        return {
            "academicYear": "2025-2026",
            "semester": f"Học kỳ {normalized_target}",
            "summary": summary,
            "rows": rows,
        }

    @app.get("/lms/curriculum")
    async def curriculum(session_id: str | None = None):
        rows = _build_curriculum_rows()
        elective_rows = [row for row in rows if row["isElective"]][:10]
        return {
            "program": {
                "name": PROGRAM_INFO["program_name"],
                "code": PROGRAM_INFO["program_code"],
                "totalCredits": PROGRAM_INFO["total_credits"],
            },
            "rows": rows,
            "electiveRows": elective_rows,
            "notes": [
                "Mọi dữ liệu hiển thị được nạp từ nguồn backend import_data.py.",
                "Môn tự chọn cần tích lũy đúng số tín chỉ theo từng nhóm.",
                "Học phần có quan hệ tiên quyết cần hoàn thành trước khi đăng ký môn nâng cao.",
            ],
        }

    @app.get("/lms/schedule")
    async def schedule(session_id: str | None = None, target_semester: int | None = None):
        normalized_target = _normalize_target_semester(target_semester)
        return {
            "academicYear": "2025-2026",
            "semester": f"Học kỳ {normalized_target}",
            "weekRange": "Tuần hiện tại",
            "events": _build_schedule_rows(session_id, normalized_target),
        }

    @app.get("/lms/results")
    async def results(session_id: str | None = None, target_semester: int | None = None):
        normalized_target = _normalize_target_semester(target_semester)
        rows = _build_grade_rows(session_id, normalized_target)
        return {
            "rows": rows,
            "summary": _grade_summary(rows),
            "privacyNotice": "Điểm số hiển thị là dữ liệu mô phỏng ẩn danh, không phải dữ liệu cá nhân thực tế.",
            "prerequisiteCount": len(PREREQUISITES),
            "jobPositions": [position["name"] for position in JOB_POSITIONS[:5]],
            "targetSemester": normalized_target,
        }

except ImportError:
    app = None


if __name__ == "__main__":
    run_terminal()