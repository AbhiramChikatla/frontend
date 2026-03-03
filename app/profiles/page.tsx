"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Plus, Pencil, Trash2, Eye, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { DataTable, type Column } from "@/components/data-table";
import { SearchFilterPanel, type FilterField } from "@/components/search-filter-panel";
import { StatCard } from "@/components/stat-card";
import {
  profilesApi,
  type Profile,
  type CreateProfilePayload,
  type ProfileSearchParams,
} from "@/lib/api";
import { toast } from "sonner";

const filterFields: FilterField[] = [
  {
    key: "search",
    label: "Search (ID / Mobile No)",
    type: "text",
    placeholder: "e.g. 3 or 9876543210",
    className: "sm:col-span-2",
  },
];

export default function ProfilesPage() {
  const [params, setParams] = useState<ProfileSearchParams>({
    pageNo: 1,
    pageSize: 10,
    sortBy: "id",
    sortDir: "ASC",
  });
  const [filters, setFilters] = useState<Record<string, string>>({
    search: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [viewProfile, setViewProfile] = useState<Profile | null>(null);
  const [deleteProfile, setDeleteProfile] = useState<Profile | null>(null);

  // Form state
  const [bio, setBio] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [address, setAddress] = useState("");
  const [accountBalance, setAccountBalance] = useState("");

  const buildSearchParams = useCallback(
    (overrides?: Partial<ProfileSearchParams>): ProfileSearchParams => {
      const p = { ...params, ...overrides };
      return {
        ...p,
        search: filters.search || undefined,
      };
    },
    [params, filters]
  );

  const { data, error, isLoading, mutate } = useSWR(
    ["profiles", params, filters],
    () => profilesApi.getInPages(buildSearchParams()),
    { keepPreviousData: true }
  );

  const profiles = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  const handleSearch = () => {
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({ search: "" });
    setParams((p) => ({ ...p, pageNo: 1 }));
  };

  const handleSortChange = (sortBy: string, sortDir: "ASC" | "DESC") => {
    setParams((p) => ({ ...p, sortBy, sortDir, pageNo: 1 }));
  };

  const openForm = (profile?: Profile) => {
    if (profile) {
      setEditingProfile(profile);
      setBio(profile.bio);
      setMobileNo(profile.mobileNo);
      setAddress(profile.address);
      setAccountBalance(String(profile.accountBalance ?? ""));
    } else {
      setEditingProfile(null);
      setBio("");
      setMobileNo("");
      setAddress("");
      setAccountBalance("");
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateProfilePayload = {
      bio,
      mobileNo,
      address,
      accountBalance: accountBalance ? Number(accountBalance) : undefined,
    };

    try {
      if (editingProfile) {
        await profilesApi.update(editingProfile.id, payload);
        toast.success("Profile updated successfully");
      } else {
        await profilesApi.create(payload);
        toast.success("Profile created successfully");
      }
      setFormOpen(false);
      mutate();
    } catch {
      toast.error(editingProfile ? "Failed to update profile" : "Failed to create profile");
    }
  };

  const handleDelete = async () => {
    if (!deleteProfile) return;
    try {
      await profilesApi.delete(deleteProfile.id);
      toast.success("Profile deleted successfully");
      setDeleteProfile(null);
      mutate();
    } catch {
      toast.error("Failed to delete profile");
    }
  };

  const columns: Column<Profile>[] = [
    {
      header: "ID",
      accessorKey: "id",
      sortKey: "id",
      className: "w-16 font-mono text-xs",
    },
    {
      header: "Bio",
      sortKey: "bio",
      cell: (row) => (
        <span className="text-sm text-foreground line-clamp-1">{row.bio || "-"}</span>
      ),
    },
    {
      header: "Mobile No",
      sortKey: "mobileNo",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">{row.mobileNo}</span>
      ),
    },
    {
      header: "Address",
      sortKey: "address",
      cell: (row) => (
        <span className="text-sm text-muted-foreground">{row.address || "-"}</span>
      ),
    },
    {
      header: "Balance",
      cell: (row) => (
        <span className="font-mono text-sm text-foreground">
          {row.accountBalance != null
            ? row.accountBalance.toLocaleString("en-IN")
            : "-"}
        </span>
      ),
      className: "text-right",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Profiles"
        description="Manage student profiles with bio, contact, and balance details"
      >
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Profile
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Profiles"
          value={totalElements}
          icon={UserCircle}
        />
        <StatCard
          title="Current Page"
          value={`${params.pageNo} / ${totalPages}`}
          icon={UserCircle}
        />
        <StatCard
          title="Sort By"
          value={`${params.sortBy} (${params.sortDir})`}
          icon={UserCircle}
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
        data={profiles}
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
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewProfile(row)}
            >
              <Eye className="h-4 w-4" />
              <span className="sr-only">View</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => openForm(row)}>
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteProfile(row)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        )}
      />

      {error && (
        <p className="text-sm text-destructive">
          Failed to load profiles. Make sure the backend is running.
        </p>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editingProfile ? "Edit Profile" : "Add New Profile"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="bio" className="text-foreground">Bio</Label>
              <Input
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Full-stack developer"
                required
                className="bg-background border-border"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="mobileNo" className="text-foreground">Mobile No</Label>
                <Input
                  id="mobileNo"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                  placeholder="9876543210"
                  required
                  className="bg-background border-border"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="accountBalance" className="text-foreground">Balance</Label>
                <Input
                  id="accountBalance"
                  type="number"
                  value={accountBalance}
                  onChange={(e) => setAccountBalance(e.target.value)}
                  placeholder="5000"
                  className="bg-background border-border"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="address" className="text-foreground">Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Mumbai"
                required
                className="bg-background border-border"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="border-border"
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingProfile ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewProfile} onOpenChange={() => setViewProfile(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Profile Details</DialogTitle>
          </DialogHeader>
          {viewProfile && (
            <div className="grid grid-cols-2 gap-4">
              <DetailItem label="ID" value={String(viewProfile.id)} />
              <DetailItem label="Bio" value={viewProfile.bio || "-"} />
              <DetailItem label="Mobile No" value={viewProfile.mobileNo} />
              <DetailItem label="Address" value={viewProfile.address || "-"} />
              <DetailItem
                label="Balance"
                value={
                  viewProfile.accountBalance != null
                    ? viewProfile.accountBalance.toLocaleString("en-IN")
                    : "-"
                }
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteProfile}
        onOpenChange={() => setDeleteProfile(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Profile
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete profile #{deleteProfile?.id}? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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
