// src/components/Loading.jsx
export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="p-6 text-center">
      <div className="text-sm text-neutral-dark/70">{label}</div>
    </div>
  );
}
