import type { TFunction } from 'i18next';
import type { TimetablePrintSheet } from '@/features/timetable/services/timetableService';

const printDays = [
  { value: 6, labelKey: 'common.saturday', fallback: 'شنبه' },
  { value: 0, labelKey: 'common.sunday', fallback: 'یک‌شنبه' },
  { value: 1, labelKey: 'common.monday', fallback: 'دوشنبه' },
  { value: 2, labelKey: 'common.tuesday', fallback: 'سه‌شنبه' },
  { value: 3, labelKey: 'common.wednesday', fallback: 'چهارشنبه' },
  { value: 4, labelKey: 'common.thursday', fallback: 'پنج‌شنبه' }
];

interface PrintableTimetableSheetProps {
  sheet: TimetablePrintSheet;
  t: TFunction;
}

interface PrintableTimetableSummaryProps {
  sheets: TimetablePrintSheet[];
  t: TFunction;
}

export function PrintableTimetableSheet({ sheet, t }: PrintableTimetableSheetProps) {
  const slots = sheet.timeSlots;
  const visibleSlots = slots.length ? slots : [''];
  const branchName = sheet.branchInfo?.name || t('common.academy', { defaultValue: 'Nokta Academy' });
  const className = sheet.classInfo.name || t('common.class', { defaultValue: 'صنف' });
  const columnCount = visibleSlots.length + 1;

  return (
    <section className="timetable-print-sheet" dir="rtl">
      <table className="official-timetable-table">
        <thead>
          <tr>
            <th colSpan={columnCount} className="sheet-main-title">{branchName}</th>
          </tr>
          <tr>
            <th colSpan={columnCount} className="sheet-sub-title">{t('common.timetable', { defaultValue: 'تقسیم اوقات درسی' })}</th>
          </tr>
          <tr>
            <th colSpan={columnCount} className="sheet-meta">
              {t('common.class', { defaultValue: 'صنف' })}: {className}
              {sheet.classInfo.code ? ` | ${t('common.code', { defaultValue: 'کود' })}: ${sheet.classInfo.code}` : ''}
              {sheet.classInfo.level ? ` | ${t('common.level', { defaultValue: 'سطح' })}: ${sheet.classInfo.level}` : ''}
              {sheet.classInfo.capacity ? ` | ${t('common.capacity', { defaultValue: 'ظرفیت' })}: ${sheet.classInfo.capacity}` : ''}
              {sheet.semester ? ` | ${t('common.semester', { defaultValue: 'سمستر' })}: ${sheet.semester}` : ''}
              {sheet.academicYear ? ` | ${t('common.academic_year', { defaultValue: 'سال تعلیمی' })}: ${sheet.academicYear}` : ''}
              {sheet.branchInfo?.city || sheet.branchInfo?.name ? ` | ${t('common.branch', { defaultValue: 'نمایندگی' })}: ${sheet.branchInfo?.city || sheet.branchInfo?.name}` : ''}
            </th>
          </tr>
          <tr>
            <th className="day-heading">{t('common.day_time', { defaultValue: 'روز / وقت' })}</th>
            {visibleSlots.map((slot) => <th key={slot || 'empty-slot'} className="time-heading">{slot ? slot.replace('-', ' - ') : ''}</th>)}
          </tr>
        </thead>
        <tbody>
          {printDays.map((day) => (
            <tr key={day.value}>
              <th className="day-cell">{t(day.labelKey, { defaultValue: day.fallback })}</th>
              {visibleSlots.map((slot) => {
                const cellEntries = sheet.cells?.[String(day.value)]?.[slot] ?? [];
                return (
                  <td key={`${day.value}-${slot || 'empty'}`} className="lesson-cell">
                    {cellEntries.map((entry) => (
                      <div key={entry._id} className="lesson-block">
                        <strong>{entry.subjectName}</strong>
                        <span>{t('common.teacher', { defaultValue: 'استاد' })}: {entry.teacherName}</span>
                        <span>{t('common.room', { defaultValue: 'اتاق' })}: {entry.room}</span>
                        <span>{t('common.class', { defaultValue: 'صنف' })}: {entry.className || className}</span>
                        <span>{entry.startTime} - {entry.endTime}</span>
                      </div>
                    ))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function PrintableTimetableSummary({ sheets, t }: PrintableTimetableSummaryProps) {
  const totalEntries = sheets.reduce((sum, sheet) => sum + sheet.entries.length, 0);

  return (
    <section className="timetable-print-sheet timetable-summary-sheet" dir="rtl">
      <table className="official-timetable-table summary-table">
        <thead>
          <tr>
            <th colSpan={6} className="sheet-main-title">{t('common.timetable_summary', { defaultValue: 'خلاصه تقسیم اوقات' })}</th>
          </tr>
          <tr>
            <th colSpan={6} className="sheet-meta">
              {t('common.total_classes', { defaultValue: 'مجموع صنف‌ها' })}: {sheets.length}
              {' | '}
              {t('common.total', { defaultValue: 'مجموع' })}: {totalEntries}
            </th>
          </tr>
          <tr>
            <th>{t('common.class', { defaultValue: 'صنف' })}</th>
            <th>{t('common.code', { defaultValue: 'کود' })}</th>
            <th>{t('common.branch', { defaultValue: 'نمایندگی' })}</th>
            <th>{t('common.academic_year', { defaultValue: 'سال تعلیمی' })}</th>
            <th>{t('common.semester', { defaultValue: 'سمستر' })}</th>
            <th>{t('common.timetable_item', { defaultValue: 'درس‌ها' })}</th>
          </tr>
        </thead>
        <tbody>
          {sheets.map((sheet) => (
            <tr key={sheet.classInfo._id}>
              <td>{sheet.classInfo.name}</td>
              <td>{sheet.classInfo.code}</td>
              <td>{sheet.branchInfo?.name || sheet.branchInfo?.city}</td>
              <td>{sheet.academicYear}</td>
              <td>{sheet.semester}</td>
              <td>{sheet.entries.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
