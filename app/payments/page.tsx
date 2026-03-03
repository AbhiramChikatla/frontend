"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Eye, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/page-header";
import { DataTable, type Column } from "@/components/data-table";
import { SearchFilterPanel, type FilterField } from "@/components/search-filter-panel";
import { StatCard } from "@/components/stat-card";
import {
  paymentsApi,
  type Payment,
  type PaymentSearchParams,
} from "@/lib/api";

const filterFields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Success", value: "SUCCESS" },
      { label: "Failed", value: "FAILED" },
      { label: "Refunded", value: "REFUNDED" },
    ],
  },
  { key: "minAmount", label: "Min Amount", type: "number", placeholder: "e.g. 100" },
  { key: "maxAmount", label: "Max Amount", type: "number", placeholder: "e.g. 10000" },
  { key: "startTime", label: "Start Date", type: "datetime-local" },
  { key: "endTime", label: "End Date", type: "datetime-local" },
];

export default function PaymentsPage() {
  const [params, setParams] = useState<PaymentSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "id",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    minAmount: "",
    maxAmount: "",
    startTime: "",
    endTime: "",
  });
  const [viewPayment, setViewPayment] = useState<Payment | null>(null);

  const buildSearchParams = useCallback(
    (overrides?: Partial<PaymentSearchParams>): PaymentSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        status: filters.status || undefined,
        minAmount: filters.minAmount ? Number(filters.minAmount) : undefined,
        maxAmount: filters.maxAmount ? Number(filters.maxAmount) : undefined,
        startTime: filters.startTime || undefined,
        endTime: filters.endTime || undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading } = useSWR(
    ["payments", params, filters],
    () => paymentsApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const payments = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ status: "", minAmount: "", maxAmount: "", startTime: "", endTime: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const columns: Column<Payment>[] = [
    {
      header: "ID",
      accessorKey: "id",
      sortKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Transaction",
      sortKey: "transactionId",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-medium text-foreground">
            {row.transactionId}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(row.paymentDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      ),
    },
    {
      header: "Student ID",
      sortKey: "studentId",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">#{row.studentId}</span>
      ),
      className: "w-24",
    },
    {
      header: "Course ID",
      sortKey: "courseId",
      cell: (row) => (
        <span className="font-mono text-sm text-muted-foreground">#{row.courseId}</span>
      ),
      className: "w-24",
    },
    {
      header: "Amount",
      sortKey: "amountPaid",
      cell: (row) => (
        <div className="flex flex-col items-end">
          <span className="font-mono text-sm font-medium text-foreground">
            {row.amountPaid.toLocaleString("en-IN")} {row.currency}
          </span>
          {row.currency !== "INR" && (
            <span className="text-xs text-muted-foreground">
              {row.convertedAmountInInr.toLocaleString("en-IN")} INR
            </span>
          )}
        </div>
      ),
      className: "text-right",
    },
    {
      header: "Status",
      sortKey: "status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="View and track all payment transactions"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Payments"
          value={totalElements}
          icon={CreditCard}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={CreditCard}
        />
        <StatCard
          title="Sort By"
          value={`${params.sortBy} (${params.sortDir})`}
          icon={CreditCard}
        />
      </div>

      <SearchFilterPanel
        fields={filterFields}
        values={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onClear={handleClearFilters}
      />

      <DataTable
        columns={columns}
        data={payments}
        page={params.pageNo ?? 1}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={params.pageSize ?? 10}
        onPageChange={(p) => setParams((prev) => ({ ...prev, pageNo: p }))}
        onPageSizeChange={(s) =>
          setParams((prev) => ({ ...prev, pageSize: s, pageNo: 1 }))
        }
        sortBy={params.sortBy}
        sortDir={params.sortDir}
        onSortChange={handleSortChange}
        loading={isLoading}
        actions={(row) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewPayment(row)}
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View</span>
          </Button>
        )}
      />

      {error && (
        <p className="text-sm text-destructive">
          Failed to load payments. Make sure the backend is running.
        </p>
      )}

      {/* View Dialog */}
      <Dialog
        open={!!viewPayment}
        onOpenChange={() => setViewPayment(null)}
      >
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Payment Details
            </DialogTitle>
          </DialogHeader>
          {viewPayment && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Transaction ID"
                  value={viewPayment.transactionId}
                />
                <DetailItem label="Status" value={viewPayment.status} />
                <DetailItem
                  label="Student ID"
                  value={`#${viewPayment.studentId}`}
                />
                <DetailItem
                  label="Course ID"
                  value={`#${viewPayment.courseId}`}
                />
                <DetailItem
                  label="Amount"
                  value={`${viewPayment.amountPaid.toLocaleString("en-IN")} ${viewPayment.currency}`}
                />
                <DetailItem
                  label="Amount (INR)"
                  value={`${viewPayment.convertedAmountInInr.toLocaleString("en-IN")} INR`}
                />
                <DetailItem
                  label="Date"
                  value={new Date(viewPayment.paymentDate).toLocaleString(
                    "en-IN"
                  )}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={`text-[10px] font-semibold border-0 ${
        status === "SUCCESS"
          ? "bg-success/15 text-success hover:bg-success/20"
          : status === "FAILED"
            ? "bg-destructive/15 text-destructive hover:bg-destructive/20"
            : "bg-warning/15 text-warning-foreground hover:bg-warning/20"
      }`}
    >
      {status}
    </Badge>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}
