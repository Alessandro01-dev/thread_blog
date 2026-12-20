"use client";

import { useState, useTransition } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import toast from "react-hot-toast";
import { signupAction } from "@/app/actions/auth";

const EMPTY_FORM = {
  name: "",
  surname: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function SignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const passwordsMatch =
    form.password === form.confirmPassword || form.confirmPassword === "";

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (error) setError(null);
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return;

    const { name, surname, email, password } = form;
    startTransition(async () => {
      const result = await signupAction({ name, surname, email, password });
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Account created successfully!", {
        duration: 4000,
        position: "top-center",
      });
      setForm(EMPTY_FORM);
      onSuccess();
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="d-flex align-items-center justify-content-between gap-4 w-100">
        <div className="mb-3 w-50">
          <label className="form-label" htmlFor="signup-name">
            Name
          </label>
          <input
            id="signup-name"
            className="form-control"
            type="text"
            placeholder="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3 w-50">
          <label className="form-label" htmlFor="signup-surname">
            Surname
          </label>
          <input
            id="signup-surname"
            className="form-control"
            type="text"
            placeholder="Surname"
            name="surname"
            value={form.surname}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="signup-email">
          Email
        </label>
        <input
          id="signup-email"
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
        <label className="form-label" htmlFor="signup-password">
          Password
        </label>
        <input
          id="signup-password"
          className="form-control"
          type="password"
          placeholder="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="signup-confirm-password">
          Confirm Password
        </label>
        <input
          id="signup-confirm-password"
          className={`form-control${passwordsMatch ? "" : " is-invalid"}`}
          type="password"
          placeholder="Confirm Password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          required
        />
        <div className="invalid-feedback">Passwords do not match</div>
      </div>

      {error && (
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-dark mt-3 d-block w-100"
        disabled={isPending || !passwordsMatch}
      >
        {isPending ? (
          <span className="spinner-border spinner-border-sm" />
        ) : (
          "Sign up"
        )}
      </button>
    </form>
  );
}
