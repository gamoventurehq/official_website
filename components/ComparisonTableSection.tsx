import type { ComparisonTable } from "./siteContent";

export function ComparisonTableSection({ table }: { table: ComparisonTable }) {
  return (
    <section className="chapter comparison-chapter">
      <div className="page-shell">
        <header className="chapter-heading reveal-block">
          <h2>{table.heading}</h2>
          <p>{table.intro}</p>
        </header>
        <div
          className="comparison-table-wrap reveal-block"
          tabIndex={0}
          role="region"
          aria-label={table.heading}
        >
          <table className="comparison-table">
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column} scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]}>
                  <th scope="row">{row[0]}</th>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
