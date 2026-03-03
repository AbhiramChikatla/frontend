"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, Loader2 } from "lucide-react";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  /** The key used for server-side sorting (if different from accessorKey) */
  sortKey?: string;
  cell?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  page?: number;
  totalPages?: number;
  totalElements?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  sortBy?: string;
  sortDir?: "ASC" | "DESC";
  onSortChange?: (sortBy: string, sortDir: "ASC" | "DESC") => void;
  actions?: (row: T) => React.ReactNode;
  loading?: boolean;
}

export function DataTable<T extends { id: number | string }>({
  columns,
  data,
  page = 1,
  totalPages = 1,
  totalElements,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  sortBy,
  sortDir,
  onSortChange,
  actions,
  loading = false,
}: DataTableProps<T>) {
  const handleSort = (key: string) => {
    if (!onSortChange) return;
    if (sortBy === key) {
      onSortChange(key, sortDir === "ASC" ? "DESC" : "ASC");
    } else {
      onSortChange(key, "ASC");
    }
  };

  const getSortIcon = (key: string) => {
    if (sortBy !== key) return <ArrowUpDown className="ml-1 h-3 w-3 text-muted-foreground/50" />;
    return sortDir === "ASC" ? (
      <ArrowUp className="ml-1 h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="ml-1 h-3 w-3 text-primary" />
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {columns.map((col) => {
                const sortable = col.sortKey || (col.accessorKey && onSortChange);
                const key = col.sortKey ?? String(col.accessorKey ?? "");
                return (
                  <TableHead
                    key={String(col.accessorKey ?? col.header)}
                    className={`text-xs font-semibold uppercase tracking-wider text-muted-foreground ${sortable ? "cursor-pointer select-none hover:text-foreground transition-colors" : ""} ${col.className ?? ""}`}
                    onClick={sortable ? () => handleSort(key) : undefined}
                  >
                    <span className="inline-flex items-center">
                      {col.header}
                      {sortable && getSortIcon(key)}
                    </span>
                  </TableHead>
                );
              })}
              {actions && (
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="h-32 text-center"
                >
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Loading...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="h-32 text-center text-muted-foreground"
                >
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={String(row.id)} className="bg-card hover:bg-muted/30">
                  {columns.map((col) => (
                    <TableCell
                      key={String(col.accessorKey ?? col.header)}
                      className={col.className ?? ""}
                    >
                      {col.cell
                        ? col.cell(row)
                        : col.accessorKey
                          ? String(
                              (row as Record<string, unknown>)[
                                String(col.accessorKey)
                              ] ?? ""
                            )
                          : ""}
                    </TableCell>
                  ))}
                  {actions && (
                    <TableCell className="text-right">{actions(row)}</TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {totalElements !== undefined && (
            <p className="text-sm text-muted-foreground">
              {totalElements} total record{totalElements !== 1 ? "s" : ""}
            </p>
          )}
          {onPageSizeChange && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rows:</span>
              <Select
                value={String(pageSize)}
                onValueChange={(val) => onPageSizeChange(Number(val))}
              >
                <SelectTrigger className="h-8 w-[70px] border-border bg-card text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 10, 15, 20, 50].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        {totalPages > 0 && (
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              className="h-8 w-8 p-0 border-border"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
              className="h-8 w-8 p-0 border-border"
            >
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Next</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
