import { SPARKLE_PATH } from "@/components/ui/Sparkle";

/**
 * The coin's face: a speech bubble around the site's sparkle, the same star
 * that marks each of the Oracle's replies (OraclePanel.tsx).
 */
export function ChatMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`chat-mark ${className}`} aria-hidden="true" focusable="false">
      <path
        d="M14 8.5h20a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7H22l-8 6.5v-6.5a7 7 0 0 1-7-7v-12a7 7 0 0 1 7-7z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d={SPARKLE_PATH} transform="translate(16.5 14) scale(0.15)" fill="currentColor" />
    </svg>
  );
}
