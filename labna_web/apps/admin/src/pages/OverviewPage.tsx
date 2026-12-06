import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { DashboardMetrics, OrderStatus } from '@labna/contracts';
import { useDashboardMetrics } from '../api/queries';
import { Spinner, Notice } from '../components/Primitives';
import { ar } from '../lib/format';

const statusLabel: Record<OrderStatus, string> = {
  pending: 'قيد المراجعة', confirmed: 'مؤكد', preparing: 'جارٍ التحضير',
  ready: 'جاهز', out_for_delivery: 'خرج للتوصيل', completed: 'مكتمل', cancelled: 'ملغي',
};
const statuses = Object.keys(statusLabel) as OrderStatus[];
const numbers = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });
const dates = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dateInput = (date: Date) => date.toISOString().slice(0, 10);
const money = (minor: number, currency: string) => `${numbers.format(minor / 100)} ${currency === 'EGP' ? 'ج.م.' : currency}`;

function orderCount(count: number) {
  if (count === 1) return 'طلب واحد';
  if (count === 2) return 'طلبان';
  return `${numbers.format(count)} ${count % 100 >= 3 && count % 100 <= 10 ? 'طلبات' : 'طلب'}`;
}

function StockSummary({ data }: { data: DashboardMetrics }) {
  const out = data.outOfStockCount;
  const low = data.lowStockCount;
  return (
    <section className={`stock-summary${low ? ' stock-summary--attention' : ''}`} aria-label="المخزون الحالي">
      <span className="stock-symbol" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5" />
        </svg>
      </span>
      <div>
        <small>المخزون الحالي · جميع الفروع</small>
        <h2>{out ? `نفد المخزون: ${numbers.format(out)}` : low ? `مخزون منخفض: ${numbers.format(low)}` : 'المخزون مستقر'}</h2>
        <p>{low ? 'يُحسب كل حجم من المنتج بشكل مستقل في كل فرع.' : 'لا توجد أصناف نافدة أو عند حد التنبيه.'}</p>
      </div>
      <div className="stock-links">
        {out > 0 && <Link to="/inventory?stock=out">عرض الأصناف النافدة <span aria-hidden="true">←</span></Link>}
        {low > out && <Link to="/inventory?stock=low">عرض كل المخزون المنخفض ({numbers.format(low)})</Link>}
      </div>
    </section>
  );
}

const dayMs = 86400_000;
const percent = new Intl.NumberFormat('ar-EG', { style: 'percent', maximumFractionDigits: 1 });
const shortDate = new Intl.DateTimeFormat('ar-EG', { month: 'short', day: 'numeric', timeZone: 'UTC' });
function weekStart(timestamp: number) {
  return timestamp - ((new Date(timestamp).getUTCDay() + 6) % 7) * dayMs;
}

function Change({ value, previous }: { value: number; previous: number }) {
  if (!previous) return <span className="metric-change">لا توجد قيمة سابقة للمقارنة</span>;
  const delta = (value - previous) / previous;
  if (!delta) return <span className="metric-change">دون تغيير</span>;
  return <span className={`metric-change ${delta > 0 ? 'increase' : 'decrease'}`}>{delta > 0 ? 'ارتفاع' : 'انخفاض'} {percent.format(Math.abs(delta))}</span>;
}

function SalesCard({ data }: { data: DashboardMetrics }) {
  const [weekly, setWeekly] = useState(false);
  const [metric, setMetric] = useState<'revenueMinor' | 'ordersCount'>('revenueMinor');
  const rows = weekly
    ? data.salesByWeek.map(({ week, ...values }) => {
      const [year, number] = week.split('-W').map(Number);
      // January 4 always belongs to ISO week 1.
      const time = weekStart(Date.UTC(year, 0, 4)) + (number - 1) * 7 * dayMs;
      return { ...values, time, label: `أسبوع ${dates.format(time)}` };
    })
    : data.salesByDay.map(({ date, ...values }) => ({ ...values, time: Date.parse(date), label: dates.format(new Date(date)) }));
  const fromDay = Date.parse(data.range.from.slice(0, 10));
  const toDay = Date.parse(data.range.to.slice(0, 10));
  const start = weekly ? weekStart(fromDay) : fromDay;
  const step = weekly ? 7 * dayMs : dayMs;
  const slots = Math.floor((toDay - start) / step) + 1;
  const peak = rows.reduce((max, row) => Math.max(max, row[metric]), 0);
  const formatMetric = (value: number) => metric === 'revenueMinor' ? money(value, data.currencyCode) : numbers.format(value);
  const width = Math.min(4, 70 / slots);
  return (
    <section className="insight-card">
      <header className="insight-heading">
        <h2>المبيعات {weekly ? 'الأسبوعية' : 'اليومية'}</h2>
        <label className="chart-metric">المؤشر
          <select value={metric} onChange={event => setMetric(event.target.value === 'ordersCount' ? 'ordersCount' : 'revenueMinor')}>
            <option value="revenueMinor">الإيرادات</option><option value="ordersCount">عدد الطلبات</option>
          </select>
        </label>
        <div className="sales-switch" role="group" aria-label="تجميع المبيعات">
          <button type="button" aria-pressed={!weekly} onClick={() => setWeekly(false)}>يومي</button>
          <button type="button" aria-pressed={weekly} onClick={() => setWeekly(true)}>أسبوعي</button>
        </div>
      </header>
      {rows.length === 0 ? <p className="hint">لا توجد مبيعات في الفترة المحددة.</p> :
        <>
        <figure className="time-chart">
          <div className="time-chart__scale" aria-hidden="true"><span>{formatMetric(peak)}</span><span>٠</span></div>
          <svg role="img" aria-label={`تطور ${metric === 'ordersCount' ? 'عدد الطلبات' : 'الإيرادات'}، أعلى قيمة ${formatMetric(peak)}. القيم متاحة في تفاصيل الرسم.`} width="100%" height="146">
            {rows.map(row => {
              const height = peak ? row[metric] / peak * 100 : 0;
              const center = ((row.time - start) / step + 0.5) / slots * 100;
              return <rect key={row.time} x={`${center - width / 2}%`} width={`${width}%`} y={`${100 - height}%`} height={`${height}%`} rx="2"><title>{row.label} · {formatMetric(row[metric])}</title></rect>;
            })}
          </svg>
          <figcaption><span>{shortDate.format(fromDay)}</span><span>{shortDate.format(toDay)}</span></figcaption>
        </figure>
        <details className="chart-values"><summary>تفاصيل الرسم · الفترات التي بها طلبات</summary>
        <ol className="sales-series">{rows.map(row => (
          <li key={row.label}>
            <div className="sales-line"><strong>{row.label}</strong><span>{orderCount(row.ordersCount)}</span><b>{money(row.revenueMinor, data.currencyCode)}</b></div>
          </li>
        ))}</ol></details>
        </>}
    </section>
  );
}

export function OverviewPage() {
  const [draft, setDraft] = useState(() => {
    const now = Date.now();
    return { from: dateInput(new Date(now - 29 * 86400_000)), to: dateInput(new Date(now)) };
  });
  const [period, setPeriod] = useState(draft);
  const dashboard = useDashboardMetrics({ from: `${period.from}T00:00:00.000Z`, to: `${period.to}T23:59:59.999Z` });
  const data = dashboard.data;
  const activeStatuses = statuses.filter(status => data?.ordersByStatus[status]);
  const allOrders = data ? Object.values(data.ordersByStatus).reduce((sum, count) => sum + count, 0) : 0;
  const completed = data?.ordersByStatus.completed ?? 0;
  const cancelled = data?.ordersByStatus.cancelled ?? 0;
  const open = allOrders - completed - cancelled;

  return (
    <div className="overview">
      <header className="overview-header">
        <div><p className="overview-caption">لبنة / نظرة عامة</p><h1>لوحة الأداء</h1></div>
        <form className="overview-period" onSubmit={event => { event.preventDefault(); setPeriod(draft); }}>
          <label>من<input type="date" required max={draft.to} value={draft.from} onChange={event => setDraft({ ...draft, from: event.target.value })} /></label>
          <label>إلى<input type="date" required min={draft.from} value={draft.to} onChange={event => setDraft({ ...draft, to: event.target.value })} /></label>
          <button className="primary" type="submit">تطبيق الفترة</button>
        </form>
      </header>
      {dashboard.isPending && <Spinner label="جارٍ تحميل مؤشرات الأداء…" />}
      {dashboard.isError && <Notice tone="error">تعذر تحميل مؤشرات الأداء. <button type="button" className="ghost" onClick={() => void dashboard.refetch()}>إعادة المحاولة</button></Notice>}
      {data && <>
        <StockSummary data={data} />
        <section aria-label="مؤشرات الفترة">
          <header className="insight-heading"><h2>ملخص المبيعات</h2><small>{dates.formatRange(new Date(data.range.from), new Date(data.range.to))}</small></header>
          <div className="overview-metrics">
            <article><h3>الإيرادات</h3><strong>{money(data.revenueMinor, data.currencyCode)}</strong><Change value={data.revenueMinor} previous={data.previousPeriod.revenueMinor} /><small>تشمل التوصيل بعد خصم التخفيضات</small></article>
            <article><h3>الطلبات</h3><strong>{numbers.format(data.ordersCount)}</strong><Change value={data.ordersCount} previous={data.previousPeriod.ordersCount} /><small>الطلبات غير الملغاة خلال الفترة</small></article>
            <article><h3>متوسط قيمة الطلب</h3><strong>{money(data.averageOrderValueMinor, data.currencyCode)}</strong><Change value={data.averageOrderValueMinor} previous={data.previousPeriod.averageOrderValueMinor} /><small>الإيرادات مقسومة على عدد الطلبات غير الملغاة</small></article>
          </div>
          <p className="comparison-note">التغيّر مقارنة بالفترة السابقة مباشرةً وبنفس المدة.</p>
        </section>
        <div className="overview-details">
          <SalesCard data={data} />
          <section className="insight-card">
            <header className="insight-heading"><h2>الطلبات حسب الحالة</h2><small>{orderCount(allOrders)}</small></header>
            {allOrders === 0 ? <p className="hint">لا توجد طلبات في الفترة المحددة.</p> :
              <>
              <div className="fulfilment">
                <div className="fulfilment-ring" aria-hidden="true" style={{ background: `conic-gradient(var(--green-soft) 0 ${completed / allOrders * 100}%, #bb5d43 0 ${(completed + cancelled) / allOrders * 100}%, #dba943 0)` }}>
                  <b>{percent.format(completed / allOrders)}</b>
                </div>
                <dl>
                  <div><dt>نسبة الاكتمال</dt><dd>{percent.format(completed / allOrders)}</dd></div>
                  <div><dt>نسبة الإلغاء</dt><dd>{percent.format(cancelled / allOrders)}</dd></div>
                  <div><dt>طلبات مفتوحة</dt><dd>{numbers.format(open)}</dd></div>
                </dl>
              </div>
              <ul className="order-breakdown">{activeStatuses.map(status => (
                <li key={status}><span>{statusLabel[status]}</span>
                  <div className="overview-track" aria-hidden="true"><i style={{ width: `${100 * data.ordersByStatus[status] / allOrders}%` }} /></div>
                  <strong>{numbers.format(data.ordersByStatus[status])}</strong>
                </li>
              ))}</ul></>}
          </section>
          <section className="insight-card">
            <header className="insight-heading"><h2>أداء الفروع</h2><small>أعلى خمسة فروع إيرادًا</small></header>
            {data.topBranches.length === 0 ? <p className="hint">لا توجد مبيعات للفروع خلال الفترة.</p> :
              <ol className="branch-ranking">{data.topBranches.map(branch => {
                const share = data.revenueMinor ? branch.revenueMinor / data.revenueMinor : 0;
                return <li key={branch.branchID}>
                  <div className="sales-line"><strong>{branch.name?.ar || branch.branchID}</strong><b>{money(branch.revenueMinor, data.currencyCode)}</b></div>
                  <div className="overview-track" aria-hidden="true"><i style={{ width: `${share * 100}%` }} /></div>
                  <small>{orderCount(branch.ordersCount)} · {percent.format(share)} من إجمالي الإيرادات</small>
                </li>;
              })}</ol>}
          </section>
          <section className="insight-card">
            <header className="insight-heading"><h2>أفضل المنتجات</h2><small>حسب الوحدات المبيعة</small></header>
            {data.topProducts.length === 0 ? <p className="hint">لا توجد مبيعات في الفترة المحددة.</p> :
              <ol className="product-ranking">{data.topProducts.map((product, index) => (
                <li key={product.productID}><span className="rank" aria-hidden="true">{numbers.format(index + 1)}</span>
                  <div><strong>{ar(product.name)}</strong><small>{numbers.format(product.unitsSold)} وحدة · {money(product.revenueMinor, data.currencyCode)}</small></div>
                </li>
              ))}</ol>}
          </section>
        </div>
      </>}
    </div>
  );
}
