import { useEffect, useState } from 'react';
import { INITIAL_CAMPUS_STATE } from '../data/seedData';
import type {
  AttendanceStatus,
  CampusState,
  ChatMessage,
  ExpenseItem,
  FoodRating,
  FullDayOfWeek,
  OutpassRequest,
  StudyResource,
  TaskItem,
  TaskStatus,
} from '../types';

const STORAGE_KEY = 'campus_flow_state_v1';

function loadInitialState(): CampusState {
  if (typeof window === 'undefined') return INITIAL_CAMPUS_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CAMPUS_STATE;
    const parsed = JSON.parse(raw) as Partial<CampusState>;
    return {
      ...INITIAL_CAMPUS_STATE,
      ...parsed,
      subjects: parsed.subjects?.length ? parsed.subjects : INITIAL_CAMPUS_STATE.subjects,
      timetable: parsed.timetable?.length ? parsed.timetable : INITIAL_CAMPUS_STATE.timetable,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_CAMPUS_STATE.tasks,
      resources: parsed.resources?.length ? parsed.resources : INITIAL_CAMPUS_STATE.resources,
      bookmarkedResourceIds: Array.isArray(parsed.bookmarkedResourceIds)
        ? parsed.bookmarkedResourceIds
        : INITIAL_CAMPUS_STATE.bookmarkedResourceIds,
      messRatings: { ...INITIAL_CAMPUS_STATE.messRatings, ...(parsed.messRatings || {}) },
      outpasses: Array.isArray(parsed.outpasses) ? parsed.outpasses : INITIAL_CAMPUS_STATE.outpasses,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : INITIAL_CAMPUS_STATE.expenses,
      rsvpedEventIds: Array.isArray(parsed.rsvpedEventIds)
        ? parsed.rsvpedEventIds
        : INITIAL_CAMPUS_STATE.rsvpedEventIds,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_CAMPUS_STATE.notifications,
      chatMessages: Array.isArray(parsed.chatMessages) && parsed.chatMessages.length
        ? parsed.chatMessages
        : INITIAL_CAMPUS_STATE.chatMessages,
    };
  } catch {
    return INITIAL_CAMPUS_STATE;
  }
}

export function useCampusStore() {
  const [state, setState] = useState<CampusState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const markAttendance = (slotId: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.map((slot) =>
        slot.id === slotId ? { ...slot, status: slot.status === status ? 'unmarked' : status } : slot
      ),
    }));
  };

  const addTask = (task: Omit<TaskItem, 'id'>) => {
    const newTask: TaskItem = { ...task, id: `tsk-${Date.now()}` };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const updateTask = (taskId: string, updates: Partial<Omit<TaskItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
  };

  const moveTaskStatus = (taskId: string, status: TaskStatus) => {
    updateTask(taskId, { status });
  };

  const toggleBookmark = (resourceId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedResourceIds.includes(resourceId);
      return {
        ...prev,
        bookmarkedResourceIds: exists
          ? prev.bookmarkedResourceIds.filter((id) => id !== resourceId)
          : [...prev.bookmarkedResourceIds, resourceId],
      };
    });
  };

  const addResource = (resource: Omit<StudyResource, 'id' | 'updatedAt'>) => {
    const newRes: StudyResource = {
      ...resource,
      id: `res-${Date.now()}`,
      updatedAt: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      resources: [newRes, ...prev.resources],
      bookmarkedResourceIds: [newRes.id, ...prev.bookmarkedResourceIds],
    }));
  };

  const rateMessFood = (day: FullDayOfWeek, rating: FoodRating) => {
    setState((prev) => ({
      ...prev,
      messRatings: { ...prev.messRatings, [day]: rating },
    }));
  };

  const addOutpass = (request: Omit<OutpassRequest, 'id' | 'status' | 'createdAt'>) => {
    const newOp: OutpassRequest = {
      ...request,
      id: `op-${Date.now()}`,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, outpasses: [newOp, ...prev.outpasses] }));
  };

  const deleteOutpass = (id: string) => {
    setState((prev) => ({ ...prev, outpasses: prev.outpasses.filter((o) => o.id !== id) }));
  };

  const setBudgetLimit = (limit: number) => {
    const safeLimit = Math.max(500, Math.round(limit));
    setState((prev) => ({ ...prev, monthlyBudgetLimit: safeLimit }));
  };

  const addExpense = (expense: Omit<ExpenseItem, 'id'>) => {
    const newExp: ExpenseItem = { ...expense, id: `exp-${Date.now()}` };
    setState((prev) => ({ ...prev, expenses: [newExp, ...prev.expenses] }));
  };

  const deleteExpense = (id: string) => {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
  };

  const toggleRsvp = (eventId: string) => {
    setState((prev) => {
      const exists = prev.rsvpedEventIds.includes(eventId);
      return {
        ...prev,
        rsvpedEventIds: exists
          ? prev.rsvpedEventIds.filter((id) => id !== eventId)
          : [...prev.rsvpedEventIds, eventId],
      };
    });
  };

  const recordPomodoroComplete = (minutes: number) => {
    setState((prev) => ({
      ...prev,
      completedPomodoros: prev.completedPomodoros + 1,
      focusMinutesTotal: prev.focusMinutesTotal + minutes,
      studyStreak: prev.completedPomodoros === 0 ? prev.studyStreak + 1 : prev.studyStreak,
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const appendChatMessage = (message: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  };

  const clearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_CAMPUS_STATE.chatMessages,
    }));
  };

  return {
    state,
    toggleTheme,
    markAttendance,
    addTask,
    updateTask,
    deleteTask,
    moveTaskStatus,
    toggleBookmark,
    addResource,
    rateMessFood,
    addOutpass,
    deleteOutpass,
    setBudgetLimit,
    addExpense,
    deleteExpense,
    toggleRsvp,
    recordPomodoroComplete,
    markAllNotificationsRead,
    markNotificationRead,
    appendChatMessage,
    clearChat,
  };
}

export function computeAttendanceStats(state: CampusState) {
  const perSubject = state.subjects.map((subject) => {
    const slots = state.timetable.filter((s) => s.subjectId === subject.id);
    const extraPresent = slots.filter((s) => s.status === 'present').length;
    const extraAbsent = slots.filter((s) => s.status === 'absent').length;
    const attended = subject.baselineAttended + extraPresent;
    const total = subject.baselineTotal + extraPresent + extraAbsent;
    const percent = total > 0 ? Math.round((attended / total) * 1000) / 10 : 100;
    const classesNeededFor75 =
      percent < 75 ? Math.max(1, Math.ceil(3 * total - 4 * attended)) : 0;
    const canMiss = percent >= 75 ? Math.max(0, Math.floor((4 * attended - 3 * total) / 3)) : 0;

    return {
      subject,
      attended,
      total,
      percent,
      isLow: percent < 75,
      classesNeededFor75,
      canMiss,
    };
  });

  const totalAttended = perSubject.reduce((sum, item) => sum + item.attended, 0);
  const totalClasses = perSubject.reduce((sum, item) => sum + item.total, 0);
  const overallPercent =
    totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 1000) / 10 : 100;
  const lowCount = perSubject.filter((p) => p.isLow).length;

  return { perSubject, totalAttended, totalClasses, overallPercent, lowCount };
}
