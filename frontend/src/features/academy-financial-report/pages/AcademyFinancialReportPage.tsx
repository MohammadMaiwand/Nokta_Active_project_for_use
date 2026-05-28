import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/shared/components/Common';
import { api } from '@/services/apiClient';
import { formatCurrency } from '@/utils/formatters';
import { formatJalaliDate, getCurrentJalaliYearMonth } from '@/utils/date';

const quarterOptions = [
  { value: '1', label: 'ربع اول: حمل، ثور، جوزا' },
  { value: '2', label: 'ربع دوم: سرطان، اسد، سنبله' },
  { value: '3', label: 'ربع سوم: میزان، عقرب، قوس' },
  { value: '4', label: 'ربع چهارم: جدی، دلو، حوت' }
];

function formatAccountingCurrency(value: number, language?: string) {
  const amount = Number(value || 0);
  const absText = formatCurrency(Math.abs(amount), language);
  return amount < 0 ? `(${absText})` : absText;
}

export function AcademyFinancialReportPage() {
  const { t, i18n } = useTranslation();
  const currentJalali = getCurrentJalaliYearMonth();
  const fallbackNow = new Date();
  const initialHijriYear = currentJalali.year > 0 ? currentJalali.year : fallbackNow.getFullYear();
  const initialHijriMonth = currentJalali.month >= 1 && currentJalali.month <= 12 ? currentJalali.month : fallbackNow.getMonth() + 1;
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [hijriYear, setHijriYear] = useState(String(initialHijriYear));
  const [hijriMonth, setHijriMonth] = useState(String(initialHijriMonth));
  const [quarter, setQuarter] = useState('1');
  const [branchId, setBranchId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('all');

  const queryParams = useMemo(
    () => ({
      reportType,
      hijriYear,
      ...(reportType === 'monthly' ? { hijriMonth } : {}),
      ...(reportType === 'quarterly' ? { quarter } : {}),
      ...(branchId ? { branchId } : {}),
      paymentStatus
    }),
    [branchId, hijriMonth, hijriYear, paymentStatus, quarter, reportType]
  );

  const { data: branches } = useQuery({
    queryKey: ['academy-financial-report-branches'],
    queryFn: () => api.get('/branches', { params: { limit: 200 } }).then((res) => res.data.data)
  });

  const { data, isLoading } = useQuery({
    queryKey: ['academy-financial-report', queryParams],
    queryFn: () => api.get('/academy-financial-report', { params: queryParams }).then((res) => res.data.data)
  });
  const logoCandidates = ['/academy-logo.png', '/academy-logo.jpg', '/academy-logo.jpeg', '/academy-logo.svg', '/favicon.svg'];
  const [logoIndex, setLogoIndex] = useState(0);
  const logoSrc = logoCandidates[logoIndex] ?? '/favicon.svg';

  const downloadExport = async (format: 'excel' | 'pdf') => {
    const response = await api.get('/academy-financial-report/export', {
      params: { ...queryParams, format },
      responseType: 'blob'
    });
    const blob = new Blob([response.data], { type: format === 'pdf' ? 'application/pdf' : 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `academy-financial-report.${format === 'pdf' ? 'pdf' : 'csv'}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 print:space-y-3">
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 18mm 12mm 16mm 12mm;
          }
          .worksheet-print-shell {
            background: white !important;
            color: #111827 !important;
          }
          .print-header-fixed {
            position: fixed;
            top: 4mm;
            right: 12mm;
            left: 12mm;
            z-index: 10;
          }
          .print-footer-fixed {
            position: fixed;
            bottom: 4mm;
            right: 12mm;
            left: 12mm;
            z-index: 10;
          }
          .print-body-offset {
            margin-top: 34mm;
            margin-bottom: 18mm;
          }
          .worksheet-print-shell table,
          .worksheet-print-shell th,
          .worksheet-print-shell td {
            border-color: #334155 !important;
          }
        }
      `}</style>
      <div className="print:hidden">
        <PageHeader title="common.academy_financial_report" description="finance.academy_financial_report_desc" />
      </div>

      <Card className="print-header-fixed hidden print:block print:border print:border-slate-700 print:bg-white print:p-3">
        <div className="text-right">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <img
                src={logoSrc}
                alt="Nokta Academy"
                className="h-8 w-8 rounded-full border border-slate-300 object-cover"
                onError={() => {
                  setLogoIndex((current) => (current < logoCandidates.length - 1 ? current + 1 : current));
                }}
              />
              <div className="text-right">
                <h1 className="text-base font-bold text-slate-900">ورق گزارش مالی اکادمی</h1>
                <p className="text-[11px] text-slate-600">Nokta Academy</p>
              </div>
            </div>
            <div className="text-[11px] text-slate-700">
              <p>شماره سند: AFR-PRINT</p>
              <p>تاریخ چاپ: {formatJalaliDate(new Date(), i18n.resolvedLanguage)}</p>
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            نوع گزارش: {reportType === 'monthly' ? 'ماهوار' : reportType === 'quarterly' ? 'ربع‌وار' : 'سالانه'} | سال: {hijriYear}
            {reportType === 'monthly' ? ` | ماه: ${hijriMonth}` : ''}
            {reportType === 'quarterly' ? ` | ربع: ${quarter}` : ''}
          </p>
        </div>
      </Card>

      <Card className="p-4 print:hidden">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Select
            value={reportType}
            onChange={(value) => setReportType(String(value) as any)}
            options={[
              { value: 'monthly', label: 'ماهوار' },
              { value: 'quarterly', label: 'ربع‌وار' },
              { value: 'yearly', label: 'سالانه' }
            ]}
          />
          <Input value={hijriYear} onChange={(event) => setHijriYear(event.target.value)} placeholder="سال هجری شمسی" />
          {reportType === 'monthly' && <Input value={hijriMonth} onChange={(event) => setHijriMonth(event.target.value)} placeholder="ماه هجری شمسی" />}
          {reportType === 'quarterly' && <Select value={quarter} onChange={(value) => setQuarter(String(value))} options={quarterOptions} />}
          <Select value={branchId} onChange={(value) => setBranchId(String(value))} options={[{ value: '', label: 'همه نماینده‌گی‌ها' }, ...(branches ?? []).map((b: any) => ({ value: String(b._id), label: b.name }))]} />
          <Select
            value={paymentStatus}
            onChange={(value) => setPaymentStatus(String(value))}
            options={[
              { value: 'all', label: 'همه' },
              { value: 'paid', label: 'پرداخت‌شده' },
              { value: 'due', label: 'باقی‌مانده' }
            ]}
          />
        </div>
      </Card>

      <Card className="worksheet-print-shell print-body-offset overflow-x-auto border-slate-300 bg-white p-4 text-slate-900 print:rounded-none print:border print:p-3">
        <h2 className="mb-4 text-right text-lg font-bold">ورق گزارش مالی اکادمی</h2>
        <table className="min-w-full border border-slate-300 text-right text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-3 py-2">عنوان</th>
              <th className="border border-slate-300 px-3 py-2">مقدار</th>
              <th className="border border-slate-300 px-3 py-2">منبع</th>
            </tr>
          </thead>
          <tbody>
            {(data?.tableRows ?? []).map((row: any) => (
              <tr
                key={row.key}
                className={
                  row.key === 'net_profit'
                    ? 'bg-emerald-50'
                    : row.key === 'total_deductions' || row.key === 'total_expenses' || row.key === 'small_taxes'
                      ? 'bg-rose-50'
                      : row.key === 'total_revenue'
                        ? 'bg-sky-50'
                        : ''
                }
              >
                <td className="border border-slate-300 px-3 py-2 font-medium">{row.label}</td>
                <td className="border border-slate-300 px-3 py-2">
                  {row.key.includes('students') || row.key.includes('count')
                    ? row.value
                    : (
                      <span className={`inline-block min-w-[150px] text-right tabular-nums ${Number(row.value || 0) < 0 ? 'text-rose-700' : ''}`}>
                        {formatAccountingCurrency(Number(row.value || 0), i18n.resolvedLanguage)}
                      </span>
                    )}
                </td>
                <td className="border border-slate-300 px-3 py-2">{row.source}</td>
              </tr>
            ))}
            {isLoading && (
              <tr>
                <td colSpan={3} className="border border-slate-300 px-3 py-4 text-center text-slate-500">{t('common.loading')}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="bg-sky-100">
              <td className="border border-slate-300 px-3 py-2 font-bold">مجموع عواید</td>
              <td className="border border-slate-300 px-3 py-2 font-bold tabular-nums">{formatAccountingCurrency(Number(data?.totalsFooter?.totalRevenue || 0), i18n.resolvedLanguage)}</td>
              <td className="border border-slate-300" />
            </tr>
            <tr className="bg-amber-100">
              <td className="border border-slate-300 px-3 py-2 font-bold">مجموع مالیات</td>
              <td className="border border-slate-300 px-3 py-2 font-bold tabular-nums">{formatAccountingCurrency(Number(data?.totalsFooter?.totalTaxes || 0), i18n.resolvedLanguage)}</td>
              <td className="border border-slate-300" />
            </tr>
            <tr className="bg-rose-100">
              <td className="border border-slate-300 px-3 py-2 font-bold">مجموع مصارفات</td>
              <td className="border border-slate-300 px-3 py-2 font-bold tabular-nums">{formatAccountingCurrency(Number(data?.totalsFooter?.totalExpenses || 0), i18n.resolvedLanguage)}</td>
              <td className="border border-slate-300" />
            </tr>
            <tr className="bg-emerald-100">
              <td className="border border-slate-300 px-3 py-2 font-bold">مفاد خالص</td>
              <td className={`border border-slate-300 px-3 py-2 font-bold tabular-nums ${Number(data?.totalsFooter?.netProfit || 0) < 0 ? 'text-rose-700' : ''}`}>
                {formatAccountingCurrency(Number(data?.totalsFooter?.netProfit || 0), i18n.resolvedLanguage)}
              </td>
              <td className="border border-slate-300" />
            </tr>
          </tfoot>
        </table>
      </Card>

      <Card className="space-y-2 border-slate-300 bg-white p-4 text-slate-900 print:border print:p-3">
        <p className="text-right text-sm font-bold">توضیحات محاسبات</p>
        {(data?.explanations ?? []).map((text: string) => (
          <p key={text} className="text-right text-sm text-slate-700">- {text}</p>
        ))}
      </Card>

      <div className="flex gap-2 print:hidden">
        <Button onClick={() => { void downloadExport('pdf'); }}>خروجی PDF</Button>
        <Button variant="outline" onClick={() => { void downloadExport('excel'); }}>خروجی Excel</Button>
        <Button variant="outline" onClick={() => window.print()}>چاپ</Button>
      </div>
      <Card className="print-footer-fixed hidden border-slate-700 bg-white p-2 print:block">
        <p className="text-center text-[11px] text-slate-700">Nokta Academy • Financial Worksheet • A4 Print Layout</p>
      </Card>
    </div>
  );
}
