"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";

type MemberLoginProps = {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
};

export function MemberLogin({ isAuthenticated, isAuthLoading }: MemberLoginProps) {
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setErrorMessage("Supabase environment variables are not configured.");
      return;
    }

    const email = process.env.NEXT_PUBLIC_GROUP_LOGIN_EMAIL;

    if (!email) {
      setErrorMessage("NEXT_PUBLIC_GROUP_LOGIN_EMAIL is not configured.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setErrorMessage("Incorrect password. Please try again.");
    } else {
      setPassword("");
    }

    setIsSubmitting(false);
  }

  async function handleLogout() {
    if (!supabase) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    await supabase.auth.signOut();
    setIsSubmitting(false);
  }

  return (
    <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-ink">Member Login</h2>
        <p className="mt-1 text-sm text-slate-600">Members can add bookings and manage mistakes.</p>
      </div>

      {isAuthLoading ? <p className="text-sm text-slate-500">Checking member access...</p> : null}

      {!isAuthLoading && isAuthenticated ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-green-700">Member access enabled</p>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSubmitting}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Logging out..." : "Logout"}
          </button>
        </div>
      ) : null}

      {!isAuthLoading && !isAuthenticated ? (
        <form onSubmit={handleLogin} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <label className="flex flex-1 flex-col gap-2 text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 sm:mt-7"
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
          {errorMessage ? <p className="text-sm text-red-700 sm:mt-9">{errorMessage}</p> : null}
        </form>
      ) : null}
    </section>
  );
}
