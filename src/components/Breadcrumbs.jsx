import Link from 'next/link';

// Visible breadcrumb trail. The same items feed the BreadcrumbList schema, so
// what Google shows under the result matches what a reader sees.
export default function Breadcrumbs({ items, onDark = false }) {
  return (
    <nav aria-label="Breadcrumb" className={`crumbs${onDark ? ' crumbs--dark' : ''}`}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={it.href}>
              {last ? (
                <span aria-current="page">{it.name}</span>
              ) : (
                <Link href={it.href}>{it.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
