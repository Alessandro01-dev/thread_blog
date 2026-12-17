const PALETTE = [
  "#385a64",
  "#4f7a5a",
  "#3f4b78",
  "#6d4f8f",
  "#a6485f",
  "#8a6a2c",
  "#8f5f3a",
  "#2f6f73",
];

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
  return (first + last).toUpperCase();
}

export default function Avatar({
  name,
  src,
  size,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const style = size
    ? { width: size, height: size }
    : { width: "100%", height: "100%" };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="avatar"
        src={src}
        alt=""
        style={style}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <svg
      className="avatar"
      viewBox="0 0 100 100"
      style={style}
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="50"
        fill={PALETTE[hashString(name) % PALETTE.length]}
      />
      <text
        x="50"
        y="50"
        dy="0.35em"
        textAnchor="middle"
        fontSize="40"
        fontWeight="600"
        fill="#fff"
        style={{ fontFamily: "inherit" }}
      >
        {getInitials(name)}
      </text>
    </svg>
  );
}
