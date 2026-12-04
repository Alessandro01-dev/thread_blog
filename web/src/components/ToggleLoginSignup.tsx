export default function ToggleLoginSignup({
  onToggle,
  isLogin,
}: {
  onToggle: () => void;
  isLogin: boolean;
}) {
  return (
    <div className="toggle-container">
      <label className="switch">
        <input type="checkbox" checked={!isLogin} onChange={onToggle} />
        <span className="slider round d-flex justify-content-between align-items-center">
          Log in
          <span className="slider-text text-end">Sign up</span>
        </span>
      </label>
    </div>
  );
}
