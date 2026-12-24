import { Fragment } from "react";

// Shows a lesson's text. It handles only what lessons need: paragraphs,
// ``` code blocks, `inline code` and links. Everything is rendered as text,
// never as HTML, so imported video descriptions can't inject anything.

function Inline({ text }: { text: string }) {
  return text.split(/(`[^`\n]+`|https?:\/\/[^\s<>"]+)/g).map((part, i) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-purple-50 px-1.5 py-0.5 font-mono text-[0.9em] text-purple-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="break-all text-purple-700 underline underline-offset-2"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function LessonContent({ content }: { content: string }) {
  const blocks = content.split(/```\w*\n([\s\S]*?)```/g);

  return (
    <div className="space-y-4 leading-relaxed text-gray-700 dark:text-gray-300">
      {blocks.map((block, i) =>
        // split() puts the captured code at every odd position
        i % 2 === 1 ? (
          <pre
            key={i}
            tabIndex={0}
            className="overflow-x-auto rounded-lg bg-gray-900 p-4 font-mono text-sm leading-6 text-gray-100"
          >
            <code>{block.trimEnd()}</code>
          </pre>
        ) : (
          block
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map((paragraph, j) => (
              <p key={`${i}-${j}`} className="whitespace-pre-line">
                <Inline text={paragraph} />
              </p>
            ))
        )
      )}
    </div>
  );
}
