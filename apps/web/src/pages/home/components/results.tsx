import { Eyebrow } from "@/components/shared/eyebrow";

import { RESULTS, RESULTS_NOTE } from "@/constant/home-data";

export const Results = () => (
  <section id="results" className="py-20 px-0 max-lg:py-14 max-lg:px-0">
    <div className="page-width mx-auto py-0 px-6 box-border">
      <Eyebrow>Results</Eyebrow>
      <h2 className="section-title m-0 mb-4">Compared with a basic RAG setup</h2>
      <div className="results-box mt-8 overflow-x-auto">
        <table className="results">
          <thead>
            <tr>
              <th scope="col">Measure</th>
              <th scope="col">Basic RAG</th>
              <th scope="col">ShieldBot</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map((row) => (
              <tr key={row.measure}>
                <th scope="row">{row.measure}</th>
                <td>{row.basic}</td>
                <td className="results-ours">{row.shieldbot}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote mt-4">{RESULTS_NOTE}</p>
    </div>
  </section>
);
