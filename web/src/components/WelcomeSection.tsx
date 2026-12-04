"use client";

import { useState } from "react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import ToggleLoginSignup from "./ToggleLoginSignup";

export default function WelcomeSection() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="container-fluid pt-5">
      <div className="row">
        <div className="col-md-6">
          <h1 className="text-center fs-3">
            {isLogin ? "Enter into your account" : "Create new account"}
          </h1>
          <ToggleLoginSignup
            onToggle={() => setIsLogin((prev) => !prev)}
            isLogin={isLogin}
          />
          {isLogin ? (
            <LoginForm />
          ) : (
            <SignupForm onSuccess={() => setIsLogin(true)} />
          )}
        </div>
        <div className="col-md-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="img-fluid h-100 object-fit-contain d-block"
            src={
              isLogin
                ? "https://img.freepik.com/premium-vector/tablet-login-concept-illustration_114360-7863.jpg"
                : "https://img.freepik.com/premium-vector/sign-up-concept-illustration_114360-7865.jpg"
            }
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
