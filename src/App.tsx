import { useState } from 'react';
import { AssistantView } from './components/AssistantView';
import { BudgetView } from './components/BudgetView';
import { DirectoryView } from './components/DirectoryView';
import { EventsView } from './components/EventsView';
import { Header } from './components/Header';
import { HostelView } from './components/HostelView';
import { MobileNav } from './components/MobileNav';
import { OverviewView } from './components/OverviewView';
import { NAV_ITEMS, Sidebar } from './components/Sidebar';
import { StudyHubView } from './components/StudyHubView';
import { TasksView } from './components/TasksView';
import { TimetableView } from './components/TimetableView';
import { computeAttendanceStats, useCampusStore } from './hooks/useCampusStore';
import type { NavTab } from './types';

export default function App() {
  const store = useCampusStore();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [taskCreateSignal, setTaskCreateSignal] = useState(0);
  const [expenseFocusSignal, setExpenseFocusSignal] = useState(0);

  const attendanceStats = computeAttendanceStats(store.state);
  const pendingTaskCount = store.state.tasks.filter((t) => t.status !== 'completed').length;
  const pageTitle = NAV_ITEMS.find((item) => item.id === activeTab)?.label || 'Overview';

  const handleQuickAction = (action: 'task' | 'expense' | 'ai') => {
    if (action === 'task') {
      setActiveTab('tasks');
      setTaskCreateSignal((n) => n + 1);
    } else if (action === 'expense') {
      setActiveTab('budget');
      setExpenseFocusSignal((n) => n + 1);
    } else {
      setActiveTab('assistant');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9] transition-colors duration-200">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        lowAttendanceCount={attendanceStats.lowCount}
        pendingTaskCount={pendingTaskCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          pageTitle={pageTitle}
          state={store.state}
          onToggleTheme={store.toggleTheme}
          onSelectTab={setActiveTab}
          onMarkAllRead={store.markAllNotificationsRead}
          onMarkRead={store.markNotificationRead}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              state={store.state}
              onSelectTab={setActiveTab}
              onMarkAttendance={store.markAttendance}
              onRecordPomodoro={store.recordPomodoroComplete}
              onQuickAction={handleQuickAction}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableView
              state={store.state}
              onMarkAttendance={store.markAttendance}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              state={store.state}
              openCreateSignal={taskCreateSignal}
              onAddTask={store.addTask}
              onUpdateTask={store.updateTask}
              onDeleteTask={store.deleteTask}
              onMoveStatus={store.moveTaskStatus}
            />
          )}

          {activeTab === 'study' && (
            <StudyHubView
              state={store.state}
              onToggleBookmark={store.toggleBookmark}
              onAddResource={store.addResource}
            />
          )}

          {activeTab === 'hostel' && (
            <HostelView
              state={store.state}
              onRateFood={store.rateMessFood}
              onAddOutpass={store.addOutpass}
              onDeleteOutpass={store.deleteOutpass}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetView
              state={store.state}
              focusFormSignal={expenseFocusSignal}
              onSetBudgetLimit={store.setBudgetLimit}
              onAddExpense={store.addExpense}
              onDeleteExpense={store.deleteExpense}
            />
          )}

          {activeTab === 'events' && (
            <EventsView state={store.state} onToggleRsvp={store.toggleRsvp} />
          )}

          {activeTab === 'directory' && <DirectoryView />}

          {activeTab === 'assistant' && (
            <AssistantView
              state={store.state}
              onAppendMessage={store.appendChatMessage}
              onClearChat={store.clearChat}
            />
          )}
        </main>
      </div>

      <MobileNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}
