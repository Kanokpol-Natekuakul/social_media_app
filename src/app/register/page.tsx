"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerUser } from "@/app/actions";

const initialState = {
  error: null as string | null,
};

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerUser, initialState);

  return (
    <main className="auth-container">
      <div className="auth-card glass-card">
        <div className="auth-header">
          <h1>Nebula</h1>
          <p>สร้างบัญชีใหม่เพื่อเข้าสู่กาแล็กซีของ Nebula</p>
        </div>

        <form action={formAction} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">ชื่อผู้ใช้ (Username)</label>
            <input
              id="username"
              name="username"
              type="text"
              required
              placeholder="e.g. cosmic_traveler"
              className="glass-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="displayName">ชื่อแสดง (Display Name)</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              placeholder="e.g. ผู้ท่องอวกาศ"
              className="glass-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">อีเมล (Email)</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="traveler@nebula.com"
              className="glass-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">รหัสผ่าน (Password)</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="glass-input"
            />
          </div>

          {state?.error && <div className="auth-error">{state.error}</div>}

          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending ? "กำลังลงทะเบียน..." : "สมัครสมาชิก"}
          </button>
        </form>

        <div className="auth-footer">
          มีบัญชีผู้ใช้อยู่แล้วใช่ไหม? <Link href="/login">เข้าสู่ระบบที่นี่</Link>
        </div>
      </div>
    </main>
  );
}
