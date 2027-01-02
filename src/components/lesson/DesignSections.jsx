import { SectionLabel, Bullets } from './atoms.jsx'

const Panel = ({ title, className = '', children }) => (
  <section className={`rounded-xl border border-surface-600 bg-surface-800 p-5 sm:p-6 ${className}`}>
    <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
    {children}
  </section>
)

/** The written part of a system design answer, in the order you would give it in an interview. */
export default function DesignSections({ design }) {
  const { requirements, estimates, api, data, deepDives, tradeoffs, followups } = design
  return (
    <div className="space-y-6 mb-8">
      <Panel title="1. Agree on what to build">
        <div className="grid sm:grid-cols-2 gap-6">
          <div><SectionLabel>It must</SectionLabel><Bullets items={requirements.functional} mark="✓" markClass="text-green-400" /></div>
          <div><SectionLabel>It should be</SectionLabel><Bullets items={requirements.quality} mark="✓" markClass="text-blue-400" /></div>
        </div>
      </Panel>

      <Panel title="2. Do the maths">
        <dl className="divide-y divide-surface-700">
          {estimates.map(e => (
            <div key={e.label} className="py-3 first:pt-0 last:pb-0 grid sm:grid-cols-[200px_1fr_auto] gap-x-6 gap-y-1 text-sm">
              <dt className="font-semibold text-gray-200">{e.label}</dt>
              <dd className="text-gray-400 font-mono text-[13px] break-words">{e.math}</dd>
              <dd className="font-semibold text-amber-300 sm:text-right">{e.result}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="3. Shape the API">
          <ul className="space-y-3">
            {api.map(a => (
              <li key={a.call} className="text-sm">
                <code className="block font-mono text-[13px] text-emerald-300 break-words">{a.call}</code>
                <span className="text-gray-400">{a.does}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="4. Decide what to store">
          <ul className="space-y-3">
            {data.map(d => (
              <li key={d.name} className="text-sm">
                <p><span className="font-semibold text-gray-100">{d.name}</span> <code className="font-mono text-[13px] text-sky-300 break-words">{d.fields}</code></p>
                <p className="text-gray-400">{d.why}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="5. Go deep on the hard parts">
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
          {deepDives.map(d => (
            <div key={d.title}>
              <h3 className="font-semibold text-gray-100 mb-1.5">{d.title}</h3>
              <p className="text-sm text-gray-300 leading-relaxed">{d.text}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="6. Defend your choices">
        <div className="overflow-x-auto -mx-5 sm:mx-0 px-5 sm:px-0">
          <table className="w-full text-sm text-left min-w-[560px]">
            <thead>
              <tr className="text-xs text-gray-400 border-b border-surface-600">
                <th scope="col" className="py-2 pr-4 font-semibold">Decision</th><th scope="col" className="py-2 pr-4 font-semibold">Pick</th><th scope="col" className="py-2 pr-4 font-semibold">Over</th><th scope="col" className="py-2 font-semibold">Because</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700">
              {tradeoffs.map(t => (
                <tr key={t.decision} className="align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold text-gray-200">{t.decision}</th>
                  <td className="py-3 pr-4 text-green-300">{t.pick}</td>
                  <td className="py-3 pr-4 text-gray-400">{t.over}</td>
                  <td className="py-3 text-gray-300">{t.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="7. Expect these follow-ups">
        <div className="divide-y divide-surface-700">
          {followups.map(f => (
            <details key={f.q} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer text-sm font-semibold text-gray-200 hover:text-white">{f.q}</summary>
              <p className="mt-2 pl-4 text-sm text-gray-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </Panel>
    </div>
  )
}
