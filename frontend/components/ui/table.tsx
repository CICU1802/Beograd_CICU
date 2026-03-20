"use client";

import { useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpZA, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Column<T> = {
    key: keyof T;
    label: string;
    sortable?: boolean;
};

type DataTableProps<T extends Record<string, string | number>> = {
    title: string;
    columns: Column<T>[];
    rows: T[];
    filterKey: keyof T;
    filterOptions: string[];
};

const PAGE_SIZE = 5;

export function DataTable<T extends Record<string, string | number>>({
    title,
    columns,
    rows,
    filterKey,
    filterOptions,
}: DataTableProps<T>) {
    const [query, setQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [sortKey, setSortKey] = useState<keyof T>(columns[0].key);
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [page, setPage] = useState(1);

    const filteredRows = useMemo(() => {
        const lowered = query.toLowerCase();
        return rows.filter((row) => {
            const searchMatch = Object.values(row).some((value) =>
                value.toString().toLowerCase().includes(lowered),
            );
            const filterMatch =
                activeFilter === "all" || row[filterKey].toString().toLowerCase() === activeFilter;
            return searchMatch && filterMatch;
        });
    }, [activeFilter, filterKey, query, rows]);

    const sortedRows = useMemo(() => {
        return [...filteredRows].sort((a, b) => {
            const left = a[sortKey];
            const right = b[sortKey];
            const compare = left.toString().localeCompare(right.toString(), "vi");
            return sortDirection === "asc" ? compare : -compare;
        });
    }, [filteredRows, sortDirection, sortKey]);

    const pageCount = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
    const currentRows = sortedRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function handleSort(key: keyof T) {
        if (sortKey === key) {
            setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
            return;
        }
        setSortKey(key);
        setSortDirection("asc");
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <h3 className="text-lg font-semibold text-[color:var(--text-1)]">{title}</h3>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[color:var(--text-3)]" />
                        <Input
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setPage(1);
                            }}
                            className="w-full pl-9 sm:w-64"
                            placeholder="Tìm kiếm..."
                        />
                    </div>
                    <Select
                        value={activeFilter}
                        onChange={(event) => {
                            setActiveFilter(event.target.value);
                            setPage(1);
                        }}
                        className="sm:w-48"
                    >
                        <option value="all">Tất cả</option>
                        {filterOptions.map((option) => (
                            <option key={option} value={option.toLowerCase()}>
                                {option}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[color:var(--border)]">
                <table className="min-w-full divide-y divide-[color:var(--border)]">
                    <thead className="bg-[color:var(--surface-2)]">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.label}
                                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[color:var(--text-2)]"
                                >
                                    {column.sortable ? (
                                        <button
                                            onClick={() => handleSort(column.key)}
                                            className="inline-flex items-center gap-1"
                                        >
                                            {column.label}
                                            {sortKey === column.key && sortDirection === "asc" ? (
                                                <ArrowDownAZ className="h-3.5 w-3.5" />
                                            ) : (
                                                <ArrowUpZA className="h-3.5 w-3.5" />
                                            )}
                                        </button>
                                    ) : (
                                        column.label
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[color:var(--border)] bg-[color:var(--surface-1)]">
                        {currentRows.map((row, index) => (
                            <tr key={`${index}-${Object.values(row).join("-")}`} className="hover:bg-[color:var(--surface-2)]">
                                {columns.map((column) => (
                                    <td key={String(column.key)} className="px-4 py-3 text-sm text-[color:var(--text-1)]">
                                        {row[column.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {currentRows.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-[color:var(--text-3)]">
                                    Không có dữ liệu phù hợp
                                </td>
                            </tr>
                        ) : null}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between">
                <p className="text-xs text-[color:var(--text-3)]">
                    Trang {page}/{pageCount}
                </p>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                        disabled={page === 1}
                    >
                        Trước
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((prev) => Math.min(pageCount, prev + 1))}
                        disabled={page === pageCount}
                    >
                        Sau
                    </Button>
                </div>
            </div>
        </div>
    );
}
