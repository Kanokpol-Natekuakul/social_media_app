"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginUser } from "@/app/actions";

const initialState = {
  error: null as string | null,
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginUser, initialState);

  return (
    <main className="auth-container">
      <div className="auth-card glass-card">
        <div className="auth-header">
          <h1>Nebula</h1>
          <p>เข้าสู่ระบบเพื่อเชื่อมต่อจักรวาลของคุณอีกครั้ง</p>
        </div>

        <form action={formAction} className="auth-form">
          <div className="form-group">
            <label htmlFor="usernameOrEmail">ชื่อผู้ใช้ หรือ อีเมล</label>
            <input
              id="usernameOrEmail"
              name="usernameOrEmail"
              type="text"
              required
              placeholder="username or email"
              className="glass-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">รหัสผ่าน</label>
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
            {isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="auth-footer">
          ยังไม่มีบัญชีผู้ใช้ใช่ไหม? <Link href="/register">สมัครสมาชิกได้ที่นี่</Link>
        </div>
      </div>
    </main>
  );
}
