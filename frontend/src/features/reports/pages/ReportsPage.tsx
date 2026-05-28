import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, CartesianGrid, Legend, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { PageHeader } from '@/shared/components/Common';
import { reportsService } from '@/features/reports/services/reportsService';
import { formatCurrency, formatDate, formatNumber } from '@/utils/formatters';

const COLORS = ['#38bdf8', '#22c55e', '#f97316', '#a855f7', '#fb7185', '#facc15'];
const chartAxisColor = 'var(--color-text-soft)';
const chartGridColor = 'rgba(148,163,184,0.2)';

const reportTypes = ['financial', 'attendance', 'academic', 'security', 'operations'] as const;

export function ReportsPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [reportType, setReportType] = useState<(typeof reportTypes)[number]>('financial');
  const [generateStatus, setGenerateStatus] = useState('');

  const { data, isError } = useQuery({
    queryKey: ['reports-analytics'],
    queryFn: reportsService.analytics
  });

  const { data: savedReports = [] } = useQuery({
    queryKey: ['reports-list'],
    queryFn: reportsService.list
  });

  const generateMutation = useMutation({
    mutationFn: () => reportsService.generate({ type: reportType }),
    onSuccess: () => {
      setGenerateStatus(t('reports.generate_success'));
      queryClient.invalidateQueries({ queryKey: ['reports-list'] });
    },
    onError: () => setGenerateStatus(t('reports.generate_failed'))
  });

  const cards = data?.cards;
  const charts = data?.charts;
  const reportCards = [
    { key: 'totalStudents', label: t('dashboard.total_students'), value: cards?.totalStudents },
    { key: 'totalTeachers', label: t('dashboard.total_teachers'), value: cards?.totalTeachers },
    { key: 'totalClasses', label: t('dashboard.total_classes'), value: cards?.totalClasses },
    { key: 'totalExams', label: t('dashboard.total_exams'), value: cards?.totalExams },
    { key: 'totalResults', label: t('dashboard.total_results'), value: cards?.totalResults },
    { key: 'totalBranches', label: t('dashboard.total_branches'), value: cards?.totalBranches },
    { key: 'totalIncome', label: t('common.total_income'), value: cards?.totalIncome, currency: true },
    { key: 'monthlyRevenue', label: t('finance.monthly_revenue'), value: cards?.monthlyRevenue, currency: true },
    { key: 'monthlyExpenses', label: t('finance.monthly_expenses'), value: cards?.monthlyExpenses, currency: true },
    {
      key: 'attendanceSummary',
      label: t('attendance.attendance_summary'),
      value: (cards?.attendanceSummary?.present ?? 0) + (cards?.attendanceSummary?.absent ?? 0)
    },
    { key: 'paymentSummary', label: t('payments.payment_summary'), value: cards?.paymentSummary?.totalCollected, currency: true }
  ];

  const reportTypeOptions = useMemo(
    () => reportTypes.map((type) => ({ value: type, label: t(`reports.type_${type}`) })),
    [t]
  );

  return (
    <div className="space-y-6">
      <PageHeader title="common.reports" description="reports.summary" />

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-sm text-slate-600 dark:text-slate-300">{t('reports.generate_type')}</label>
            <Select value={reportType} options={reportTypeOptions} placeholder={t('reports.generate_type')} onChange={(value) => setReportType(String(value) as (typeof reportTypes)[number])} />
          </div>
          <Button type="button" disabled={generateMutation.isPending} onClick={() => generateMutation.mutate()}>
            {generateMutation.isPending ? t('common.loading') : t('reports.generate_report')}
          </Button>
        </div>
        {generateStatus && <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{generateStatus}</p>}
      </Card>

      {isError && (
        <Card className="border-rose-500/30 bg-rose-500/10 p-6 text-rose-700 dark:text-rose-200">{t('errors.unable_load_records')}</Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {reportCards.map((card) => (
          <Card key={card.key} className="p-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">
              {card.currency ? formatCurrency(card.value, i18n.resolvedLanguage) : formatNumber(card.value, i18n.resolvedLanguage)}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{t('reports.student_growth')}</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.studentGrowth ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="label" stroke={chartAxisColor} />
                <YAxis stroke={chartAxisColor} />
                <Tooltip />
                <Bar dataKey="total" fill="#38bdf8" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{t('reports.payment_growth')}</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.paymentGrowth ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="label" stroke={chartAxisColor} />
                <YAxis stroke={chartAxisColor} />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#22c55e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{t('reports.expense_comparison')}</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.expenseComparison ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="label" stroke={chartAxisColor} />
                <YAxis stroke={chartAxisColor} />
                <Tooltip />
                <Bar dataKey="total" fill="#f97316" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{t('reports.attendance_trend')}</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.attendanceTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="label" stroke={chartAxisColor} />
                <YAxis stroke={chartAxisColor} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#22c55e" strokeWidth={3} />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={3} />
                <Line type="monotone" dataKey="late" stroke="#facc15" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">{t('reports.expense_breakdown')}</p>
        <div className="mt-6 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={charts?.expenseBreakdown ?? []} dataKey="total" nameKey="category" outerRadius={120}>
                {(charts?.expenseBreakdown ?? []).map((entry, index) => (
                  <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-6">
        <p className="mb-4 text-sm uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">{t('reports.saved_reports')}</p>
        <div className="grid gap-3">
          {savedReports.map((report: any) => (
            <div key={report._id ?? report.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{report.title ?? t(`reports.type_${report.type}`)}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{t(`reports.type_${report.type}`)} · {report.periodKey}</p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-700 dark:text-emerald-300">
                  {report.status ?? 'generated'}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{formatDate(report.createdAt, i18n.resolvedLanguage)}</p>
            </div>
          ))}
          {!savedReports.length && <p className="text-slate-500 dark:text-slate-400">{t('reports.no_saved_reports')}</p>}
        </div>
      </Card>
    </div>
  );
}
