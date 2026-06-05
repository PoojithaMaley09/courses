'use client';

import { useEffect, useRef, useState } from 'react';

interface HeatmapDay {
  date: string;
  count: number;
}

interface InteractiveHeatmapProps {
  data: HeatmapDay[];
}

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function InteractiveHeatmap({ data }: InteractiveHeatmapProps) {
  const doodleRef = useRef<HTMLDivElement>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Create a map of dates to counts for faster lookup
  const dataMap = new Map(data.map((d) => [d.date, d.count]));

  useEffect(() => {
    updateCalendar(currentDate);
  }, [currentDate, data]);

  const getColorForCount = (count: number): string => {
    if (count === 0) return '#e5e7eb';
    if (count < 2) return '#15803d'; // green-700
    if (count < 4) return '#22c55e'; // green-500
    return '#4ade80'; // green-400
  };

  const updateCalendar = (date: Date) => {
    const newDate = new Date(date);
    newDate.setDate(1);

    const firstDayOfMonth = newDate.getUTCDay() || 7;
    const currentMonth = newDate.getMonth();
    const currentYear = newDate.getFullYear();

    const nextMonth = new Date(currentYear, currentMonth + 1, 1);
    const firstDayOfNextMonth = nextMonth.getUTCDay() || 7;
    nextMonth.setDate(nextMonth.getDate() - 1);

    const numberOfDays = nextMonth.getDate();
    const trailingFirstWeek = firstDayOfMonth === 1 ? 0 : 1;
    const trailingLastWeek = firstDayOfNextMonth === 7 ? 0 : 1;

    const rows =
      trailingFirstWeek +
      Math.floor((numberOfDays + (trailingFirstWeek ? -7 + firstDayOfMonth : 0)) / 7) +
      trailingLastWeek;

    // Generate grid items with data
    let gridItems = '';

    for (let row = 1; row <= rows; row++) {
      for (let col = 1; col <= 7; col++) {
        let dayNum = -1;
        let isCurrentMonth = false;

        if (
          row === trailingFirstWeek + 1 &&
          col >= firstDayOfMonth
        ) {
          dayNum = col - firstDayOfMonth + 1;
          isCurrentMonth = true;
        } else if (row > trailingFirstWeek + 1) {
          const dayOfMonth = (row - trailingFirstWeek - 1) * 7 + (col - firstDayOfMonth + 1);
          if (dayOfMonth > 0 && dayOfMonth <= numberOfDays) {
            dayNum = dayOfMonth;
            isCurrentMonth = true;
          }
        }

        if (isCurrentMonth && dayNum > 0) {
          const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
          const count = dataMap.get(dateStr) || 0;
          const color = getColorForCount(count);

          gridItems += `
            <div 
              class="heatmap-cell" 
              style="background-color: ${color}" 
              title="${dateStr}: ${count} activities"
              data-date="${dateStr}"
              data-count="${count}"
            ></div>
          `;
        } else {
          gridItems += `<div class="heatmap-cell-empty"></div>`;
        }
      }
    }

    if (doodleRef.current) {
      doodleRef.current.innerHTML = gridItems;
    }
  };

  const prevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  if (!isClient) {
    return (
      <div className="w-full bg-white rounded-lg border border-gray-200 p-4">
        <div className="h-32 bg-gray-100 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <style>{`
        .heatmap-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          background-color: transparent;
        }

        .heatmap-header {
          padding-top: 1.5rem;
          display: flex;
          justify-items: center;
          align-items: center;
          font-size: 1.5rem;
          gap: 1.5rem;
        }

        .heatmap-header button {
          display: flex;
          justify-items: center;
          align-items: center;
          background: none;
          color: #374151;
          width: 2.5rem;
          height: 2rem;
          border: none;
          padding: 0 0.75rem;
          cursor: pointer;
          transition: opacity 0.2s;
        }

        .heatmap-header button:hover {
          opacity: 0.8;
        }

        .heatmap-header h1 {
          color: #374151;
          text-align: center;
          margin: 0;
          min-width: 200px;
        }

        .heatmap-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
          padding: 1rem;
          background-color: transparent;
        }

        .heatmap-cell {
          width: 100%;
          aspect-ratio: 1 / 1;
          background-color: #e5e7eb;
          border-radius: 4px;
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.2s;
          box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.06);
        }

        .heatmap-cell:hover {
          transform: scale(1.15);
          box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.4);
        }

        .heatmap-cell-empty {
          width: 100%;
          aspect-ratio: 1 / 1;
          background-color: transparent;
        }

        .heatmap-legend {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          color: #6b7280;
          margin-top: 1rem;
        }

        .heatmap-legend-item {
          width: 12px;
          height: 12px;
          border-radius: 3px;
          border: 1px solid rgba(0, 0, 0, 0.06);
        }
      `}</style>

      <div className="heatmap-container">
        <div className="heatmap-header">
          <button onClick={prevMonth} title="Previous month">
            <svg
              aria-hidden="true"
              fill="#374151"
              stroke="#374151"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
          </button>
          <h1>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h1>
          <button onClick={nextMonth} title="Next month">
            <svg
              aria-hidden="true"
              fill="#374151"
              stroke="#374151"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
            </svg>
          </button>
        </div>

        <div className="heatmap-grid" ref={doodleRef}></div>

        <div className="heatmap-legend">
          <span>Less</span>
          <div className="heatmap-legend-item" style={{ backgroundColor: '#e5e7eb' }}></div>
          <div className="heatmap-legend-item" style={{ backgroundColor: '#15803d' }}></div>
          <div className="heatmap-legend-item" style={{ backgroundColor: '#22c55e' }}></div>
          <div className="heatmap-legend-item" style={{ backgroundColor: '#4ade80' }}></div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
