"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

/**
 * Shows its children only to signed-in members of a family; otherwise
 * explains the next step (sign in, or create/join a family).
 */
export default function FamilyGate({ children, action }: { children: React.ReactNode; action: string }) {
  const { familyReady: ready, available, user, household, signIn } = useAuth();

  if (!ready) return <p className="text-sonic">Loading...</p>;

  if (!available)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-sonic">Family features need Firebase to be set up for this site.</p>
      </div>
    );

  if (!user)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-4xl" aria-hidden>
          🍀
        </p>
        <h1 className="mt-2 text-2xl font-bold">Sign in to {action}</h1>
        <p className="mt-2 text-sonic">Family recipes and the shared grocery list are just for the family.</p>
        <button onClick={() => signIn().catch(() => {})} className="btn-primary mt-6 text-lg">
          Sign in with Google
        </button>
      </div>
    );

  if (!household)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h1 className="text-2xl font-bold">Join your family first</h1>
        <p className="mt-2 text-sonic">Use the invite link someone sent you, or start a new family.</p>
        <Link href="/family" className="btn-primary mt-6">
          Set up my family
        </Link>
      </div>
    );

  return <>{children}</>;
}
