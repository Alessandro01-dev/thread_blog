"use client";

import { useState } from "react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import ToggleLoginSignup from "./ToggleLoginSignup";

export default function WelcomeSection() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="auth-container pt-5 pb-5">
      <h1 className="text-center fs-3 mb-4">
        {isLogin ? "Enter into your account" : "Create new account"}
      </h1>
      <ToggleLoginSignup isLogin={isLogin} onSelect={setIsLogin} />
      {isLogin ? (
        <LoginForm />
      ) : (
        <SignupForm onSuccess={() => setIsLogin(true)} />
      )}
    </div>
  );
}
