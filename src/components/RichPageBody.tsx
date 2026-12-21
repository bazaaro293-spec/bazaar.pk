interface RichPageBodyProps {
  body: string;
}

export function RichPageBody({ body }: RichPageBodyProps) {
  const blocks = body
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length === 0) return null;

        if (lines[0].startsWith('## ')) {
          const heading = lines[0].replace(/^##\s+/, '');
          const rest = lines.slice(1).join(' ');
          return (
            <section key={idx} className="space-y-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {heading}
              </h2>
              {rest && (
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {rest}
                </p>
              )}
            </section>
          );
        }

        return (
          <p
            key={idx}
            className="text-sm sm:text-base text-ink-muted leading-relaxed"
          >
            {lines.join(' ')}
          </p>
        );
      })}
    </div>
  );
}
