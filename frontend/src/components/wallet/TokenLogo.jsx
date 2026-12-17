import { useState } from "react";

// The token's picture, or its letters when it has none or the picture does not load.
export default function TokenLogo({ token, size = 36 }) {
  const [broken, setBroken] = useState(null);
  if (token.logo && broken !== token.logo) {
    return (
      <img
        src={token.logo}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(token.logo)}
        className="shrink-0 rounded-full bg-elevated object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full font-bold text-black"
      style={{ width: size, height: size, fontSize: size < 32 ? 8 : 10, backgroundColor: token.color }}
    >
      {token.symbol.slice(0, 4)}
    </div>
  );
}
