import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { buildCanonicalUrl, normalizePath } from '@/lib/site-config';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  // Items with no label are dropped: Google rejects a ListItem without a name
  const fullItems = [{ label: 'Home', href: '/' }, ...items.filter((item) => item.label?.trim())];

  // Schema.org BreadcrumbList structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: fullItems.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label.trim(),
      ...(item.href ? { item: buildCanonicalUrl(item.href) } : {})
    }))
  };

  return (
    <nav aria-label="Breadcrumb" className="ga-crumbs my-4 no-print">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ol className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        {fullItems.map((item, idx) => {
          const isLast = idx === fullItems.length - 1;
          return (
            <li
              key={idx}
              // One line always: short steps stay whole, long ones are cut with "…"
              className={`flex items-center gap-1.5 ${isLast ? 'min-w-0 flex-1' : idx > 0 && item.label.length > 16 ? 'min-w-0 shrink' : 'shrink-0'}`}
            >
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              {idx === 0 ? (
                <Link
                  href="/"
                  className="hover:text-blue-700 transition flex items-center gap-1 text-slate-600"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="sr-only">Home</span>
                </Link>
              ) : item.href && !isLast ? (
                <Link
                  href={normalizePath(item.href)}
                  className="hover:text-blue-700 transition text-slate-600 truncate"
                  title={item.label}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-slate-900 font-semibold truncate" title={item.label} aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
