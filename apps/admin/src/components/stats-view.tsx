import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Ranked = { source: string; count: number };
export type Traffic = {
  sessions: number;
  devices: { mobile: number; desktop: number; tablet: number };
  sources: Ranked[];
  lead_sources: Ranked[];
  locations: { country: string | null; region: string | null; city: string | null; count: number }[];
  trend: { day: string; count: number }[];
};
export type StatsProps = {
  days: number;
  traffic: Traffic | null;
  funnel: Record<string, number> | null;
  totals: { partners: number | null; confirmed: number | null; cancelled: number | null; published: number | null; applications: number | null; pending: number | null };
  now: number;
};

const number = (value: number | null) => new Intl.NumberFormat("pt-MZ").format(value ?? 0);
const percent = (part: number, total: number) => `${total ? Math.round(part / total * 100) : 0}%`;
const dayLabel = (time: number) => new Intl.DateTimeFormat("pt-MZ", { day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(time);

/** Um ponto por dia; em 90 dias agrupa por semana. O último inclui sempre hoje (hora de Maputo). */
function series(trend: Traffic["trend"], days: number, now: number) {
  const today = Date.parse(`${new Date(now + 7200000).toISOString().slice(0, 10)}T00:00:00Z`);
  const size = days === 90 ? 7 : 1;
  const points = Math.ceil(days / size);
  return Array.from({ length: points }, (_, index) => {
    const to = today - (points - 1 - index) * size * 86400000;
    const from = Math.max(today - (days - 1) * 86400000, to - (size - 1) * 86400000);
    return {
      tick: dayLabel(to),
      label: from === to ? dayLabel(to) : `${dayLabel(from)} a ${dayLabel(to)}`,
      value: trend.reduce((total, entry) => {
        const date = Date.parse(`${entry.day}T00:00:00Z`);
        return date >= from && date <= to ? total + entry.count : total;
      }, 0),
    };
  });
}

function Trend({ traffic, days, now }: { traffic: Traffic | null; days: number; now: number }) {
  if (!traffic) return <p className="ops-empty">A medição de acessos está a ser preparada.</p>;
  if (!traffic.sessions) return <p className="ops-empty">As primeiras sessões aparecerão aqui.</p>;
  const points = series(traffic.trend, days, now);
  const top = Math.max(1, ...points.map((point) => point.value));
  const max = top <= 4 ? 4 : Math.ceil(top / 4) * 4;
  const every = days === 7 ? 1 : days === 30 ? 5 : 3;
  return <>
    <div className="stats-plot">
      <div className="stats-scale" aria-hidden="true"><span>{number(max)}</span><span>{number(max / 2)}</span><span>0</span></div>
      <ol className="stats-columns" aria-label="Sessões ao longo do período">
        {points.map((point, index) => <li key={point.label} tabIndex={0} aria-label={`${point.label}: ${point.value} sessões`}>
          <span className="stats-bar" style={{ height: `${point.value / max * 100}%` }} />
          <span className="stats-tip" aria-hidden="true"><strong>{number(point.value)}</strong> {point.label}</span>
          {(points.length - 1 - index) % every === 0 && <small aria-hidden="true">{point.tick}</small>}
        </li>)}
      </ol>
    </div>
  </>;
}

/** Aviso só quando há algo concreto a fazer no catálogo. */
function nextStep(published: number, pending: number) {
  const waiting = pending === 1 ? "1 anúncio à espera de revisão" : `${number(pending)} anúncios à espera de revisão`;
  const review = { href: "/anuncios", action: pending === 1 ? "Rever anúncio" : "Rever anúncios" };
  if (!published) return {
    title: "Ainda não há nada para reservar no site",
    text: pending ? `0 anúncios publicados e ${waiting}.` : "0 anúncios publicados. Fala com os parceiros para enviarem o primeiro.",
    ...(pending ? review : { href: "/parceiros", action: "Ver parceiros" }),
  };
  return pending ? { title: "Há anúncios por publicar", text: `Tens ${waiting}.`, ...review } : null;
}

export function StatsView({ days, traffic, funnel, totals, now }: StatsProps) {
  const sessions = traffic?.sessions ?? 0;
  const results = [
    { label: "Contas confirmadas", value: funnel ? number(funnel.signups ?? 0) : "—" },
    { label: "Pedidos de reserva", value: funnel ? number(funnel.requests ?? 0) : "—" },
    { label: "Candidaturas de parceiros", value: number(totals.applications) },
  ];
  const steps = [
    { label: "Sessões no site", count: sessions },
    { label: "Pesquisas com filtros", count: funnel?.searches ?? 0 },
    { label: "Ofertas vistas", count: funnel?.offer_views ?? 0 },
    { label: "Contas confirmadas", count: funnel?.signups ?? 0 },
    { label: "Pedidos de reserva", count: funnel?.requests ?? 0 },
    { label: "Pedidos confirmados", count: funnel?.confirmations ?? 0 },
  ];
  const stepMax = Math.max(1, ...steps.map((step) => step.count));
  const devices = traffic?.devices ?? { mobile: 0, desktop: 0, tablet: 0 };
  const deviceRows = [
    { label: "Telemóvel", value: devices.mobile, tone: "coral" },
    { label: "Computador", value: devices.desktop, tone: "navy" },
    { label: "Tablet", value: devices.tablet, tone: "grey" },
  ];

  // A base de dados devolve só os locais principais: o que sobra fica em "Outros".
  const places = traffic?.locations ?? [];
  const sum = (list: typeof places) => list.reduce((total, place) => total + place.count, 0);
  const home = sum(places.filter((place) => place.country === "MZ"));
  const abroad = sum(places.filter((place) => place.country && place.country !== "MZ"));
  const origins = [
    { label: "Moçambique", value: home, tone: "coral" },
    { label: "Exterior", value: abroad, tone: "navy" },
    { label: "Outros ou sem localização", value: Math.max(0, sessions - home - abroad), tone: "grey" },
  ].filter((origin) => origin.value > 0);
  const countryNames = new Intl.DisplayNames(["pt-MZ"], { type: "region" });
  const cities = places.filter((place) => place.country).slice(0, 5).map((place) => ({
    name: `${place.city || place.region || "Cidade não identificada"}${place.country === "MZ" ? "" : `, ${countryNames.of(place.country!) || place.country}`}`,
    value: place.count,
  }));

  const [main, ...others] = traffic?.sources ?? [];
  const leads = (traffic?.lead_sources ?? []).map((source) => `${source.source} ${number(source.count)}`).join(" · ");
  const catalog = [
    { label: "Reservas confirmadas", value: totals.confirmed },
    { label: "Reservas canceladas", value: totals.cancelled },
    { label: "Anúncios publicados", value: totals.published },
    { label: "Parceiros aprovados", value: totals.partners },
  ];
  const step = nextStep(totals.published ?? 0, totals.pending ?? 0);

  return <main id="main" className="shell ops-dashboard stats">
    <header className="stats-head">
      <h1>Estatísticas</h1>
      <nav className="ops-period" aria-label="Período de análise">{[7, 30, 90].map((period) => <Link key={period} href={`/estatisticas?dias=${period}`} aria-current={days === period ? "page" : undefined}>{period} dias</Link>)}</nav>
    </header>

    <section className="stats-hero">
      <div className="stats-hero-main">
        <h2>Sessões no site</h2>
        <strong className="stats-hero-number">{traffic ? number(sessions) : "—"}</strong>
        <Trend traffic={traffic} days={days} now={now} />
      </div>
      <dl className="stats-results">{results.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>

    {step && <section className="stats-next" aria-label="O que fazer a seguir">
      <div><h2>{step.title}</h2><p>{step.text}</p></div>
      <Button asChild><Link href={step.href}>{step.action}<ArrowRight size={17} aria-hidden="true" /></Link></Button>
    </section>}

    <div className="stats-row">
      <section className="stats-card stats-card-wide">
        <h2>Do site à reserva</h2>
        <p className="stats-note">Contagens de eventos, não de pessoas únicas</p>
        {funnel ? <ol className="stats-funnel">{steps.map((item) => <li key={item.label}>
          <span>{item.label}</span>
          <span className="stats-funnel-track" aria-hidden="true"><span style={{ width: `${item.count / stepMax * 100}%` }} /></span>
          <strong>{number(item.count)}</strong>
        </li>)}</ol> : <p className="ops-empty">A medição do funil está a ser preparada.</p>}
      </section>

      <section className="stats-card">
        <h2>De onde nos visitam</h2>
        <p className="stats-note">Localização aproximada pela rede</p>
        {origins.length ? <>
          <div className="stats-split" aria-hidden="true">{origins.map((origin) => <span key={origin.label} data-tone={origin.tone} style={{ flexGrow: origin.value }} />)}</div>
          <ul className="stats-legend">{origins.map((origin) => <li key={origin.label}><i data-tone={origin.tone} aria-hidden="true" />{origin.label} <strong>{number(origin.value)}</strong></li>)}</ul>
          <ul className="stats-cities">{cities.map((city) => <li key={city.name}><span>{city.name}</span><strong>{number(city.value)}</strong></li>)}</ul>
          {abroad > 0 && <p className="stats-note">Parte do tráfego exterior pode ser de servidores e não de pessoas.</p>}
        </> : <p className="ops-empty">A localização das novas visitas aparecerá aqui.</p>}
      </section>
    </div>

    <div className="stats-row">
      <section className="stats-card">
        <h2>Dispositivos</h2>
        {sessions ? <>
          <div className="stats-split stats-split-tall" aria-hidden="true">{deviceRows.filter((row) => row.value > 0).map((row) => <span key={row.label} data-tone={row.tone} style={{ flexGrow: row.value }}>{row.value / sessions >= .12 ? percent(row.value, sessions) : ""}</span>)}</div>
          <ul className="stats-legend">{deviceRows.map((row) => <li key={row.label}><i data-tone={row.tone} aria-hidden="true" />{row.label} <strong>{percent(row.value, sessions)}</strong> · {number(row.value)}</li>)}</ul>
        </> : <p className="ops-empty">Ainda não há sessões para comparar.</p>}
      </section>

      <section className="stats-card">
        <h2>Origem das visitas</h2>
        {main ? <>
          <p className="stats-source"><strong>{percent(main.count, sessions)}</strong><span>{main.source} ({number(main.count)} sessões)</span></p>
          {others.length > 0 && <ul className="stats-cities">{others.map((source) => <li key={source.source}><span>{source.source}</span><strong>{number(source.count)}</strong></li>)}</ul>}
          {main.source === "Direto" && <p className="stats-note">Ligações das redes sociais sem marcação também contam como directas. Marca as que partilhares para as distinguir.</p>}
          {leads && <p className="stats-note">Candidaturas de parceiros por origem: {leads}</p>}
        </> : <p className="ops-empty">As origens aparecerão com as primeiras sessões.</p>}
      </section>
    </div>

    <dl className="stats-totals">{catalog.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{number(value)}</dd></div>)}</dl>
    <p className="ops-data-note">Reservas confirmadas e canceladas nos últimos {days} dias. Representam pedidos, não pagamentos recebidos.</p>
  </main>;
}
