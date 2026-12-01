"use client";

import { useState } from "react";
import type { AccountStatus, UserRole } from "@/types";

export interface SafeUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export function AdminUsersClient({
  initialUsers,
  currentAdminEmail,
}: {
  initialUsers: SafeUserRow[];
  currentAdminEmail: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function toggleStatus(user: SafeUserRow) {
    setError("");
    setBusyId(user.id);
    const nextStatus: AccountStatus =
      user.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update user.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CCBD]/60">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-[#171917]">
                  {u.name || "—"}
                </td>
                <td className="px-4 py-3 text-[#514B43]">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]">
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#514B43]">
                  {u.emailVerified ? "Verified" : "Pending"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                      u.status === "ACTIVE"
                        ? "bg-[#2C5E3B]/10 text-[#2C5E3B]"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#82786D]">
                  {u.lastLoginAt
                    ? new Date(u.lastLoginAt).toLocaleDateString()
                    : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.email !== currentAdminEmail && (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => toggleStatus(u)}
                      className="border border-[#D8CCBD] px-3 py-1 text-[11px] font-medium text-[#1D211F] hover:border-[#A67C52] cursor-pointer"
                    >
                      {u.status === "ACTIVE" ? "Disable" : "Enable"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
