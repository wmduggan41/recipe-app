"use client";

import { FormEvent, useState } from "react";
import { normalizeCode, useAuth } from "@/context/AuthContext";

export default function FamilyPage() {
  const { familyReady: ready, available, user, household, isOwner, signIn, signOut, createHousehold, joinHousehold, leaveHousehold } =
    useAuth();
  const [familyName, setFamilyName] = useState("The Duggans");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return <p className="text-sonic">Loading...</p>;
  if (!available)
    return <p className="card mx-auto max-w-md p-8 text-center text-sonic">Family features need Firebase to be set up for this site.</p>;

  if (!user)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-5xl" aria-hidden>
          🍀
        </p>
        <h1 className="mt-3 text-3xl font-bold">Family sign-in</h1>
        <p className="mt-2 text-sonic">Sign in to share recipes and one grocery list with your family.</p>
        <button disabled={busy} onClick={() => run(signIn)} className="btn-primary mt-6 text-lg">
          Sign in with Google
        </button>
        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      </div>
    );

  const inviteLink = household && typeof window !== "undefined" ? `${window.location.origin}/join/${household.inviteCode}` : "";

  const shareInvite = async () => {
    const text = `Join our family recipes: ${inviteLink}`;
    try {
      if (navigator.share) await navigator.share({ title: "Duggan Family Recipes", text, url: inviteLink });
      else {
        await navigator.clipboard.writeText(inviteLink);
        setNote("Invite link copied.");
      }
    } catch {
      // Share sheet closed.
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-sonic">Signed in as</p>
          <p className="text-lg font-semibold text-yankees">{user.displayName ?? user.email}</p>
        </div>
        <button onClick={() => run(signOut)} className="btn-ghost">
          Sign out
        </button>
      </div>

      {household ? (
        <>
          <section className="card overflow-hidden">
            <div className="bg-yankees px-6 py-6">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-kelly">Your family</p>
              <h1 className="mt-1 text-3xl font-bold !text-gold">{household.name}</h1>
            </div>
            <div className="h-1.5 bg-kelly" />
            <div className="p-6">
              <h2 className="text-xl font-bold">Invite family members</h2>
              <p className="mt-1 text-sm text-sonic">Send this link. They sign in with Google and they&apos;re in.</p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <code className="flex-1 truncate rounded-xl bg-ghost px-4 py-3 text-sm text-yankees ring-1 ring-silver">{inviteLink}</code>
                <button onClick={shareInvite} className="btn-primary">
                  📤 Share invite
                </button>
              </div>
              <p className="mt-3 text-sm text-sonic">
                Or have them enter code <span className="font-mono text-lg font-bold tracking-widest text-yankees">{household.inviteCode}</span> on
                this page.
              </p>
              {note && <p className="mt-2 text-sm text-forest">{note}</p>}
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-xl font-bold">Members ({household.members.length})</h2>
            <ul className="mt-3 divide-y divide-silver/50">
              {household.members.map((m) => (
                <li key={m.uid} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-yankees font-bold text-gold">
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="flex-1 font-medium">
                    {m.name}
                    {m.uid === user.uid && <span className="text-sonic"> (you)</span>}
                  </span>
                  {m.role === "owner" && (
                    <span className="rounded-full bg-usc-gold px-2.5 py-0.5 text-xs font-bold text-smoky">Organizer</span>
                  )}
                </li>
              ))}
            </ul>
            {!isOwner && (
              <button
                onClick={() => window.confirm(`Leave ${household.name}?`) && run(leaveHousehold)}
                className="mt-4 text-sm font-semibold text-sonic hover:text-red-700"
              >
                Leave this family
              </button>
            )}
          </section>
        </>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          <form
            className="card p-6"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (code.trim()) run(() => joinHousehold(code));
            }}
          >
            <h2 className="text-xl font-bold">Join with a code</h2>
            <p className="mt-1 text-sm text-sonic">Got an invite? Enter the 6-letter code.</p>
            <input
              value={code}
              onChange={(e) => setCode(normalizeCode(e.target.value).slice(0, 6))}
              placeholder="ABC234"
              aria-label="Invite code"
              autoCapitalize="characters"
              className="mt-4 w-full rounded-xl border-2 border-silver px-4 py-3 text-center font-mono text-2xl tracking-[0.3em] focus:border-kelly focus:outline-none"
            />
            <button type="submit" disabled={busy || code.length < 6} className="btn-primary mt-4 w-full">
              Join family
            </button>
          </form>

          <form
            className="card p-6"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (familyName.trim()) run(() => createHousehold(familyName));
            }}
          >
            <h2 className="text-xl font-bold">Start a new family</h2>
            <p className="mt-1 text-sm text-sonic">You&apos;ll be the organizer and get a link to invite everyone.</p>
            <input
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              maxLength={60}
              aria-label="Family name"
              className="mt-4 w-full rounded-xl border-2 border-silver px-4 py-3 text-lg focus:border-kelly focus:outline-none"
            />
            <button type="submit" disabled={busy || !familyName.trim()} className="btn-secondary mt-4 w-full">
              Create family
            </button>
          </form>
          {error && <p className="text-sm font-medium text-red-700 sm:col-span-2">{error}</p>}
        </div>
      )}
    </div>
  );
}
