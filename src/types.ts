export type NavTab =
  | 'overview'
  | 'timetable'
  | 'tasks'
  | 'study'
  | 'hostel'
  | 'budget'
  | 'events'
  | 'directory'
  | 'assistant';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type FullDayOfWeek = DayOfWeek | 'Sun';

export type AttendanceStatus = 'unmarked' | 'present' | 'absent' | 'cancelled';

export interface Subject {
  id: string;
  code: string;
  name: string;
  professor: string;
  color: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'violet';
  baselineAttended: number;
  baselineTotal: number;
}

export interface ClassSlot {
  id: string;
  day: DayOfWeek;
  subjectId: string;
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "10:00"
  room: string;
  type: 'Lecture' | 'Lab' | 'Tutorial';
  status: AttendanceStatus;
}

export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TaskItem {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
}

export interface StudyResource {
  id: string;
  title: string;
  subject: string;
  semester: number;
  category: 'Lecture Notes' | 'Lab Manual' | 'PYQ';
  author: string;
  updatedAt: string;
  pages: number;
  tags: string[];
  summary: string;
}

export interface MessMenuDay {
  breakfast: string[];
  lunch: string[];
  snacks: string[];
  dinner: string[];
}

export type FoodRating = 'great' | 'good' | 'okay' | 'poor';

export interface OutpassRequest {
  id: string;
  date: string;
  returnTime: string;
  reason: string;
  destination: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export type ExpenseCategory = 'Food' | 'Travel' | 'Stationery' | 'Subscriptions';

export interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note?: string;
}

export type EventCategory = 'Tech' | 'Cultural' | 'Sports' | 'Academic';

export interface CampusEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string;
  time: string;
  location: string;
  organizer: string;
  description: string;
  imageUrl?: string;
  attendeesCount: number;
}

export interface DirectoryContact {
  id: string;
  office: string;
  person: string;
  role: string;
  block: string;
  phone: string;
  email: string;
  hours: string;
  emergency?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'general' | 'summary' | 'quiz' | 'plan';
  isError?: boolean;
}

export interface CampusNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetTab: NavTab;
}

export interface CampusState {
  theme: 'light' | 'dark';
  studentName: string;
  studentMeta: string;
  subjects: Subject[];
  timetable: ClassSlot[];
  tasks: TaskItem[];
  resources: StudyResource[];
  bookmarkedResourceIds: string[];
  messRatings: Record<FullDayOfWeek, FoodRating | null>;
  outpasses: OutpassRequest[];
  monthlyBudgetLimit: number;
  expenses: ExpenseItem[];
  rsvpedEventIds: string[];
  studyStreak: number;
  completedPomodoros: number;
  focusMinutesTotal: number;
  notifications: CampusNotification[];
  chatMessages: ChatMessage[];
}
