import React from 'react';
import { Plus, AlertCircle, Ban, Clock, Flag } from 'lucide-react';
import {
  getSchoolWeekMonthGrid,
  getSemesterWeekInfo,
  formatThaiWeekRange,
  toDateString
} from '../../utils/dateUtils';
import { getColorById } from '../../utils/colors';
import { getMoodLevel } from '../../utils/moodConfig';

const SCHOOL_WEEKDAY_NAMES = [
  { short: 'จ.', full: 'วันจันทร์', color: 'text-amber-600 dark:text-amber-400' },
  { short: 'อ.', full: 'วันอังคาร', color: 'text-pink-600 dark:text-pink-400' },
  { short: 'พ.', full: 'วันพุธ', color: 'text-emerald-600 dark:text-emerald-400' },
  { short: 'พฤ.', full: 'วันพฤหัสบดี', color: 'text-orange-600 dark:text-orange-400' },
  { short: 'ศ.', full: 'วันศุกร์', color: 'text-sky-600 dark:text-sky-400' },
];

export default function MonthView({
  year,
  month,
  semester,
  sessionsMap = {},
  multiDayEventsMap = {},
  shortNotes = [],
  onSelectSession,
  onSelectDate,
  onSelectWeek,
  onEditMultiDayEvent,
  onEditShortNote,
}) {
  const gridDays = getSchoolWeekMonthGrid(year, month);
  const todayStr = toDateString(new Date());

  // Group flat 5-day-per-week array into week rows
  const weeks = [];
  for (let i = 0; i < gridDays.length; i += 5) {
    weeks.push(gridDays.slice(i, i + 5));
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      {/* Week Column + 5-Day Weekday Header (Monday - Friday) */}
      <div className="grid grid-cols-[44px_repeat(5,minmax(0,1fr))] sm:grid-cols-[78px_repeat(5,minmax(0,1fr))] border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 divide-x divide-slate-200 dark:divide-slate-800">
        <div className="py-2 sm:py-2.5 px-1 text-center text-[10px] sm:text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <span className="sm:hidden">ส.</span>
          <span className="hidden sm:inline">สัปดาห์</span>
        </div>
        {SCHOOL_WEEKDAY_NAMES.map((w, idx) => (
          <div key={idx} className="py-2 sm:py-2.5 text-center text-xs font-bold text-slate-700 dark:text-slate-300">
            <span className={w.color}>
              <span className="sm:hidden">{w.short}</span>
              <span className="hidden sm:inline">{w.full}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Weeks Rows: Week Number Cell + 5 Day Columns */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {weeks.map((week, weekIdx) => {
          const weekStartStr = week[0]?.dateString;
          const weekEndStr = week[week.length - 1]?.dateString;
          const weekInfo = getSemesterWeekInfo(weekStartStr, semester);
          const isCurrentWeek = week.some((d) => d.dateString === todayStr);
          const weekRangeLabel = formatThaiWeekRange(weekStartStr, weekEndStr);

          return (
            <div
              key={weekStartStr || weekIdx}
              className="grid grid-cols-[44px_repeat(5,minmax(0,1fr))] sm:grid-cols-[78px_repeat(5,minmax(0,1fr))] divide-x divide-slate-200 dark:divide-slate-800"
            >
              {/* Academic Week Number Cell */}
              <button
                type="button"
                onClick={() => onSelectWeek?.(weekStartStr)}
                title={
                  weekInfo?.isInSemester
                    ? `สัปดาห์ที่ ${weekInfo.weekNumber}/${weekInfo.totalWeeks} (${weekRangeLabel}) — คลิกเพื่อดูมุมมองรายสัปดาห์`
                    : `สัปดาห์ ${weekRangeLabel} (นอกช่วงภาคเรียน) — คลิกเพื่อดูมุมมองรายสัปดาห์`
                }
                className={`p-1 sm:p-2 flex flex-col items-center justify-center text-center transition-colors group/week ${
                  weekInfo?.isInSemester
                    ? isCurrentWeek
                      ? 'bg-indigo-50/90 dark:bg-indigo-950/50 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50'
                      : 'bg-slate-50/70 dark:bg-slate-800/30 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30'
                    : 'bg-slate-50/40 dark:bg-slate-950/40 hover:bg-slate-100/60 dark:hover:bg-slate-900/50 text-slate-400 dark:text-slate-600'
                }`}
              >
                {weekInfo?.isInSemester ? (
                  <>
                    {/* Mobile compact display */}
                    <div className="sm:hidden flex flex-col items-center leading-tight">
                      <span
                        className={`text-xs font-extrabold ${
                          isCurrentWeek
                            ? 'text-indigo-600 dark:text-indigo-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        ส.{weekInfo.weekNumber}
                      </span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500">
                        /{weekInfo.totalWeeks}
                      </span>
                    </div>

                    {/* Desktop display */}
                    <div className="hidden sm:flex flex-col items-center gap-0.5">
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 group-hover/week:text-indigo-600 dark:group-hover/week:text-indigo-400 transition-colors">
                        สัปดาห์ที่
                      </span>
                      <div className="flex items-baseline gap-0.5">
                        <span
                          className={`text-lg font-extrabold leading-none ${
                            isCurrentWeek
                              ? 'text-indigo-600 dark:text-indigo-300'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {weekInfo.weekNumber}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          /{weekInfo.totalWeeks}
                        </span>
                      </div>
                      {weekInfo.isFirstWeek && (
                        <span className="mt-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          เปิดเทอม
                        </span>
                      )}
                      {weekInfo.isLastWeek && (
                        <span className="mt-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                          ปิดเทอม
                        </span>
                      )}
                      {isCurrentWeek && !weekInfo.isFirstWeek && !weekInfo.isLastWeek && (
                        <span className="mt-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-indigo-600 text-white">
                          สัปดาห์นี้
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="sm:hidden text-xs font-medium">-</span>
                    <span className="hidden sm:inline text-[10px] font-medium leading-tight">
                      {semester ? 'นอกเทอม' : '-'}
                    </span>
                  </div>
                )}
              </button>

              {/* 5 School Day Cells */}
              {week.map((dayObj, dayIdx) => {
                const sessions = sessionsMap[dayObj.dateString] || [];
                const multiDayEvents = multiDayEventsMap[dayObj.dateString] || [];
                const isToday = dayObj.dateString === todayStr;
                const isSemesterStart = semester?.startDate === dayObj.dateString;
                const isSemesterEnd = semester?.endDate === dayObj.dateString;
                const isOutOfSemester =
                  semester && (dayObj.dateString < semester.startDate || dayObj.dateString > semester.endDate);

                return (
                  <div
                    key={dayObj.dateString || dayIdx}
                    className={`min-h-[100px] sm:min-h-[145px] p-1 sm:p-2 flex flex-col transition-colors group relative ${
                      !dayObj.isCurrentMonth || isOutOfSemester
                        ? 'bg-slate-50/40 dark:bg-slate-950/40 text-slate-400 dark:text-slate-600'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-850'
                    }`}
                  >
                    {/* Day Number and Quick Action */}
                    <div className="flex items-center justify-between mb-1 gap-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <span
                          className={`w-6 h-6 shrink-0 flex items-center justify-center text-xs font-semibold rounded-full ${
                            isToday
                              ? 'bg-indigo-600 text-white shadow-sm font-bold'
                              : dayObj.isCurrentMonth && !isOutOfSemester
                              ? 'text-slate-800 dark:text-slate-200'
                              : 'text-slate-400 dark:text-slate-600'
                          }`}
                        >
                          {dayObj.dayNumber}
                        </span>
                        {isSemesterStart && (
                          <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 truncate">
                            เปิดเทอม
                          </span>
                        )}
                        {isSemesterEnd && (
                          <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800 truncate">
                            ปิดเทอม
                          </span>
                        )}
                      </div>

                      {/* Quick Add Button on Hover */}
                      {dayObj.isCurrentMonth && (
                        <button
                          onClick={() => onSelectDate(dayObj.dateString)}
                          title="บันทึกกิจกรรมหรือสอนชดเชยในวันนี้"
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-indigo-600 transition-opacity shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

              {/* Multi-Day Event Banners for this day */}
              {multiDayEvents.length > 0 && (
                <div className="mb-1 space-y-1">
                  {multiDayEvents.map((mde) => {
                    const mdeColor = getColorById(mde.colorId || 'amber');
                    return (
                      <button
                        key={mde.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditMultiDayEvent(mde);
                        }}
                        title={`กิจกรรมหลายวัน: ${mde.title} (${mde.startDate} ถึง ${mde.endDate})`}
                        className={`w-full text-left px-1.5 py-0.5 rounded-md text-[11px] font-semibold border flex items-center gap-1 shadow-xs transition-all hover:scale-[1.01] ${mdeColor.bg} ${mdeColor.border} ${mdeColor.text}`}
                      >
                        <Flag className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{mde.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Notes (นัดหมายส่งงานในวันนี้) */}
              {(() => {
                const dayNotes = shortNotes.filter(n => n.dueDate === dayObj.dateString);
                if (dayNotes.length === 0) return null;
                return (
                  <div className="mb-1 space-y-0.5">
                    {dayNotes.map((note) => {
                      const isOverdue = !note.isCompleted && note.dueDate < todayStr;
                      return (
                        <button
                          key={note.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditShortNote?.(note);
                          }}
                          title={`นัดส่งงาน: ${note.title} (${note.duePeriod || 'ในคาบเรียน'})${note.isCompleted ? ' - ตรวจแล้ว' : ''}`}
                          className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium border flex items-center gap-1 transition-all hover:scale-[1.01] ${
                            note.isCompleted
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 line-through opacity-75'
                              : isOverdue
                              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold'
                              : 'bg-amber-100/80 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-semibold'
                          }`}
                        >
                          <span className="shrink-0">{note.isCompleted ? '✓' : '📝'}</span>
                          <span className="truncate">{note.title}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Sessions chips */}
              <div className="space-y-1 overflow-hidden flex-1">
                {sessions.slice(0, 3).map((sess) => {
                  const isCancelled = sess.status === 'cancelled';
                  const isActivity = sess.status === 'activity';
                  const isMakeup = sess.status === 'makeup';

                  let chipStyle = `${sess.color?.bg || 'bg-indigo-50'} ${sess.color?.border || 'border-indigo-200'} text-slate-800 dark:text-slate-100`;

                  if (isCancelled) {
                    chipStyle = 'bg-rose-100 dark:bg-rose-950/80 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 line-through';
                  } else if (isActivity) {
                    chipStyle = 'bg-amber-100 dark:bg-amber-950/80 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200';
                  } else if (isMakeup) {
                    chipStyle = 'bg-sky-100 dark:bg-sky-950/80 border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200';
                  }

                  return (
                    <div
                      key={sess.id}
                      onClick={() => onSelectSession(sess, 'plan')}
                      title={`${sess.startTime}-${sess.endTime} ${sess.subjectCode} ${sess.subjectName} ${sess.reason ? `(${sess.reason})` : ''}${sess.postTeachingLog ? `\nบันทึกหลังสอน: ${sess.postTeachingLog}` : ''}`}
                      className={`w-full text-left px-1.5 py-0.5 rounded text-[11px] font-medium border truncate transition-all flex items-center gap-1 cursor-pointer hover:opacity-95 hover:scale-[1.01] group/chip ${chipStyle}`}
                    >
                      {isCancelled && <Ban className="w-2.5 h-2.5 text-rose-600 shrink-0" />}
                      {isActivity && <AlertCircle className="w-2.5 h-2.5 text-amber-600 shrink-0" />}
                      {isMakeup && <Clock className="w-2.5 h-2.5 text-sky-600 shrink-0" />}

                      <span className="truncate flex-1">
                        {isActivity && sess.reason ? sess.reason : (
                          <>
                            <span>{sess.subjectName} ({sess.startTime})</span>
                            {sess.topic && (
                              <span className="text-[10px] text-sky-700 dark:text-sky-300 font-semibold ml-1">
                                🎯 {sess.topic}
                              </span>
                            )}
                          </>
                        )}
                      </span>

                      {Array.isArray(sess.prepChecklist) && sess.prepChecklist.length > 0 && (
                        <span className={`text-[9px] px-1 py-0.2 rounded font-bold shrink-0 ${
                          sess.prepChecklist.every(i => i.isDone)
                            ? 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200'
                            : 'bg-amber-200/80 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200'
                        }`}>
                          {sess.prepChecklist.every(i => i.isDone)
                            ? '✓ สื่อพร้อม'
                            : `📦 ${sess.prepChecklist.filter(i => i.isDone).length}/${sess.prepChecklist.length}`}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSession(sess, 'postLog');
                        }}
                        title={sess.postTeachingLog ? 'ดู/แก้ไขบันทึกหลังการสอน' : 'เขียนบันทึกหลังการสอนสำหรับคาบนี้'}
                        className={`text-[9px] px-1 py-0.2 rounded font-bold shrink-0 transition-all ${
                          sess.postTeachingLog
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'opacity-0 group-hover/chip:opacity-100 bg-white/90 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                        }`}
                      >
                        {sess.postTeachingLog ? '✍️ บันทึกแล้ว' : '✍️ บันทึก'}
                        {getMoodLevel(sess.postTeachingMood)?.emoji}
                      </button>
                    </div>
                  );
                })}

                {/* Overflow count */}
                {sessions.length > 3 && (
                  <button
                    onClick={() => onSelectDate(dayObj.dateString)}
                    className="text-[10px] text-slate-500 dark:text-slate-400 hover:text-indigo-600 font-medium pl-1"
                  >
                    +{sessions.length - 3} คาบเพิ่มเติม...
                  </button>
                )}
              </div>

            </div>
          );
        })}
            </div>
          );
        })}
      </div>

    </div>
  );
}
