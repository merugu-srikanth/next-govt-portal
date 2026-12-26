import React from 'react';

interface Props {
  /** Jobs per SEO score, highest score first: only the scores the list really has. */
  counts: Array<{ score: number; jobs: number }>;
  /** '' | done | todo | an exact score such as "80" */
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** SEO completed or not, or one exact SEO score. */
export const SeoFilter: React.FC<Props> = ({ counts, value, onChange, className }) => {
  const sum = (keep: (score: number) => boolean) => counts.filter((c) => keep(c.score)).reduce((n, c) => n + c.jobs, 0);
  const exact = /^\d+$/.test(value) && !counts.some((c) => String(c.score) === value) ? [...counts, { score: Number(value), jobs: 0 }] : counts;
  return (
    <select aria-label="SEO" title="SEO completed or not, or an exact score" value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="">SEO: all</option>
      <option value="done">SEO completed ({sum((s) => s === 100)})</option>
      <option value="todo">SEO not completed ({sum((s) => s < 100)})</option>
      <optgroup label="SEO score">
        {exact.map((c) => (
          <option key={c.score} value={String(c.score)}>
            SEO {c.score}% ({c.jobs})
          </option>
        ))}
      </optgroup>
    </select>
  );
};
