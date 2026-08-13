export function LivingBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-grid opacity-[0.35]" />
      <div
        className="absolute -top-1/4 -left-1/4 w-[60vw] h-[60vw] rounded-full blur-3xl opacity-[0.10]"
        style={{ background: 'var(--blueprint)', animation: 'drift 22s ease-in-out infinite' }}
      />
      <div
        className="absolute -bottom-1/4 -right-1/4 w-[50vw] h-[50vw] rounded-full blur-3xl opacity-[0.08]"
        style={{ background: 'var(--correction)', animation: 'drift 28s ease-in-out infinite reverse' }}
      />
    </div>
  )
}