import { useMemo } from "react";

function Tldr({ title, abstract, headings = [], actions = [] }) {
  const takeaways = useMemo(() => {
    // Pick top 3 meaningful headings (h2/h3) as takeaways
    const items = (headings || [])
      .filter((h) => h.depth === 2 || h.depth === 3)
      .slice(0, 3)
      .map((h) => h.text);
    // Fallbacks
    if (items.length === 0 && title) return [title];
    return items;
  }, [headings, title]);

  const actionItems = useMemo(() => {
    if (actions && actions.length > 0) return actions;
    return [
      { label: "Jump to Discussion", href: "#post-comments-heading" },
      { label: "Explore Related Posts", href: "#related-posts" },
    ];
  }, [actions]);

  return (
    <section className="mb-6 sm:mb-8">
      <div className="rounded-2xl border border-[#E0DDD9] dark:border-[#3D3A36] bg-[#FAF8F6] dark:bg-[#2C2A27] p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm sm:text-base font-semibold text-[#161513] dark:text-[#F5F4F2]">TL;DR</h2>
          <span className="text-xs text-[#6E6B68] dark:text-[#B8B4B0]">Quick summary</span>
        </div>

        {abstract && (
          <p className="text-sm text-[#4f4636] dark:text-[#B8B4B0] mb-4 leading-relaxed">
            {abstract}
          </p>
        )}

        {takeaways && takeaways.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-medium text-[#6E6B68] dark:text-[#B8B4B0] mb-1.5">Key sections</div>
            <ul className="list-disc ml-5 space-y-1">
              {takeaways.map((t, idx) => (
                <li key={idx} className="text-sm text-[#4f4636] dark:text-[#B8B4B0]">{t}</li>
              ))}
            </ul>
          </div>
        )}

        {actionItems && actionItems.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E0DDD9] dark:border-[#3D3A36]">
            {actionItems.map((a, idx) => (
              <a
                key={idx}
                href={a.href}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0DDD9] dark:border-[#3D3A36] bg-white dark:bg-[#201E1C] text-[#C74634] dark:text-[#E8572A] hover:border-[#C74634] transition-colors"
              >
                {a.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Tldr;
