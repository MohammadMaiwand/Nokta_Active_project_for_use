import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Receipt, Wallet } from 'lucide-react';
import { PageHeader } from '@/shared/components/Common';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/services/apiClient';
import { formatCurrency } from '@/utils/formatters';
import { formatJalaliDate, getCurrentJalaliYearMonth } from '@/utils/date';
import { JalaliDateInput } from '@/components/forms/JalaliDateInput';
import { formatIsoToJalaliInput, isValidJalaliDateInput, jalaliInputToIsoDate } from '@/utils/jalaliDateInput';

type PaymentMode = 'student_fee' | 'employee_salary';
type EmployeeRole = 'teacher' | 'manager';

function salaryTax(grossInput: number) {
  const grossSalary = Math.max(0, Number(grossInput || 0));
  if (grossSalary <= 5000) {
    return {
      grossSalary,
      taxAmount: 0,
      netSalary: grossSalary,
      taxCategory: 'معاف از مالیه',
      taxExplanation: 'معاش ماهوار تا ۵,۰۰۰ افغانی از مالیه دولتی معاف است.'
    };
  }
  if (grossSalary <= 12500) {
    const taxAmount = Number(((grossSalary - 5000) * 0.02).toFixed(2));
    return {
      grossSalary,
      taxAmount,
      netSalary: Number((grossSalary - taxAmount).toFixed(2)),
      taxCategory: 'کتگوری ۲٪',
      taxExplanation: 'فقط مقدار بالاتر از ۵,۰۰۰ افغانی شامل مالیه ۲٪ می‌شود.'
    };
  }
  if (grossSalary <= 100000) {
    const taxAmount = Number((150 + (grossSalary - 12500) * 0.1).toFixed(2));
    return {
      grossSalary,
      taxAmount,
      netSalary: Number((grossSalary - taxAmount).toFixed(2)),
      taxCategory: 'کتگوری ۱۰٪',
      taxExplanation: '۱۵۰ افغانی مالیه ثابت + ۱۰٪ از مقدار بالاتر از ۱۲,۵۰۰ افغانی.'
    };
  }
  const taxAmount = Number((8900 + (grossSalary - 100000) * 0.2).toFixed(2));
  return {
    grossSalary,
    taxAmount,
    netSalary: Number((grossSalary - taxAmount).toFixed(2)),
    taxCategory: 'کتگوری ۲۰٪',
    taxExplanation: '۸,۹۰۰ افغانی مالیه ثابت + ۲۰٪ از مقدار بالاتر از ۱۰۰,۰۰۰ افغانی.'
  };
}

export function PaymentsPage() {
  const queryClient = useQueryClient();
  const current = getCurrentJalaliYearMonth();
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('student_fee');
  const [branchId, setBranchId] = useState('');
  const [employeeRole, setEmployeeRole] = useState<EmployeeRole>('teacher');
  const [form, setForm] = useState({
    studentId: '',
    amount: '',
    discount: '',
    paymentDate: formatIsoToJalaliInput(new Date()),
    method: 'cash',
    referenceNumber: '',
    notes: '',
    employeeId: '',
    salaryMonth: String(current.month || 1),
    salaryYear: String(current.year || 1405),
    salaryType: 'fixed',
    grossSalary: ''
  });
  const [message, setMessage] = useState('');

  const { data: branches = [] } = useQuery({
    queryKey: ['payment-branches'],
    queryFn: () => api.get('/branches', { params: { limit: 200 } }).then((res) => res.data.data ?? [])
  });

  const { data: students = [], isFetching: studentsLoading } = useQuery({
    queryKey: ['payment-students', branchId],
    enabled: paymentMode === 'student_fee',
    queryFn: () => api.get('/students', { params: { limit: 1000, status: 'active', ...(branchId ? { branchId } : {}) } }).then((res) => res.data.data ?? [])
  });

  const { data: employees = [], isFetching: employeesLoading } = useQuery({
    queryKey: ['payment-payees', employeeRole, branchId],
    enabled: paymentMode === 'employee_salary',
    queryFn: () => api.get('/payments/payees', { params: { role: employeeRole, ...(branchId ? { branchId } : {}) } }).then((res) => res.data.data ?? [])
  });

  const { data: salaryTaxReport } = useQuery({
    queryKey: ['payment-employee-tax', employeeRole, branchId, form.salaryYear, form.salaryMonth],
    enabled: paymentMode === 'employee_salary',
    queryFn: () => api.get('/employee-tax', {
      params: {
        role: employeeRole,
        ...(branchId ? { branchId } : {}),
        hijriYear: form.salaryYear,
        hijriMonth: form.salaryMonth
      }
    }).then((res) => res.data.data ?? res.data)
  });

  const selectedStudent = students.find((student: any) => String(student._id) === form.studentId);
  const selectedEmployee = employees.find((employee: any) => String(employee.value) === form.employeeId);
  const selectedSalaryTaxRecord = (salaryTaxReport?.records ?? []).find((record: any) => String(record.employeeId) === form.employeeId && !record.settingMissing);

  const grossFromEmployee = useMemo(() => {
    if (!selectedEmployee) return Number(form.grossSalary || 0);
    const fixed = Number(selectedEmployee.fixedSalary || 0);
    const percentage = Number(selectedEmployee.percentageRate || 0);
    if (form.salaryType === 'fixed') return fixed || Number(form.grossSalary || 0);
    if (form.salaryType === 'percentage') return Number(form.grossSalary || 0);
    return fixed + Number(form.grossSalary || 0) * (percentage / 100);
  }, [form.grossSalary, form.salaryType, selectedEmployee]);

  const tax = selectedSalaryTaxRecord
    ? {
        grossSalary: Number(selectedSalaryTaxRecord.grossSalary || 0),
        taxAmount: Number(selectedSalaryTaxRecord.taxAmount || 0),
        netSalary: Number(selectedSalaryTaxRecord.netSalary || 0),
        taxCategory: selectedSalaryTaxRecord.taxCategory || '',
        taxExplanation: selectedSalaryTaxRecord.taxExplanation || ''
      }
    : salaryTax(paymentMode === 'employee_salary' ? grossFromEmployee : 0);

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments-list'],
    queryFn: () => api.get('/payments', { params: { limit: 1000 } }).then((res) => res.data.data ?? [])
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!isValidJalaliDateInput(form.paymentDate)) {
        throw new Error('تاریخ باید به شکل هجری شمسی باشد، مثلاً 1405/2/1');
      }
      const paymentDate = jalaliInputToIsoDate(form.paymentDate);
      const payload = paymentMode === 'student_fee'
        ? {
            paymentType: 'student_fee',
            studentId: form.studentId,
            amount: Number(form.amount || 0) - Number(form.discount || 0),
            branchId: branchId || undefined,
            paymentDate,
            method: form.method,
            referenceNumber: form.referenceNumber,
            notes: form.notes
          }
        : {
            paymentType: 'employee_salary',
            paymentFor: employeeRole === 'manager' ? 'manager_salary' : 'teacher_salary',
            employeeRole,
            payeeRole: employeeRole,
            employeeId: form.employeeId,
            payeeUserId: form.employeeId,
            amount: Number(tax.netSalary || 0),
            grossSalary: Number(tax.grossSalary || 0),
            salaryMonth: Number(form.salaryMonth),
            salaryYear: Number(form.salaryYear),
            branchId: branchId || selectedEmployee?.branchId || undefined,
            paymentDate,
            method: form.method,
            referenceNumber: form.referenceNumber,
            notes: form.notes
          };
      return api.post('/payments', payload);
    },
    onSuccess: () => {
      setMessage('پرداخت موفقانه ثبت شد');
      queryClient.invalidateQueries({ queryKey: ['payments-list'] });
      queryClient.invalidateQueries({ queryKey: ['academy-financial-report'] });
      setForm((currentForm) => ({
        ...currentForm,
        studentId: '',
        employeeId: '',
        amount: '',
        discount: '',
        grossSalary: '',
        referenceNumber: '',
        notes: ''
      }));
    },
    onError: (error: any) => {
      setMessage(error?.response?.data?.message || 'ثبت پرداخت ناموفق بود');
    }
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (paymentMode === 'employee_salary' && selectedSalaryTaxRecord?.settingMissing) {
      setMessage('ابتدا تنظیمات معاش این کارمند را در بخش معاشات ثبت کنید.');
      return;
    }
    if (paymentMode === 'employee_salary' && Number(tax.netSalary || 0) <= 0) {
      setMessage('معاش خالص برای پرداخت معتبر نیست.');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="common.payments" description="پرداخت فیس شاگرد و پرداخت معاش کارمند به صورت جداگانه" />

      <Card className="p-5">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm text-[var(--color-text-muted)]">نوع پرداخت</label>
              <Select
                value={paymentMode}
                onChange={(value) => {
                  const nextMode = String(value) as PaymentMode;
                  setPaymentMode(nextMode);
                  setForm((currentForm) => ({ ...currentForm, studentId: '', employeeId: '' }));
                }}
                options={[
                  { value: 'student_fee', label: 'پرداخت فیس شاگرد' },
                  { value: 'employee_salary', label: 'پرداخت معاش کارمند' }
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[var(--color-text-muted)]">نماینده‌گی</label>
              <Select value={branchId} onChange={(value) => setBranchId(String(value))} options={[{ value: '', label: 'همه نماینده‌گی‌ها' }, ...branches.map((branch: any) => ({ value: String(branch._id), label: branch.name }))]} />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[var(--color-text-muted)]">روش پرداخت</label>
              <Select
                value={form.method}
                onChange={(value) => setForm((currentForm) => ({ ...currentForm, method: String(value) }))}
                options={[
                  { value: 'cash', label: 'نقد' },
                  { value: 'bank_transfer', label: 'انتقال بانکی' },
                  { value: 'mobile_money', label: 'پول موبایل' },
                  { value: 'card', label: 'کارت' }
                ]}
              />
            </div>
          </div>

          {paymentMode === 'student_fee' ? (
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm text-[var(--color-text-muted)]">انتخاب شاگرد</label>
                <Select
                  value={form.studentId}
                  disabled={studentsLoading}
                  onChange={(value) => setForm((currentForm) => ({ ...currentForm, studentId: String(value), amount: String(students.find((student: any) => String(student._id) === String(value))?.remainingBalance ?? '') }))}
                  options={students.map((student: any) => ({ value: String(student._id), label: student.studentDisplay?.fullName || [student.firstName, student.lastName].filter(Boolean).join(' ') }))}
                  placeholder="انتخاب شاگرد"
                />
              </div>
              <Input value={selectedStudent?.studentDisplay?.className || selectedStudent?.className || ''} readOnly placeholder="صنف" />
              <Input value={selectedStudent?.studentDisplay?.subjectName || selectedStudent?.subjectName || ''} readOnly placeholder="مضمون/دوره" />
              <Input type="number" value={form.amount} onChange={(event) => setForm((currentForm) => ({ ...currentForm, amount: event.target.value }))} placeholder="مقدار فیس" required />
              <Input type="number" value={form.discount} onChange={(event) => setForm((currentForm) => ({ ...currentForm, discount: event.target.value }))} placeholder="تخفیف" />
              <Input value={String(Math.max(0, Number(selectedStudent?.remainingBalance || 0) - (Number(form.amount || 0) - Number(form.discount || 0))))} readOnly placeholder="باقی‌مانده" />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm text-[var(--color-text-muted)]">نقش کارمند</label>
                <Select
                  value={employeeRole}
                  onChange={(value) => {
                    setEmployeeRole(String(value) as EmployeeRole);
                    setForm((currentForm) => ({ ...currentForm, employeeId: '' }));
                  }}
                  options={[
                    { value: 'teacher', label: 'استاد' },
                    { value: 'manager', label: 'مدیر' }
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-[var(--color-text-muted)]">{employeeRole === 'teacher' ? 'انتخاب استاد' : 'انتخاب مدیر'}</label>
                <Select
                  value={form.employeeId}
                  disabled={employeesLoading}
                  onChange={(value) => {
                    const employee = employees.find((item: any) => String(item.value) === String(value));
                    setForm((currentForm) => ({
                      ...currentForm,
                      employeeId: String(value),
                      salaryType: employee?.salaryType || 'fixed',
                      grossSalary: String(employee?.fixedSalary || '')
                    }));
                  }}
                  options={employees.map((employee: any) => ({ value: employee.value, label: employee.label }))}
                />
              </div>
              <Input value={form.salaryMonth} onChange={(event) => setForm((currentForm) => ({ ...currentForm, salaryMonth: event.target.value }))} placeholder="ماه هجری شمسی" required />
              <Input value={form.salaryYear} onChange={(event) => setForm((currentForm) => ({ ...currentForm, salaryYear: event.target.value }))} placeholder="سال هجری شمسی" required />
              <Input value={form.salaryType} onChange={(event) => setForm((currentForm) => ({ ...currentForm, salaryType: event.target.value }))} placeholder="نوع معاش" />
              <Input value={String(selectedSalaryTaxRecord?.fixedAmount ?? selectedEmployee?.fixedSalary ?? 0)} readOnly placeholder="معاش ثابت / ثابت" />
              <Input
                value={String(selectedSalaryTaxRecord?.commissionAmount ?? 0)}
                readOnly
                placeholder={employeeRole === 'teacher' ? 'فیصدی از فیس شاگردان اختصاصی' : 'فیصدی از فیس تمام شاگردان'}
              />
              <Input type="number" value={String(tax.grossSalary || 0)} readOnly placeholder="مجموع معاش ناخالص" required />
              <Input value={tax.taxCategory} readOnly placeholder="کتگوری مالیاتی" />
              <Input value={tax.taxAmount > 0 ? `-${tax.taxAmount}` : '0'} readOnly placeholder="مالیه دولتی (کسر)" />
              <Input value={String(tax.netSalary)} readOnly placeholder="قابل پرداخت (خالص)" />
              <div className="md:col-span-3 rounded-lg border border-sky-400/25 bg-sky-500/10 p-3 text-sm text-[var(--color-text)]">
                <p className="font-semibold text-sky-200">خلاصه مالی کارمند</p>
                <p className="mt-2">
                  {employeeRole === 'teacher'
                    ? 'منبع فیصدی: فیس شاگردانی که استاد اختصاصی آن‌هاست'
                    : 'منبع فیصدی: فیس تمام شاگردان (نماینده‌گی یا کل سیستم طبق تنظیمات معاش)'}
                </p>
                <p>معاش ناخالص: {formatCurrency(tax.grossSalary || 0)}</p>
                <p>مالیه (کسر از معاش): {formatCurrency(tax.taxAmount || 0)}</p>
                <p className="font-semibold">قابل پرداخت: {formatCurrency(tax.netSalary || 0)}</p>
                <p className="mt-2 text-[var(--color-text-muted)]">{tax.taxExplanation}</p>
                {selectedSalaryTaxRecord?.warning ? (
                  <p className="mt-2 text-amber-300">{selectedSalaryTaxRecord.warning}</p>
                ) : null}
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <JalaliDateInput
              value={form.paymentDate}
              required
              onChange={(paymentDate) => setForm((currentForm) => ({ ...currentForm, paymentDate }))}
            />
            <Input value={form.referenceNumber} onChange={(event) => setForm((currentForm) => ({ ...currentForm, referenceNumber: event.target.value }))} placeholder="نمبر رسید" />
            <Input value={form.notes} onChange={(event) => setForm((currentForm) => ({ ...currentForm, notes: event.target.value }))} placeholder="توضیحات" />
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saveMutation.status === 'pending'}>
              {paymentMode === 'student_fee' ? <Receipt className="h-4 w-4" /> : <Wallet className="h-4 w-4" />}
              ذخیره پرداخت
            </Button>
            {message && <span className="text-sm text-[var(--color-text-muted)]">{message}</span>}
          </div>
        </form>
      </Card>

      <Card className="overflow-x-auto p-4">
        <table className="min-w-full text-right text-sm">
          <thead>
            <tr className="border-b border-white/10 text-[var(--color-text-muted)]">
              <th className="px-3 py-2">نوع پرداخت</th>
              <th className="px-3 py-2">شاگرد/کارمند</th>
              <th className="px-3 py-2">معاش ناخالص</th>
              <th className="px-3 py-2">مالیه دولتی</th>
              <th className="px-3 py-2">معاش/پرداخت خالص</th>
              <th className="px-3 py-2">تاریخ پرداخت</th>
              <th className="px-3 py-2">نمبر رسید</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center">در حال بارگذاری...</td></tr>
            ) : payments.length ? payments.map((payment: any) => (
              <tr key={payment._id} className="border-b border-white/5">
                <td className="px-3 py-2">{payment.paymentFor === 'student_fee' ? 'پرداخت فیس شاگرد' : 'پرداخت معاش کارمند'}</td>
                <td className="px-3 py-2">{payment.paymentFor === 'student_fee' ? payment.studentName : payment.payeeName}</td>
                <td className="px-3 py-2">{payment.paymentFor === 'student_fee' ? '-' : formatCurrency(payment.grossAmount || 0)}</td>
                <td className="px-3 py-2">{payment.paymentFor === 'student_fee' ? '-' : formatCurrency(payment.taxAmount || 0)}</td>
                <td className="px-3 py-2">{formatCurrency(payment.netAmount || payment.amount || 0)}</td>
                <td className="px-3 py-2">{formatJalaliDate(payment.paymentDate)}</td>
                <td className="px-3 py-2">{payment.invoiceNumber}</td>
              </tr>
            )) : (
              <tr><td colSpan={7} className="px-3 py-6 text-center">هیچ رکوردی پیدا نشد</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
