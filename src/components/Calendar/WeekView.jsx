import React from 'react';
import { Plus, Clock, Flag, BookCheck, CalendarRange } from 'lucide-react';
import {
  getSchoolWeekDates,
  getSemesterWeekInfo,
  formatThaiWeekRange,
  formatThaiDate,
  toDateString
} from '../../utils/dateUtils';
import { getColorById } from '../../utils/colors';
import { getMoodLevel } from '../../utils/moodConfig';

export default function WeekView({
  currentDate,
  semester,
  sessionsMap = {},
  multiDayEventsMap = {},
  shortNotes = [],
  onSelectSession,
  onSelectDate,
  onEditMultiDayEvent,
  onEditShortNote,
}) {
  const weekDays = getSchoolWeekDates(currentDate);
  const todayStr = toDateString(new Date());
  const weekStartStr = weekDays[0]?.dateString;
  const weekEndStr = weekDays[weekDays.length - 1]?.dateString;
  const weekInfo = getSemesterWeekInfo(weekStartStr || currentDate, semester);
  const weekRangeLabel = formatThaiWeekRange(weekStartStr, weekEndStr);
  const progressPercent =
    weekInfo?.isInSemester && weekInfo.totalWeeks > 0
      ? Math.round((weekInfo.weekNumber / weekInfo.totalWeeks) * 100)
      : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      {/* Academic Week Header Banner */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/80 via-slate-50 to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-xs">
            <CalendarRange className="w-3.5 h-3.5" />
            {weekInfo?.isInSemester ? (
              <span>สัปดาห์ที่ {weekInfo.weekNumber} / {weekInfo.totalWeeks}</span>
            ) : (
              <span>{semester ? 'นอกช่วงภาคเรียน' : 'รายสัปดาห์'}</span>
            )}
          </div>

          {weekInfo?.isFirstWeek && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              เปิดภาคเรียน
            </span>
          )}
          {weekInfo?.isLastWeek && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              สัปดาห์สุดท้ายของภาคเรียน
            </span>
          )}

          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {weekRangeLabel}
          </span>
          {semester?.name && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              · {semester.name}
            </span>
          )}
        </div>

        {weekInfo?.isInSemester && (
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              ความคืบหน้าเทอม {progressPercent}%
            </span>
            <div className="w-24 sm:w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 5-Day School Week Columns (Mon-Fri) */}
      <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
        {weekDays.map((day) => {
          const sessions = sessionsMap[day.dateString] || [];
          const multiDayEvents = multiDayEventsMap[day.dateString] || [];
          const isToday = day.dateString === todayStr;
          const isSemesterStart = semester?.startDate === day.dateString;
          const isSemesterEnd = semester?.endDate === day.dateString;
          const isOutOfSemester =
            semester && (day.dateString < semester.startDate || day.dateString > semester.endDate);

          return (
            <div key={day.dateString} className="flex flex-col min-h-[440px] bg-white dark:bg-slate-900">
              
              {/* Day Column Header */}
              <div
                className={`p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between ${
                  isToday
                    ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-b-2 border-b-indigo-500'
                    : isOutOfSemester
                    ? 'bg-slate-100/70 dark:bg-slate-950/50'
                    : 'bg-slate-50/60 dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-xs font-bold ${day.thaiDay?.color || 'text-slate-700'}`}>
                      {day.thaiDay?.full || ''}
                    </span>
                    {isSemesterStart && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        เปิดเทอม
                      </span>
                    )}
                    {isSemesterEnd && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        ปิดเทอม
                      </span>
                    )}
                    {isOutOfSemester && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-medium bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        นอกเทอม
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                    {day.dayNumber} {formatThaiDate(day.dateString, 'short').split(' ')[1]}
                  </div>
                </div>

                <button
                  onClick={() => onSelectDate(day.dateString)}
                  title={`บันทึกกิจกรรมหรือชดเชยในวันที่ ${day.dayNumber}`}
                  className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Multi-Day Event Banner */}
              {multiDayEvents.length > 0 && (
                <div className="p-2 bg-slate-50/80 dark:bg-slate-850/60 border-b border-slate-100 dark:border-slate-800 space-y-1">
                  {multiDayEvents.map((mde) => {
                    const mdeColor = getColorById(mde.colorId || 'amber');
                    return (
                      <button
                        key={mde.id}
                        onClick={() => onEditMultiDayEvent && onEditMultiDayEvent(mde)}
                        className={`w-full text-left p-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all hover:scale-[1.01] ${mdeColor.bg} ${mdeColor.border} ${mdeColor.text}`}
                      >
                        <Flag className="w-3 h-3 shrink-0" />
                        <span className="truncate">{mde.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Notes for this day */}
              {(() => {
                const dayNotes = shortNotes.filter(n => n.dueDate === day.dateString);
                if (dayNotes.length === 0) return null;
                return (
                  <div className="p-2 bg-amber-50/60 dark:bg-amber-950/30 border-b border-amber-200/70 dark:border-amber-800/50 space-y-1">
                    {dayNotes.map((note) => {
                      const isOverdue = !note.isCompleted && note.dueDate < todayStr;
                      return (
                        <button
                          key={note.id}
                          onClick={() => onEditShortNote && onEditShortNote(note)}
                          className={`w-full text-left p-1.5 rounded-lg text-xs font-semibold border flex items-start gap-1.5 transition-all hover:scale-[1.01] ${
                            note.isCompleted
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 line-through opacity-75'
                              : isOverdue
                              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                              : 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 shadow-xs'
                          }`}
                        >
                          <span className="shrink-0 mt-0.5">{note.isCompleted ? '✓' : '📝'}</span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold">{note.title}</div>
                            <div className="text-[10px] opacity-80">{note.duePeriod || 'ในคาบเรียน'}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Sessions List */}
              <div className="p-2.5 flex-1 space-y-2 overflow-y-auto">
                {sessions.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 text-slate-400 dark:text-slate-600">
                    <p className="text-xs">ไม่มีคาบสอน</p>
                    <button
                      onClick={() => onSelectDate(day.dateString)}
                      className="mt-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>เพิ่มรายการ</span>
                    </button>
                  </div>
                ) : (
                  sessions.map((sess) => {
                    const isCancelled = sess.status === 'cancelled';
                    const isActivity = sess.status === 'activity';
                    const isMakeup = sess.status === 'makeup';

                    return (
                      <div
                        key={sess.id}
                        onClick={() => onSelectSession(sess)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all hover:shadow-md hover:scale-[1.01] ${
                          isCancelled
                            ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                            : isActivity
                            ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
                            : isMakeup
                            ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900'
                            : `${sess.color?.bg} ${sess.color?.border}`
                        }`}
                      >
                        {/* Time & Badge */}
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {sess.startTime} - {sess.endTime}
                          </span>
                          
                          {sess.status !== 'normal' && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${sess.statusInfo?.badgeClass}`}>
                              {sess.statusInfo?.label}
                            </span>
                          )}
                        </div>

                        {/* Subject info */}
                        <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center justify-between">
                          <span className={`line-clamp-1 ${isCancelled ? 'line-through text-slate-500' : ''}`}>
                            {sess.subjectName}
                          </span>
                          {sess.room && (
                            <span className="text-[10px] text-slate-500 font-normal shrink-0 ml-1">
                              {sess.room}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium flex items-center justify-between">
                          <span>{sess.subjectCode} {sess.gradeGroup ? `(${sess.gradeGroup})` : ''}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-white/80 dark:bg-black/40 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 shrink-0">
                            {sess.periods || 1} คาบ
                          </span>
                        </div>

                        {/* Reason / Activity note */}
                        {sess.reason && (
                          <div className="text-[11px] font-medium text-amber-700 dark:text-amber-300 mt-1.5 p-1 bg-white/60 dark:bg-black/30 rounded border border-amber-200/50">
                            {sess.reason}
                          </div>
                        )}

                        {/* Planned Topic */}
                        {sess.topic && (
                          <div className="text-[11px] font-semibold text-sky-900 dark:text-sky-200 mt-1.5 p-1.5 bg-sky-100/80 dark:bg-sky-950/60 rounded-lg border border-sky-200 dark:border-sky-800/60 flex items-start gap-1 shadow-2xs">
                            <span className="shrink-0">🎯</span>
                            <span className="line-clamp-2">{sess.topic}</span>
                          </div>
                        )}

                        {/* Prep Checklist Readiness Badge */}
                        {Array.isArray(sess.prepChecklist) && sess.prepChecklist.length > 0 && (
                          <div className="mt-1 flex items-center justify-between text-[10px]">
                            <span className={`px-1.5 py-0.5 rounded-md font-bold flex items-center gap-1 ${
                              sess.prepChecklist.every(i => i.isDone)
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}>
                              <span>📦</span>
                              <span>
                                {sess.prepChecklist.every(i => i.isDone)
                                  ? 'สื่อพร้อมครบแล้ว'
                                  : `สื่อ ${sess.prepChecklist.filter(i => i.isDone).length}/${sess.prepChecklist.length} รายการ`}
                              </span>
                            </span>
                          </div>
                        )}

                        {/* Post-Teaching Log Preview & Quick Menu Button */}
                        {sess.postTeachingLog && (
                          <div className="mt-1.5 p-1.5 rounded-lg bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[10px] text-emerald-900 dark:text-emerald-200 line-clamp-2">
                            <span className="font-bold">✍️ บันทึกหลังสอน:</span> {sess.postTeachingLog}
                          </div>
                        )}

                        <div className="mt-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectSession(sess, 'postLog');
                            }}
                            className={`w-full py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                              sess.postTeachingLog
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                                : 'bg-white/90 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700'
                            }`}
                          >
                            <BookCheck className="w-3 h-3 shrink-0" />
                            <span>{sess.postTeachingLog ? '✓ ดู/แก้ไขบันทึกหลังสอน' : 'บันทึกหลังการสอน'}</span>
                            {getMoodLevel(sess.postTeachingMood) && (
                              <span title={`อารมณ์ของคาบ: ${getMoodLevel(sess.postTeachingMood).label}`}>
                                {getMoodLevel(sess.postTeachingMood).emoji}
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
