"use client";

import { useState, useTransition } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { guestLoginAction, loginAction } from "@/app/actions/auth";

export default function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (error) setError(null);
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await loginAction(form);
      if (result?.error) setError(result.error);
    });
  };

  const handleGuestLogin = () => {
    startTransition(async () => {
      const result = await guestLoginAction();
      if (result?.error) setError(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          className="form-control"
          type="email"
          placeholder="Email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="login-password">
          Password
        </label>
        <input
          id="login-password"
          className="form-control"
          type="password"
          placeholder="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required
        />
      </div>

      {error && (
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-dark mt-3 d-block w-100"
        disabled={isPending}
      >
        {isPending ? (
          <span className="spinner-border spinner-border-sm" />
        ) : (
          "Log in"
        )}
      </button>

      <div className="text-center mt-3">
        <div className="d-flex align-items-center mb-2">
          <hr className="flex-grow-1 text-body-secondary" />
          <span className="mx-2 small text-body-secondary">OR</span>
          <hr className="flex-grow-1 text-body-secondary" />
        </div>

        <button
          type="button"
          className="btn btn-outline-dark btn-sm w-100 py-2 fw-bold"
          onClick={handleGuestLogin}
          disabled={isPending}
        >
          Login as Guest
        </button>
      </div>
    </form>
  );
}
