export function PostText({ text }: { text: string }) {
  return (
    <p className="max-h-[240px] overflow-y-auto whitespace-pre-wrap break-words text-[1.0625rem] leading-relaxed text-ink">
      {text}
    </p>
  );
}
