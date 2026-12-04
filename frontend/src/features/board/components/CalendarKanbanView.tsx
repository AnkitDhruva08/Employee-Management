import React, { useState, useMemo } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from '@/shared/components/feedback/Toast';
// Configuration
const localizer = momentLocalizer(moment);

// Sample Data
const KANBAN_TASKS = [
  {
    id: 1,
    title: 'Design Landing Page Mockups',
    start: moment().subtract(2, 'days').toDate(),
    end: moment().subtract(1, 'days').toDate(),
    status: 'In Progress',
    priority: 'High',
    hexColor: '#ef4444',
    description: 'Create mockups for the new landing page design',
  },
  {
    id: 2,
    title: 'Setup Database Schema',
    start: moment().add(1, 'days').hours(9).minutes(0).toDate(),
    end: moment().add(1, 'days').hours(11).minutes(0).toDate(),
    status: 'To Do',
    priority: 'High',
    hexColor: '#ef4444',
    description: 'Initialize database with proper schema',
  },
  {
    id: 3,
    title: 'Review Project Requirements',
    start: moment().subtract(4, 'days').hours(14).minutes(0).toDate(),
    end: moment().subtract(4, 'days').hours(16).minutes(0).toDate(),
    status: 'Done',
    priority: 'Low',
    hexColor: '#22c55e',
    description: 'Review and finalize project requirements document',
  },
  {
    id: 4,
    title: 'Write API Documentation',
    start: moment().add(3, 'days').toDate(),
    end: moment().add(5, 'days').toDate(),
    status: 'In Progress',
    priority: 'Medium',
    hexColor: '#f97316',
    description: 'Document all API endpoints and parameters',
  },
  {
    id: 5,
    title: 'Team Standup Meeting',
    start: moment().add(2, 'days').hours(10).minutes(0).toDate(),
    end: moment().add(2, 'days').hours(10).minutes(30).toDate(),
    status: 'To Do',
    priority: 'Medium',
    hexColor: '#3b82f6',
    description: 'Daily team synchronization meeting',
  },
];

const STATUS_OPTIONS = ['All', 'To Do', 'In Progress', 'Done'];
const PRIORITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

const PRIORITY_META = {
  High:   { color: '#ef4444', bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200'   },
  Medium: { color: '#f97316', bg: 'bg-orange-50',  text: 'text-orange-700', border: 'border-orange-200'},
  Low:    { color: '#22c55e', bg: 'bg-green-50',   text: 'text-green-700',  border: 'border-green-200' },
};

const STATUS_META = {
  'To Do':       { bg: 'bg-slate-100',  text: 'text-slate-600'  },
  'In Progress': { bg: 'bg-blue-50',    text: 'text-blue-700'   },
  'Done':        { bg: 'bg-green-50',   text: 'text-green-700'  },
};

// ── Custom Toolbar ──────────────────────────────────────────────────────────
const CustomToolbar = ({ onNavigate, onView, view, date, filters, onFilterChange }: any) => {
  const dateTitle = moment(date).format(view === 'month' ? 'MMMM YYYY' : 'MMM D, YYYY');

  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 mb-4 px-1 py-3 border-b border-slate-100">
      {/* Navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate('PREV')}
          className="w-7 h-7 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-xl text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-sm font-black text-slate-800 min-w-[140px] text-center tracking-tight">
          {dateTitle}
        </span>
        <button
          onClick={() => onNavigate('NEXT')}
          className="w-7 h-7 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-xl text-slate-400 hover:border-blue-400 hover:text-blue-600 transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onNavigate('TODAY')}
          className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-sm shadow-blue-600/20 transition"
        >
          Today
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
        >
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>Priority: {p}</option>
          ))}
        </select>
      </div>

      {/* View Switcher */}
      <div className="flex gap-1 bg-slate-50 border border-slate-200/80 rounded-xl p-1">
        {['month', 'week', 'day', 'agenda'].map((viewType) => (
          <button
            key={viewType}
            onClick={() => onView(viewType)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              view === viewType
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
};

// ── Custom Event ────────────────────────────────────────────────────────────
const CustomEvent = ({ event }: any) => (
  <div
    className="w-full h-full px-1.5 py-1 rounded-lg"
    style={{
      backgroundColor: `${event.hexColor}18`,
      borderLeft: `3px solid ${event.hexColor}`,
    }}
  >
    <div className="text-[10px] font-bold text-slate-800 truncate">{event.title}</div>
    <div className="flex justify-between items-center mt-0.5 text-[9px] text-slate-500">
      <span
        className="px-1.5 py-0.5 rounded-full font-semibold"
        style={{ backgroundColor: `${event.hexColor}20`, color: event.hexColor }}
      >
        {event.status}
      </span>
      <span>{moment(event.start).format('HH:mm')}</span>
    </div>
  </div>
);

// ── Legend ──────────────────────────────────────────────────────────────────
const Legend = () => (
  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Priority</span>
    {[
      { color: '#ef4444', label: 'High' },
      { color: '#f97316', label: 'Medium' },
      { color: '#22c55e', label: 'Low' },
      { color: '#3b82f6', label: 'Standard' },
    ].map((item) => (
      <div key={item.label} className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span className="text-xs font-semibold text-slate-500">{item.label}</span>
      </div>
    ))}
  </div>
);

// ── Task Detail Modal ───────────────────────────────────────────────────────
const TaskModal = ({ event, onClose }: any) => {
  if (!event) return null;
  const pm = PRIORITY_META[event.priority] || {};
  const sm = STATUS_META[event.status] || { bg: 'bg-slate-100', text: 'text-slate-600' };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex-1 pr-4">
            <h3 className="text-sm font-black text-slate-800 tracking-tight leading-tight">{event.title}</h3>
            <p className="text-[10px] text-slate-400 mt-1">
              {moment(event.start).format('MMM D, YYYY · HH:mm')} — {moment(event.end).format('MMM D, YYYY · HH:mm')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 transition text-lg font-bold flex-shrink-0"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-xs text-slate-600">{event.description}</p>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pm.bg} ${pm.text} border-${pm.border}`}
              style={{ borderColor: `${event.hexColor}40` }}>
              {event.priority} Priority
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sm.bg} ${sm.text} border-slate-200/80`}>
              {event.status}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 rounded-b-2xl border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ──────────────────────────────────────────────────────────
const CalendarKanbanView = () => {
  const [filters, setFilters] = useState({ status: 'All', priority: 'All' });
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  const filteredEvents = useMemo(() => {
    return KANBAN_TASKS.filter((task) => {
      const statusMatch = filters.status === 'All' || task.status === filters.status;
      const priorityMatch = filters.priority === 'All' || task.priority === filters.priority;
      return statusMatch && priorityMatch;
    });
  }, [filters]);

  const handleFilterChange = (type, value) => {
    setFilters((prev) => ({ ...prev, [type]: value }));
    toast.success(
      `Filter Applied`,
      `${type.charAt(0).toUpperCase() + type.slice(1)}: ${value}`
    );
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  const handleSelectSlot = ({ start }: any) => {
    const tasksOnDay = filteredEvents.filter((e) =>
      moment(e.start).isSame(start, 'day')
    );
    if (tasksOnDay.length === 0) {
      toast.error('No Tasks', `No tasks scheduled for ${moment(start).format('MMM D, YYYY')}.`);
    }
  };

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: '8px',
      padding: '1px',
    },
  });

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Kanban Task <span className="text-blue-600">Calendar</span>
          </h2>
          <p className="text-xs font-medium text-slate-400 mt-0.5">
            Manage your tasks across timeline and status
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>{filteredEvents.length} tasks</span>
        </div>
      </div>

      {/* Calendar */}
      <div className="h-[680px]">
        <BigCalendar
          localizer={localizer}
          events={filteredEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          defaultView="month"
          views={['month', 'week', 'day', 'agenda']}
          components={{
            toolbar: (props) => (
              <CustomToolbar
                {...props}
                filters={filters}
                onFilterChange={handleFilterChange}
              />
            ),
            event: CustomEvent,
          }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          popup
          showMultiDayTimes
          step={60}
        />
      </div>

      <Legend />

      {/* Task Detail Modal */}
      {selectedEvent && (
        <TaskModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
};

export default CalendarKanbanView;