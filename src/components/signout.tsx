"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
export function SignOut() {
  const router = useRouter();
  return (
    <button
      className="signout"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/login");
        router.refresh();
      }}
    >
      ↗ <span>Sign out</span>
    </button>
  );
}
