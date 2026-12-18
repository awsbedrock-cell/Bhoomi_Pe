import type { ReactNode } from 'react'

export type Column<T> = { key: string; header: ReactNode; render: (row: T) => ReactNode; className?: string }

export function Table<T extends { id: string }>({ columns, rows, onRowClick, empty }: { columns: Column<T>[]; rows: T[]; onRowClick?: (row: T) => void; empty?: ReactNode }) {
  if (!rows.length) return <>{empty}</>
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised shadow-card">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`px-s4 py-s3 text-left text-xs font-semibold uppercase tracking-wide text-content-subtle ${c.className ?? ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? 'cursor-pointer hover:bg-muted/60' : ''}
              data-row-id={row.id}
            >
              {columns.map((c) => (
                <td key={c.key} className={`px-s4 py-s3 align-top text-content ${c.className ?? ''}`}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
