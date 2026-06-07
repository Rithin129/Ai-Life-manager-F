# LifeOS - AI-Powered Life Management App

## Concept & Vision

LifeOS is a premium, AI-powered command center for personal life management that transforms chaos into clarity. It feels like having a personal assistant who knows your bills, health, work, and habits - all in one beautiful, responsive dashboard. The aesthetic is **sophisticated dark mode** with glassmorphism cards, subtle gradients, and crisp typography that makes data feel elegant rather than overwhelming.

## Design Language

### Aesthetic Direction
**Dark glassmorphism with gradient accents** - Think of a premium fintech dashboard crossed with a modern productivity app. Deep slate backgrounds with frosted glass cards, vibrant accent gradients (cyan to purple), and smooth micro-interactions.

### Color Palette
```
--bg-primary: #0f0f1a (deep space)
--bg-secondary: #1a1a2e (card backgrounds)
--bg-glass: rgba(255, 255, 255, 0.05)
--border-glass: rgba(255, 255, 255, 0.1)
--text-primary: #ffffff
--text-secondary: #94a3b8
--text-muted: #64748b
--accent-cyan: #06b6d4
--accent-purple: #8b5cf6
--accent-gradient: linear-gradient(135deg, #06b6d4, #8b5cf6)
--success: #22c55e
--warning: #f59e0b
--danger: #ef4444
--info: #3b82f6
```

### Typography
- **Primary**: Inter (clean, modern sans-serif)
- **Monospace**: JetBrains Mono (for stats/numbers)
- **Scale**: 12px / 14px / 16px / 20px / 24px / 32px / 48px

### Spatial System
- Base unit: 4px
- Card padding: 24px
- Section gaps: 32px
- Border radius: 12px (cards), 8px (buttons), 16px (modals)

### Motion Philosophy
- **Transitions**: 200ms ease-out for hovers, 300ms for page transitions
- **Stagger**: 50ms delay between list items
- **Micro-interactions**: Scale 1.02 on card hover, subtle glow on focus
- **Loading**: Skeleton shimmer with gradient animation

### Visual Assets
- **Icons**: Lucide React (consistent, modern)
- **Charts**: Recharts with custom gradients
- **Decorative**: Subtle grid patterns, gradient orbs in background

## Layout & Structure

### Desktop Layout (>768px)
- **Left Sidebar** (280px fixed): Logo, navigation items, device switcher
- **Main Content** (flexible): Scrollable content area with max-width 1400px
- **Top Bar**: Page title, quick actions, search, notifications bell

### Mobile Layout (<768px)
- **Sidebar**: Hidden drawer (hamburger menu)
- **Main Content**: Full-width with bottom safe area
- **Navigation**: Drawer from left with same items as desktop sidebar

### Device View Switcher
- Toggle button in top-right corner
- Instantly switches between mobile/desktop preview
- Maintains all data state
- Shows device frame outline when in preview mode

## Features & Interactions

### 1. Dashboard (Home)
**Cards displayed:**
- Today's Reminders (up to 5, with priority dots)
- Bills Due Soon (next 7 days)
- Next Meeting (from Google Calendar sync)
- Health Summary (water intake ring, calories)
- Weather (current conditions + 3-day forecast)
- AI Insight of the day (rotating motivational/insightful tip)

**Quick Action Buttons:** + Reminder, Log Water, + Bill, + Event

**Interactions:**
- Cards animate in with stagger on load
- Hover lifts card with shadow
- Tap opens detail modal/page
- Quick actions trigger slide-up form

### 2. Reminders
**Categories displayed as cards:**
Daily | Health | Car | Bills | Household | Travel | Subscriptions | Professional | General

**Each category shows:**
- Icon + name
- Count badge
- Next upcoming reminder preview

**Reminder Detail Form:**
- Title (required)
- Description (optional, markdown support)
- Checklist items (add/remove/reorder)
- Due date/time picker
- Recurring schedule (none/daily/weekly/monthly/yearly)
- Notification type (sound/vibrate/silent/off)
- AI suggestions toggle per reminder

**Interactions:**
- Category cards grid (3 columns desktop, 2 mobile)
- Swipe to complete on mobile
- Drag to reorder
- Checkbox completion with strike-through animation
- Streak counter on completed items

### 3. Daily Routines
**Sections:**
- Morning Routine (wake up, hydrate, stretch, meditate)
- Hydration Goal (water glasses tracker with ring progress)
- Workout (daily exercise check)
- Vitamins/Supplements
- Sleep Routine (wind down, bedtime)

**Streak System:**
- Daily streak counter
- Progress ring showing completion %
- Best streak record
- Recovery option (1 free skip per week)

### 4. Templates
**Available Templates:**
- Grocery List
- Rent/Mortgage Due
- Oil Change
- Tire Rotation
- Flight Check-in
- Workout Schedule
- Filter Replacement
- Car Inspection
- Annual Review
- Subscription Renewal

**Interactions:**
- Tap template → preview form with pre-filled data
- Edit any field before saving
- "Save as New" creates copy
- Templates show last-used date

### 5. AI Suggestions
**Three Modes:**
- OFF: No AI features
- Suggestions Only: Cards appear in-app
- Suggestions + Notifications: Push alerts (limited)

**AI Suggestion Cards:**
- Appear when reminder triggers
- Context-aware (Household → shopping tips, Car → maintenance reminders)
- Action buttons: Apply, Dismiss, Learn More

**Settings:**
- Global AI toggle
- Per-section toggles
- Notification frequency limit

### 6. Professional Workspace
**Tab Navigation:** Calendar | Tasks | AI Schedule | AI Reports

**Calendar Tab:**
- Weekly view with time slots
- Event chips with category colors
- "Add Event" button
- Google Calendar sync indicator

**Tasks Tab:**
- Kanban-style columns: To Do | In Progress | Done
- Priority badges: High/Medium/Low
- Deadline indicators
- Subtask checklists

**AI Schedule Tab:**
- Task list to schedule
- "Generate Schedule" button
- AI places tasks in free slots
- Review/edit before applying
- "Apply to Calendar" confirmation

**AI Reports Tab:**
- Weekly summary cards:
  - Tasks completed (vs planned)
  - Meetings attended
  - Focus hours logged
  - Productivity score
- Trend charts

**Gmail/Calendar Sync:**
- OAuth connection flow
- Permission request explanation
- Sync status indicator
- Manual refresh button
- Events pull automatically with details

### 7. Health Tracking
**Daily Tracking:**
- Water (glasses with progress ring)
- Calories (with daily goal)
- Workouts (type + duration)
- Sleep (hours logged)

**Food Logging:**
- Manual Entry:
  - Meal name
  - Ingredients list
  - Portion size
  - Gemini generates: calories, protein, carbs, fat, fiber
  - "Estimated by AI" label
  
- Scan Food:
  - Camera capture
  - AI identifies foods
  - Portion selector (slider/grams)
  - Gemini nutrition breakdown

**Health Reports:**
- Weekly nutrition summary
- Average calories/protein
- Macro split pie chart
- Pattern highlights:
  - Low protein days
  - High sugar days
  - Missed workout days
- AI diet suggestions
- Weekly workout plan template

**Workout Tracking:**
- Exercise type
- Duration
- Sets/reps
- Progress chart (weekly)

### 8. Bills
**Bill Entry:**
- Manual: Name, amount, due date, category, recurrence
- Photo Capture: Camera/gallery upload, OCR extracts details

**Bill Categories:** Rent, Utilities, Insurance, Subscriptions, Credit Cards, Loans, Other

**Auto Reminders:**
- 3 days before
- 1 day before
- Due day

**Charts:**
- Pie chart by category
- Monthly trend (bar chart)
- Total monthly/yearly spend

**Bill States:** Due | Upcoming | Paid | Overdue

### 9. Car Maintenance
**Car Profiles:**
- Multiple cars supported
- Make/Model/Year
- Current mileage
- VIN (optional)

**Maintenance Log:**
- Service type
- Date
- Mileage at service
- Cost
- Receipt photo
- Notes

**Reminders:**
- By date
- By mileage threshold

**Charts:**
- Monthly spend
- Category pie (oil, tires, repairs, etc.)

**Upcoming Maintenance Card:**
- Based on mileage/time
- Service due warnings

### 10. Subscriptions
**Subscription Entry:**
- Name
- Amount
- Billing cycle
- Next renewal
- Category
- Website URL

**Features:**
- Renewal reminders
- Monthly spend total
- Unused subscription alerts (based on no activity)

**Charts:**
- Monthly spend breakdown
- Category pie chart

### 11. Travel
**Flight Entry:**
- Airline
- Flight number
- Departure/Arrival cities
- Dates/times
- Confirmation number

**Reminders:**
- Check-in (24h before)
- Departure (2h before)
- Arrival notification

**AI Suggestions:**
- Weather at destination
- Traffic to airport

### 12. Notes + Focus
**Notes:**
- Rich text editor
- Tags for organization
- Link to reminders
- AI summary option

**Focus Timer:**
- 25/50/90 minute presets
- Custom duration
- Break reminders
- Focus streak counter

### 13. Important Keys (Secure Vault)
**Stored Items:**
- Passwords
- License keys
- ID numbers
- Recovery codes
- Software licenses

**Security:**
- PIN required to access
- Biometric option (fingerprint)
- Auto-lock after 5 min inactivity
- Encrypted storage indicator

### 14. Mind Games
**Memory Match:**
- Grid of cards
- Tap to flip
- Match pairs
- Timer + moves counter
- Daily streak

**Math Sprint:**
- Quick arithmetic
- Time pressure mode
- Score tracking
- Difficulty levels

**Word Scramble:**
- Jumbled letters
- Timer countdown
- Hint option (costs points)
- Category themes

**Streak System:**
- Daily play streak
- Points accumulation
- Leaderboard (local)

### 15. AI Assistant
**AI Coach:**
- Health questions
- Productivity tips
- Habit building advice

**AI Insights:**
- Habit patterns
- Spending analysis
- Task completion trends

**AI Debate Arena:**
- Topic input
- Multiple AI agents
- Rounds of debate
- Final verdict card

## Component Inventory

### Navigation
- **Sidebar** (Desktop): Fixed, glass effect, active state highlight
- **Sidebar Drawer** (Mobile): Slide from left, overlay backdrop
- **NavItem**: Icon + label, hover glow, active gradient border
- **DeviceSwitcher**: Toggle pill with device icons

### Cards
- **BaseCard**: Glass effect, hover lift, optional gradient border
- **DashboardCard**: Compact with icon, title, value, trend
- **CategoryCard**: Large icon, name, count badge
- **ReminderCard**: Checkbox, title, due date, priority dot, actions

### Forms
- **Input**: Dark bg, subtle border, focus glow, label animation
- **Select**: Custom dropdown with search
- **DateTimePicker**: Calendar popup with time slots
- **Toggle**: Smooth slide with status indicator
- **Checkbox**: Custom styled with check animation
- **FileUpload**: Drag-drop zone with preview

### Charts
- **LineChart**: Gradient fill, smooth curves
- **BarChart**: Rounded bars, hover tooltips
- **PieChart**: Donut style, center label
- **ProgressRing**: SVG circular progress
- **StreakRing**: Flame icon in center

### Modals
- **BaseModal**: Centered, backdrop blur, slide-up animation
- **ConfirmModal**: Warning icon, action buttons
- **FormModal**: Scrollable content, sticky footer

### Feedback
- **Toast**: Slide from top-right, auto-dismiss
- **Skeleton**: Shimmer animation placeholder
- **EmptyState**: Illustration + message + CTA
- **LoadingSpinner**: Gradient rotation

## Technical Approach

### Stack
- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS
- **State**: Zustand (persisted to localStorage)
- **Routing**: React Router v6
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date**: date-fns
- **AI**: Gemini API integration (simulated for demo)
- **Auth**: Simulated OAuth flow for Google Calendar

### Data Model
```typescript
interface AppState {
  // User
  user: UserProfile;
  settings: AppSettings;
  
  // Core Data
  reminders: Reminder[];
  routines: DailyRoutine[];
  bills: Bill[];
  cars: Car[];
  subscriptions: Subscription[];
  travel: TravelItem[];
  notes: Note[];
  keys: SecureItem[];
  
  // Professional
  calendarEvents: CalendarEvent[];
  tasks: Task[];
  
  // Health
  healthLogs: HealthLog[];
  meals: Meal[];
  
  // Games
  gameStats: GameStats;
  
  // UI State
  activeView: 'mobile' | 'desktop';
  sidebarOpen: boolean;
}
```

### Storage
- localStorage for all data (persisted via Zustand middleware)
- Encrypted storage indicator for sensitive data
- Export/Import JSON backup option

### Performance
- Lazy loading for heavy components
- Virtualized lists for long reminder lists
- Optimistic UI updates
- Debounced search inputs
