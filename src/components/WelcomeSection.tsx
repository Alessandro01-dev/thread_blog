"use client";

import { useState } from "react";
import LoginForm from "./LoginForm";
import OAuthButtons from "./OAuthButtons";
import SignupForm from "./SignupForm";
import ToggleLoginSignup from "./ToggleLoginSignup";

export default function WelcomeSection({ error }: { error?: string }) {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="auth-container pt-5 pb-5">
      <h1 className="text-center fs-3 mb-4">
        {isLogin ? "Enter into your account" : "Create new account"}
      </h1>
      <ToggleLoginSignup isLogin={isLogin} onSelect={setIsLogin} />
      {error && (
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      )}
      <OAuthButtons />
      <div className="d-flex align-items-center mb-3">
        <hr className="flex-grow-1 text-body-secondary" />
        <span className="mx-2 small text-body-secondary">
          or use your email
        </span>
        <hr className="flex-grow-1 text-body-secondary" />
      </div>
      {isLogin ? (
        <LoginForm />
      ) : (
        <SignupForm onSuccess={() => setIsLogin(true)} />
      )}
    </div>
  );
}
