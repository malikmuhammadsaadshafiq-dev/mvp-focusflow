'use client';

import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

interface StreakCalendarProps {
  activeDates: Date[];
  currentStreak: number;
}

export function StreakCalendar({ activeDates, currentStreak }: StreakCalendarProps) {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-medium text-text-primary text-sm">Focus Streak</h3>
          <p className="text-text-secondary text-xs mt-0.5">{currentStreak} day streak</p>
        </div>
        <div className="px-3 py-1.5 rounded-button bg-accent/10 text-accent text-sm font-medium font-variant-numeric">
          {format(today, 'MMMM yyyy')}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-text-tertiary text-xs py-1">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const isActive = activeDates.some((d) => isSameDay(d, day));
          const isTodayDate = isToday(day);
          const offset = index === 0 ? day.getDay() : 0;
          
          if (index === 0 && offset > 0) {
            return (
              <>
                {Array.from({ length: offset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                <DayCell key={day.toISOString()} day={day} isActive={isActive} isToday={isTodayDate} />
              </>
            );
          }
          
          return (
            <DayCell key={day.toISOString()} day={day} isActive={isActive} isToday={isTodayDate} />
          );
        })}
      </div>
    </div>
  );
}

function DayCell({ day, isActive, isToday }: { day: Date; isActive: boolean; isToday: boolean }) {
  return (
    <div
      className={cn(
        'aspect-square rounded-button flex items-center justify-center text-xs font-medium transition-colors',
        isActive && 'bg-accent text-white',
        !isActive && 'bg-bg-base text-text-secondary hover:bg-bg-hover',
        isToday && !isActive && 'ring-1 ring-accent text-accent'
      )}
    >
      {format(day, 'd')}
    </div>
  );
}