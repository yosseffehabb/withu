import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, CalendarCheck } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "../components/ui/tooltip";
import { Button } from "../components/ui/button";
import { useAuth } from "../../context/authContext";

const CalendarPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isAdding, setIsAdding] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [eventForm, setEventForm] = useState({
    title: "Medical Analysis",
    date: new Date(),
  });

  // Fetch reminders from backend
  const fetchReminders = async () => {
    try {
      setLoading(true);
      
      if (!user?.id) {
        setError('Please log in to view your calendar');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/reminders/${user.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch reminders');
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch reminders');
      }
      
      // Transform reminders into events format - now using data.reminders
      const transformedEvents = data.reminders.map(reminder => ({
        id: reminder.id,
        title: "Medical Analysis",
        date: new Date(reminder.date),
      }));

      setEvents(transformedEvents);
      setError(null);
    } catch (err) {
      console.error('Error fetching reminders:', err);
      setError('Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  // Fetch reminders on component mount and when user changes
  useEffect(() => {
    if (user?.id) {
      fetchReminders();
    }
  }, [user]);

  // Animation for today highlight
  useEffect(() => {
    const intervalId = setInterval(() => {
      setShowAnimation((prev) => !prev);
    }, 2000);

    return () => clearInterval(intervalId);
  }, []);

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1,
  ).getDay();
  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  ).getDate();

  const getDayEvents = (day) => {
    const dayDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day,
    );
    return events.filter(
      (e) => e.date.toDateString() === dayDate.toDateString(),
    );
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();

    try {
      if (!user?.id) {
        throw new Error('Please log in to add events');
      }

      // Send request to create reminder
      const response = await fetch('http://localhost:3000/api/reminders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          message: "Medical Analysis Appointment",
          date: selectedDate.toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create reminder');
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to create reminder');
      }

      // Add the new reminder to the events list
      const newEvent = {
        id: data.reminder.id,
        title: "Medical Analysis",
        date: new Date(data.reminder.date),
      };

      setEvents(prevEvents => [...prevEvents, newEvent]);
      setIsAdding(false);
      setEventForm({
        title: "Medical Analysis",
        date: new Date(),
      });
    } catch (err) {
      console.error('Error creating reminder:', err);
      setError('Failed to create reminder');
    }
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today);
  };

  const handleEventClick = (event) => {
    console.log("Event clicked:", event);
  };

  const filteredEvents = events.filter((event) => {
    return event.date.toDateString() === selectedDate.toDateString();
  });

  const renderCalendarDays = () => {
    const totalSlots = firstDayOfMonth + daysInMonth;
    const cells = [];

    for (let i = 0; i < totalSlots; i++) {
      const day = i - firstDayOfMonth + 1;

      if (i < firstDayOfMonth || day > daysInMonth) {
        cells.push(<td key={i} className="border bg-gray-50 p-2" />);
        continue;
      }

      const eventsOnDay = getDayEvents(day);
      const isSelected =
        selectedDate.getDate() === day &&
        selectedDate.getMonth() === currentMonth.getMonth() &&
        selectedDate.getFullYear() === currentMonth.getFullYear();

      const dayDate = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        day,
      );

      const isToday = new Date().toDateString() === dayDate.toDateString();

      cells.push(
        <td
          key={i}
          onClick={() => setSelectedDate(dayDate)}
          className={`relative cursor-pointer border p-2 transition-all ${
            isSelected ? "border-primary bg-primary/20" : ""
          } ${
            isToday
              ? `font-bold ${showAnimation ? "ring-4 ring-primary/30" : "ring-2 ring-primary/50"} transition-all duration-700`
              : ""
          } hover:bg-primary/10 hover:shadow-md`}
        >
          <div className={isToday ? "text-lg text-primary" : ""}>{day}</div>
          {eventsOnDay.length > 0 && (
            <div className="absolute bottom-1 left-1 right-1 flex flex-wrap gap-1">
              {eventsOnDay.slice(0, 3).map((event, index) => (
                <TooltipProvider key={index}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="h-2 w-2 rounded-full bg-primary transition-transform hover:scale-125" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">{event.title}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
              {eventsOnDay.length > 3 && (
                <div className="text-[10px] font-bold text-primary">
                  +{eventsOnDay.length - 3}
                </div>
              )}
            </div>
          )}
        </td>,
      );
    }

    return cells;
  };

  const goToPrevious = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  };

  const goToNext = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading calendar...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>;
  }

  return (
    <div className="container py-6">
      <h1 className="mb-6 text-center text-2xl font-bold">
        Day Glow Scheduler
      </h1>
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Calendar */}
        <div className="rounded-lg bg-white p-4 shadow-md lg:w-2/3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={goToPrevious}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-primary/10"
              >
                <ChevronLeft />
              </button>
              <h2 className="text-xl font-semibold">
                {currentMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <button
                onClick={goToNext}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-primary/10"
              >
                <ChevronRight />
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="flex items-center gap-1"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Today</span>
            </Button>
          </div>

          <TooltipProvider>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <th
                        key={d}
                        className="border bg-gray-50 p-2 text-sm font-medium text-gray-500"
                      >
                        {d}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {Array.from({
                  length: Math.ceil((firstDayOfMonth + daysInMonth) / 7),
                }).map((_, i) => (
                  <tr key={i}>
                    {renderCalendarDays().slice(i * 7, i * 7 + 7)}
                  </tr>
                ))}
              </tbody>
            </table>
          </TooltipProvider>
        </div>

        {/* Event Sidebar */}
        <div className="space-y-4 rounded-lg bg-white p-6 shadow-md lg:w-1/3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Events</h3>
              <p className="text-sm text-gray-500">
                {selectedDate.toLocaleDateString("default", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <Button
              onClick={() => setIsAdding(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full p-0"
              variant="default"
            >
              +
            </Button>
          </div>

          {isAdding && (
            <form onSubmit={handleAddEvent} className="space-y-3 border-b pb-4">
              <h4 className="font-medium">Add New Medical Analysis</h4>

              <div className="flex gap-2 pt-2">
                <Button type="submit" variant="default" className="flex-1">
                  Save
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="max-h-[400px] space-y-3 overflow-y-auto">
            {filteredEvents.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                <p>No medical analysis scheduled for this day</p>
                <p className="mt-2 text-sm">
                  Click the + button to schedule a medical analysis
                </p>
              </div>
            ) : (
              filteredEvents.map((event) => (
                <div
                  key={event.id}
                  onClick={() => handleEventClick(event)}
                  className="group cursor-pointer rounded-lg border p-3 transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">Medical Analysis</h4>
                      <p className="mt-2 text-sm text-gray-600">
                        Don't forget your medical analysis appointment
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
