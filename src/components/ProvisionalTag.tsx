export function ProvisionalTag({ short = false }: { short?: boolean }) {
  return (
    <span
      title="Sale de la lista de favoritos. Puntúa mientras no se confirme el podio real."
      className="ml-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 align-middle text-[10px] font-medium uppercase tracking-wide text-amber-300"
    >
      {short ? 'prov.' : 'provisional'}
    </span>
  );
}
