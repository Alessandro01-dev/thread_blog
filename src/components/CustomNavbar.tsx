"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn } from "lucide-react";
import Logo from "./Logo";
import ProfileCard from "./ProfileCard";
import ThemeToggle from "./ThemeToggle";
import { useScrollDown } from "@/hooks/useScrollDown";
import type { Theme } from "@/lib/theme";

export default function CustomNavbar({
  user,
  theme,
}: {
  user: { name: string; image: string } | null;
  theme: Theme;
}) {
  const shrinked = useScrollDown();
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  return (
    <nav className="navbar-main-container navbar navbar-expand">
      <div className="container">
        <div className="row w-100 justify-content-center">
          <div className="col-lg-8">
            <div className="d-flex align-items-center justify-content-between">
              <Link
                href="/"
                className={`navbar-brand navbar-logo-container ${shrinked ? "shrinked-logo" : ""}`}
              >
                <Logo className="d-inline-block align-top" />
              </Link>

              <div className="d-flex justify-content-between align-items-center gap-3">
                <ThemeToggle initialTheme={theme} />
                {!isLoginPage &&
                  (user ? (
                    <ProfileCard user={user} shrinked={shrinked} />
                  ) : (
                    <Link
                      href="/login"
                      className="text-body d-flex align-items-center gap-2 text-decoration-none"
                    >
                      <LogIn
                        className={`login-icon-svg ${shrinked ? "shrinked-login-icon" : ""}`}
                        strokeWidth={1.5}
                      />
                      <span
                        className={`small login-text ${shrinked ? "shrinked-login-text" : ""}`}
                      >
                        Sign In
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
