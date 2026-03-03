"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Student, CreateStudentPayload } from "@/lib/api";

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSubmit: (data: CreateStudentPayload) => void;
}

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
  onSubmit,
}: StudentFormDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [address, setAddress] = useState("");
  const [accountBalance, setAccountBalance] = useState("");

  useEffect(() => {
    if (student) {
      setName(student.name);
      setEmail(student.email);
      setAge(String(student.age));
      setBio(student.profile?.bio ?? "");
      setMobileNo(student.profile?.mobileNo ?? "");
      setAddress(student.profile?.address ?? "");
      setAccountBalance(String(student.profile?.accountBalance ?? ""));
    } else {
      setName("");
      setEmail("");
      setAge("");
      setBio("");
      setMobileNo("");
      setAddress("");
      setAccountBalance("");
    }
  }, [student, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      email,
      age: Number(age),
      profileDto: {
        bio,
        mobileNo,
        address,
        accountBalance: accountBalance ? Number(accountBalance) : undefined,
      },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {student ? "Edit Student" : "Add New Student"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name" className="text-foreground">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student name"
                required
                className="bg-background border-border"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@email.com"
                required
                className="bg-background border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="age" className="text-foreground">Age</Label>
              <Input
                id="age"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="21"
                required
                className="bg-background border-border"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="mobileNo" className="text-foreground">Mobile No</Label>
              <Input
                id="mobileNo"
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
                placeholder="9876543210"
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
              placeholder="City"
              className="bg-background border-border"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="bio" className="text-foreground">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about this student..."
              rows={2}
              className="bg-background border-border resize-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="balance" className="text-foreground">Account Balance</Label>
            <Input
              id="balance"
              type="number"
              value={accountBalance}
              onChange={(e) => setAccountBalance(e.target.value)}
              placeholder="0"
              className="bg-background border-border"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button type="submit">{student ? "Update" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
