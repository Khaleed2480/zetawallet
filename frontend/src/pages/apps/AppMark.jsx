const colors = ["#F97316", "#0D9488", "#CA8A04", "#2563EB", "#BE185D", "#15803D"];

// Most apps have no logo on chain, so each gets a steady color and its first letter.
export default function AppMark({ name }) {
  const color = colors[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % colors.length];
  return (
    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold uppercase text-white" style={{ backgroundColor: color }}>
      {name[0]}
    </span>
  );
}
