import React, { useState, useMemo } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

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
    description: 'Create mockups for the new landing page design'
  },
  {
    id: 2,
    title: 'Setup Database Schema',
    start: moment().add(1, 'days').hours(9).minutes(0).toDate(),
    end: moment().add(1, 'days').hours(11).minutes(0).toDate(),
    status: 'To Do',
    priority: 'High',
    hexColor: '#ef4444',
    description: 'Initialize database with proper schema'
  },
  {
    id: 3,
    title: 'Review Project Requirements',
    start: moment().subtract(4, 'days').hours(14).minutes(0).toDate(),
    end: moment().subtract(4, 'days').hours(16).minutes(0).toDate(),
    status: 'Done',
    priority: 'Low',
    hexColor: '#22c55e',
    description: 'Review and finalize project requirements document'
  },
  {
    id: 4,
    title: 'Write API Documentation',
    start: moment().add(3, 'days').toDate(),
    end: moment().add(5, 'days').toDate(),
    status: 'In Progress',
    priority: 'Medium',
    hexColor: '#f97316',
    description: 'Document all API endpoints and parameters'
  },
  {
    id: 5,
    title: 'Team Standup Meeting',
    start: moment().add(2, 'days').hours(10).minutes(0).toDate(),
    end: moment().add(2, 'days').hours(10).minutes(30).toDate(),
    status: 'To Do',
    priority: 'Medium',
    hexColor: '#3b82f6',
    description: 'Daily team synchronization meeting'
  },
];

const STATUS_OPTIONS = ['All', 'To Do', 'In Progress', 'Done'];
const PRIORITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

// Custom Toolbar Component
const CustomToolbar = ({ onNavigate, onView, view, date, filters, onFilterChange }) => {
  const { status: filterStatus, priority: filterPriority } = filters;

  const goToBack = () => onNavigate('PREV');
  const goToNext = () => onNavigate('NEXT');
  const goToToday = () => onNavigate('TODAY');
  const goToView = (view) => onView(view);

  const viewName = view.charAt(0).toUpperCase() + view.slice(1);
  const dateTitle = moment(date).format(view === 'month' ? 'MMMM YYYY' : 'MMM D, YYYY');

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 mb-4 bg-gray-50 border rounded-lg">
      {/* Date Navigation */}
      <div className="flex items-center space-x-2 mb-3 md:mb-0">
        <button
          className="p-2 bg-white text-gray-700 border rounded-lg shadow-sm hover:bg-gray-50 transition-all duration-200"
          onClick={goToBack}
        >
          ←
        </button>
        <span className="text-lg font-semibold text-gray-800 min-w-[160px] text-center">
          {dateTitle}
        </span>
        <button
          className="p-2 bg-white text-gray-700 border rounded-lg shadow-sm hover:bg-gray-50 transition-all duration-200"
          onClick={goToNext}
        >
          →
        </button>
        <button
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg shadow-md hover:bg-blue-600 transition-all duration-200"
          onClick={goToToday}
        >
          Today
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center mb-3 md:mb-0">
        <select
          value={filterStatus}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        >
          {STATUS_OPTIONS.map(status => (
            <option key={status} value={status}>Status: {status}</option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        >
          {PRIORITY_OPTIONS.map(priority => (
            <option key={priority} value={priority}>Priority: {priority}</option>
          ))}
        </select>
      </div>

      {/* View Switcher */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {['month', 'week', 'day', 'agenda'].map((viewType) => (
          <button
            key={viewType}
            className={`px-4 py-2 text-sm rounded-md transition-all duration-200 ${
              view === viewType
                ? 'bg-white text-blue-600 shadow-sm font-medium'
                : 'text-gray-600 hover:text-gray-800'
            }`}
            onClick={() => goToView(viewType)}
          >
            {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
};

// Custom Event Component
const CustomEvent = ({ event }) => (
  <div 
    className="w-full h-full p-1 rounded border-l-3"
    style={{ 
      backgroundColor: `${event.hexColor}15`,
      borderLeftColor: event.hexColor,
      borderLeftWidth: '4px'
    }}
  >
    <div className="text-xs font-semibold text-gray-800 truncate mb-1">
      {event.title}
    </div>
    <div className="flex justify-between items-center text-[10px] text-gray-600">
      <span className="bg-white px-1 rounded border">{event.status}</span>
      <span>{moment(event.start).format('HH:mm')}</span>
    </div>
  </div>
);

// Legend Component
const Legend = () => (
  <div className="mt-6 pt-4 border-t">
    <h3 className="text-lg font-semibold mb-3 text-gray-700">Priority Legend</h3>
    <div className="flex flex-wrap gap-4">
      {[
        { color: '#ef4444', label: 'High Priority' },
        { color: '#f97316', label: 'Medium Priority' },
        { color: '#22c55e', label: 'Low Priority' },
        { color: '#3b82f6', label: 'Standard Task' }
      ].map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <span 
            className="w-3 h-3 rounded-full shadow-sm"
            style={{ backgroundColor: item.color }}
          ></span>
          <span className="text-sm text-gray-600">{item.label}</span>
        </div>
      ))}
    </div>
  </div>
);

// Main Component
const CalendarKanbanView = () => {
  const [filters, setFilters] = useState({
    status: 'All',
    priority: 'All'
  });

  const filteredEvents = useMemo(() => {
    return KANBAN_TASKS.filter(task => {
      const statusMatch = filters.status === 'All' || task.status === filters.status;
      const priorityMatch = filters.priority === 'All' || task.priority === filters.priority;
      return statusMatch && priorityMatch;
    });
  }, [filters]);

  const handleFilterChange = (type, value) => {
    setFilters(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: `${event.hexColor}15`,
      border: `none`,
      borderRadius: '6px',
      color: '#1f2937',
      padding: '2px',
    }
  });

  return (
    <div className="p-6 bg-white shadow-lg rounded-xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">🗓️ Kanban Task Calendar</h2>
        <p className="text-gray-600 mt-1">Manage your tasks across timeline and status</p>
      </div>
      
      <div className="h-[700px] bg-white rounded-lg">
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
          popup
          showMultiDayTimes
          step={60}
        />
      </div>

      <Legend />
    </div>
  );
};

export default CalendarKanbanView;