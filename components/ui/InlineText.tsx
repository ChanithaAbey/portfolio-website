/** Small inline formatting subset for content stored as plain strings. */
export function InlineText({ text }: { text: string }) {
  return text.split(/(\*\*(?:\\\*|[^*])+\*\*|`[^`]+`|\*[^*]+\*)/u).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={index}>{part.slice(2, -2).replaceAll("\\*", "*")}</strong>;
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    return <em key={index}>{part.slice(1, -1)}</em>;
  });
}
