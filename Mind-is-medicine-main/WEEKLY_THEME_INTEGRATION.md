# Weekly Theme Integration - Complete

## Overview
Daily routine tasks (Morning, Afternoon, Evening) now automatically link to the active weekly theme based on the current date.

## Implementation

### 1. Weekly Theme Service
**File:** `src/services/weeklyThemeService.ts`

**New Function:**
```typescript
getActiveWeeklyTheme(): Promise<WeeklyTheme | null>
```
- Fetches all weekly themes
- Finds the theme where current date is between Startdate and Enddate
- Returns the active theme or null

### 2. Daily Routine Session Schema
**Updated Interface:**
```typescript
export interface DailyRoutineSession {
  // ... existing fields
  weeklyThemeId?: string; // NEW: ID of the active weekly theme
}
```

### 3. Morning Routine Component
**File:** `src/components/today-content/MorningRoutine.tsx`

**Changes:**
- Fetches active weekly theme on component mount
- Displays active theme name in header with badge
- Automatically includes `weeklyThemeId` when creating new sessions
- Shows visual indicator: "Active Theme: [Theme Name]"

**State Added:**
```typescript
const [activeWeeklyThemeId, setActiveWeeklyThemeId] = useState<string | null>(null);
const [activeWeeklyThemeTitle, setActiveWeeklyThemeTitle] = useState<string>("");
```

## How It Works

1. **On Page Load:**
   - Component fetches all weekly themes
   - Finds theme where today's date falls between Startdate and Enddate
   - Displays theme name in header
   - Sets `weeklyThemeId` in new session form

2. **When Creating Session:**
   - Session automatically includes `weeklyThemeId` field
   - Saved to Firebase with the active theme's ID
   - Links the daily task to the current week's theme

3. **Visual Feedback:**
   - Badge shows: "Active Theme: [Theme Name]"
   - Appears below the page title
   - Only shows if there's an active theme

## Database Structure

### weeklytheme Collection
```json
{
  "title": "Calm and Equanimity",
  "description": "A week focused on finding inner peace...",
  "Startdate": "2024-01-01",
  "Enddate": "2024-01-07"
}
```

### dailyroutine Collection (Updated)
```json
{
  "title": "Morning Meditation",
  "Duration": "15",
  "Type": "morning",
  "weeklyThemeId": "abc123",  // NEW FIELD
  "Associatedtheme": "Mindfulness",
  // ... other fields
}
```

## Next Steps

Apply the same changes to:
- **AfternoonRoutine.tsx** - Same implementation
- **NightRoutine.tsx** - Same implementation

Both components need:
1. Import `getActiveWeeklyTheme`
2. Add state for active theme
3. Load active theme on mount
4. Display theme badge in header
5. Include `weeklyThemeId` in new sessions

## Benefits

✅ Automatic theme linking - no manual selection needed
✅ Date-based activation - themes activate automatically
✅ Visual feedback - users see which theme is active
✅ Data tracking - can analyze which themes users engage with
✅ Reporting - can group sessions by weekly theme
