"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { normalizeCode, useAuth } from "@/context/AuthContext";

/** Invite link target: /join/ABC234 signs you in and adds you to the family. */
export default function JoinPage() {
  const router = useRouter();
  const { code: rawCode } = useParams<{ code: string }>();
  const code = normalizeCode(rawCode ?? "");
  const { familyReady: ready, available, user, household, signIn, joinHousehold } = useAuth();
  const [error, setError] = useState("");
  const tried = useRef(false);

  useEffect(() => {
    // Wait until we know whether they already have a family.
    if (!ready || !user || household || tried.current) return;
    tried.current = true;
    joinHousehold(code)
      .then(() => router.replace("/"))
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn't join. Try again."));
  }, [ready, user, household, code, joinHousehold, router]);

  if (!ready) return <p className="text-sonic">Loading...</p>;

  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <p className="text-5xl" aria-hidden>
        🍀
      </p>
      <h1 className="mt-3 text-3xl font-bold">You&apos;re invited!</h1>
      {!available ? (
        <p className="mt-2 text-sonic">Family features aren&apos;t set up on this site yet.</p>
      ) : household ? (
        <>
          <p className="mt-2 text-sonic">You&apos;re already in {household.name}.</p>
          <Link href="/" className="btn-primary mt-6">
            Go to recipes
          </Link>
        </>
      ) : !user ? (
        <>
          <p className="mt-2 text-sonic">Sign in with Google to join the family recipe box and grocery list.</p>
          <button onClick={() => signIn().catch(() => {})} className="btn-primary mt-6 text-lg">
            Sign in with Google
          </button>
        </>
      ) : error ? (
        <>
          <p className="mt-2 text-red-700">{error}</p>
          <Link href="/family" className="btn-ghost mt-6">
            Enter a code instead
          </Link>
        </>
      ) : (
        <p className="mt-2 text-sonic">Joining...</p>
      )}
    </div>
  );
}
