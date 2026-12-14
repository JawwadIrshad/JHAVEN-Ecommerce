
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/providers/auth-provider"

export default function AccountPage() {
  const router = useRouter()
  const { user, loading, authenticated, updateProfile, logout } = useAuth()

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  if (loading) {
    return <main className="mx-auto max-w-3xl p-8">Loading account...</main>
  }

  if (!authenticated || !user) {
    router.replace("/login")
    return null
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError("")

    try {
      await updateProfile({ full_name: fullName, phone: phone || null })
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update profile.")
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    await logout()
    router.push("/login")
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Account</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your JHAVEN account and personal information.
        </p>
      </div>

      <section className="rounded-xl border p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Personal Information</h2>
          {!editing && (
            <button
              onClick={() => {
                setFullName(user.full_name)
                setPhone(user.phone ?? "")
                setEditing(true)
              }}
              className="text-sm font-medium text-primary"
            >
              Edit Profile
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Full Name</label>
              <input
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2"
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex gap-3">
              <button
                disabled={saving}
                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium">{user.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email Address</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{user.phone || "Not provided"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email Verification</p>
              <p className="font-medium">
                {user.is_verified ? "Verified" : "Not verified"}
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="mt-6">
        <button
          onClick={handleLogout}
          className="rounded-lg border border-red-500 px-5 py-2 text-red-500 hover:bg-red-500 hover:text-white"
        >
          Logout
        </button>
      </div>
    </main>
  )
}
