"use client";
import { useActionState, useEffect, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const router=useRouter();
  useEffect(()=>{if(state?.success){router.replace("/");router.refresh()}},[state,router]);
  return <form action={action} onSubmit={() => setShowPassword(false)} className="space-y-3">
    <label className="block text-xs font-semibold text-text" htmlFor="username">Nama pengguna<input required autoComplete="username" id="username" name="username" className="mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-2 text-[13px] font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" placeholder="Masukkan nama pengguna" /></label>
    <div className="text-xs font-semibold text-text">
      <label className="block" htmlFor="password">Kata sandi</label>
      <div className="relative mt-1">
        <input required autoComplete="current-password" id="password" name="password" type={showPassword ? "text" : "password"} className="w-full rounded-md border border-border bg-surface px-2.5 py-2 pr-24 text-[13px] font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" placeholder="Masukkan kata sandi" />
        <button type="button" aria-controls="password" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-2 my-auto h-fit rounded px-1.5 py-1 text-[11px] font-medium text-text transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">{showPassword ? "Sembunyikan" : "Tampilkan"}</button>
      </div>
    </div>
    {state?.error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{state.error}</p>}
    <button disabled={pending} className="w-full rounded-md bg-primary px-4 py-2 text-[13px] font-medium text-on-primary transition hover:opacity-90 disabled:opacity-60">{pending ? "Memeriksa…" : "Masuk ke Dashboard"}</button>
  </form>;
}
