export default function ToggleLoginSignup({
  isLogin,
  onSelect,
}: {
  isLogin: boolean;
  onSelect: (isLogin: boolean) => void;
}) {
  return (
    <div
      className="auth-toggle"
      role="tablist"
      aria-label="Log in or sign up"
      data-mode={isLogin ? "login" : "signup"}
    >
      <button
        type="button"
        role="tab"
        aria-selected={isLogin}
        className="auth-toggle-option"
        onClick={() => onSelect(true)}
      >
        Log in
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!isLogin}
        className="auth-toggle-option"
        onClick={() => onSelect(false)}
      >
        Sign up
      </button>
    </div>
  );
}
