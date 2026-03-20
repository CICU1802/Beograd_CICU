"use client";

import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

type TabItem = {
    id: string;
    label: string;
    content: ReactNode;
};

type TabsProps = {
    items: TabItem[];
    defaultTabId?: string;
};

export function Tabs({ items, defaultTabId }: TabsProps) {
    const initialId = defaultTabId ?? items[0]?.id;
    const [activeId, setActiveId] = useState(initialId);
    const activeTab = items.find((item) => item.id === activeId) ?? items[0];

    return (
        <div className="space-y-4">
            <div className="inline-flex rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-1)] p-1">
                {items.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveId(item.id)}
                        className={cn(
                            "rounded-lg px-3 py-2 text-sm font-medium transition",
                            item.id === activeId
                                ? "bg-[color:var(--brand-soft)] text-[color:var(--brand)]"
                                : "text-[color:var(--text-2)] hover:text-[color:var(--text-1)]",
                        )}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div>{activeTab?.content}</div>
        </div>
    );
}
