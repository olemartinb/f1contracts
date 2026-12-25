// Reported base salaries of every driver on the grid for one season (/salaries).
import { ArrowUpRight } from 'lucide-react';
import { driverById, driverPath, getTeam } from '../data';
import { forbes, salaries, salariesUpdated, salarySeason, salarySource } from '../data/salaries';
import { formatDate, href, t } from '../i18n';
import { tx } from '../i18n/extra';
import { Eyebrow, H2, Page, PageTitle } from '../components/Shell';
import { salaryMoney } from '../money';
import { salariesFaq } from '../seo-extra';
import { Faq } from './DriverPage';

export function SalariesPage() {
  const tr = t();
  const x = tx();
  const s = x.salaries;
  const top = salaries[0]?.max ?? salaries[0]?.min ?? 1;
  const forbesDriver = driverById.get(forbes.driver);

  return (
    <Page more crumbs={[{ name: tr.crumbs.home, href: '/' }, { name: x.crumbs.salaries, href: '/salaries' }]}>
      <Eyebrow>{s.eyebrow}</Eyebrow>
      <PageTitle main={s.h1} outline={s.h1b(salarySeason)} />
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{s.lede(salarySeason)}</p>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="text-muted">{s.source}:</span>
        <a
          href={salarySource.url}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1 font-semibold text-flag underline-offset-4 hover:underline"
        >
          {salarySource.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        <span className="text-sm text-muted">
          <time dateTime={salariesUpdated}>{tr.updatedOn(formatDate(salariesUpdated))}</time>
        </span>
      </p>

      <table className="mt-10 w-full border-collapse border-2 border-line text-left">
        <thead>
          <tr className="border-b-2 border-line text-xs font-semibold uppercase tracking-widest text-muted">
            <th scope="col" className="w-10 py-3 pl-3 pr-1 sm:pl-4">
              #
            </th>
            <th scope="col" className="px-3 py-3">
              {s.colDriver}
            </th>
            <th scope="col" className="w-[38%] px-3 py-3">
              {s.colSalary}
            </th>
            <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell">
              {s.colUntil}
            </th>
          </tr>
        </thead>
        <tbody>
          {salaries.map((row, i) => {
            const d = row.driver;
            const rank = salaries.findIndex((r) => r.min === row.min) + 1;
            return (
              <tr key={d.id} className="border-b border-line align-middle">
                <td className="py-3 pl-3 pr-1 font-cond text-lg font-black italic tabular-nums text-muted sm:pl-4">
                  {rank === i + 1 ? rank : ''}
                </td>
                <th scope="row" className="relative px-3 py-3 font-normal">
                  <a href={href(driverPath(d))} className="stretch font-cond text-lg font-black uppercase italic leading-tight hover:text-flag">
                    {d.name}
                  </a>
                  <span className="block text-sm text-muted">
                    {getTeam(d.team).name}
                    <span className="sm:hidden">
                      {' · '}
                      {s.colUntil} {d.contractEnd}
                    </span>
                  </span>
                </th>
                <td className="px-3 py-3">
                  <span className="block font-semibold tabular-nums">{salaryMoney(row)}</span>
                  <span className="mt-1.5 block h-1.5 w-full" aria-hidden>
                    <span
                      className="block h-full rounded-r-full bg-flag"
                      style={{ width: `${Math.max(1.5, ((row.max ?? row.min) / top) * 100)}%` }}
                    />
                  </span>
                </td>
                <td className="hidden px-3 py-3 text-right font-cond text-lg font-extrabold italic tabular-nums sm:table-cell">
                  {d.contractEnd}
                  {(d.optionYear || d.optionBeyond) && <span className="text-flag">+</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {forbesDriver && (
        <p className="mt-4 max-w-2xl text-sm text-muted">
          {s.forbesNote(forbes.year, forbesDriver.name, salaryMoney({ min: forbes.amount }))}{' '}
          <a href={forbes.source.url} target="_blank" rel="noopener" className="font-semibold text-flag hover:underline">
            {forbes.source.label}
          </a>
        </p>
      )}

      <H2>{tr.driver.questions}</H2>
      <Faq items={salariesFaq()} />
    </Page>
  );
}
