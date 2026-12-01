"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";

export function AdminInviteClient({
  admins,
  invitations,
}: {
  admins: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
  }>;
  invitations: Array<{
    id: string;
    email: string;
    role: string;
    expiresAt: string;
  }>;
}) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"PRODUCT_ADMIN" | "SUPER_ADMIN">(
    "PRODUCT_ADMIN"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inviteLink, setInviteLink] = useState("");

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInviteLink("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send invitation.");
        return;
      }
      setFirstName("");
      setLastName("");
      setEmail("");
      setInviteLink(data.inviteUrl || "");
      router.refresh();
    } catch {
      setError("Network error while inviting admin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleInvite}
        className="border border-[#D8CCBD] bg-[#FBF9F5] p-6"
      >
        <p className="eyebrow-label">SECURE INVITATION</p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171917]">
          Invite Studio Administrator
        </h2>
        <p className="mt-1 text-xs text-[#514B43]">
          No password is created or emailed in plaintext. The invited admin sets
          their own password via a 48-hour cryptographic link.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="First Name *"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm focus:border-[#A67C52] focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Last Name *"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm focus:border-[#A67C52] focus:outline-none"
          />
          <input
            type="email"
            required
            placeholder="Admin Email *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm focus:border-[#A67C52] focus:outline-none"
          />
          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as "PRODUCT_ADMIN" | "SUPER_ADMIN")
            }
            className="border border-[#D8CCBD] bg-white px-4 py-2.5 text-sm focus:border-[#A67C52] focus:outline-none"
          >
            <option value="PRODUCT_ADMIN">
              PRODUCT_ADMIN (Product Creation Only)
            </option>
            <option value="SUPER_ADMIN">SUPER_ADMIN (Full Access)</option>
          </select>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        {inviteLink && (
          <div className="mt-4 border border-[#A67C52] bg-[#F4EEE5] p-3 text-xs text-[#171917]">
            <p className="font-medium">Invitation Email Dispatched.</p>
            <p className="mt-1 break-all text-[#514B43]">
              Setup Link: {inviteLink}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52] disabled:opacity-60 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>{loading ? "Sending Invite..." : "Send Admin Invitation"}</span>
        </button>
      </form>

      {/* Active Admins */}
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Active Administrators
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D8CCBD] uppercase tracking-[0.12em] text-[#82786D]">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8CCBD]/60">
              {admins.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-4 font-medium text-[#171917]">
                    {a.name || "—"}
                  </td>
                  <td className="py-2.5 pr-4 text-[#514B43]">{a.email}</td>
                  <td className="py-2.5 pr-4 font-medium text-[#795A3B]">
                    {a.role}
                  </td>
                  <td className="py-2.5">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
          <h2 className="font-serif text-xl font-medium text-[#171917]">
            Pending Invitations
          </h2>
          <ul className="mt-3 divide-y divide-[#D8CCBD] text-xs">
            {invitations.map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-medium text-[#171917]">
                  {inv.email} ({inv.role})
                </span>
                <span className="text-[#82786D]">
                  Expires {new Date(inv.expiresAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
