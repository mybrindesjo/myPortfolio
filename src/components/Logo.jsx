// Logotypen: två pratbubblor i samtal – den fyllda är My, den tomma är AI:n.
// Dekorativ, namnet står som text bredvid.
export function DuoDialogIcon({ size = 32 }) {
  return (
    <svg className="duo-icon" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <path className="duo-my" d="M4 3h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9.5L6 18v-3H4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
      <path className="duo-ai" d="M17 14h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-2v3l-3.5-3H17a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z" />
      <g className="duo-my-dots"><circle cx="5.8" cy="9" r="1.3" /><circle cx="9.5" cy="9" r="1.3" /><circle cx="13.2" cy="9" r="1.3" /></g>
      <g className="duo-ai-dots"><circle cx="18.8" cy="20" r="1.3" /><circle cx="22.5" cy="20" r="1.3" /><circle cx="26.2" cy="20" r="1.3" /></g>
    </svg>
  )
}
