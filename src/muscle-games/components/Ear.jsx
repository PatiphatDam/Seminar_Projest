// A cat ear like the ones on Armin's hood, on a top corner (side l or r) of a box of his (.mg-says look).
export default function Ear({ side }) {
  return (
    <svg className={`mg-says__ear mg-says__ear--${side}`} viewBox="0 0 46 40" aria-hidden="true">
      <path d="M3 40 L9 5 Q10 0 15 3 L44 40Z" fill="#e5383f" />
      <path d="M10 40 L14 12 L36 40Z" fill="#fff3ea" />
      <path d="M14 40 L17 22 L31 40Z" fill="#ffb0b4" />
    </svg>
  );
}
