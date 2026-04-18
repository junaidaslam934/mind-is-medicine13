"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Plus, 
  Edit, 
  Trash2,
  Calendar,
  Sparkles,
  CheckCircle2,
  Loader2,
  List,
  PlayCircle,
  Activity
} from "lucide-react";
import { 
  getWeeklyThemes, 
  addWeeklyTheme, 
  updateWeeklyTheme, 
  deleteWeeklyTheme,
  WeeklyTheme,
  getActiveWeeklyTheme
} from "@/services/weeklyThemeService";
import { getDailyRoutineSessions, DailyRoutineSession } from "@/services/dailyRoutineService";
import { successToast, errorToast } from "@/lib/toasts";

const WeeklyThemes = () => {
  const [themes, setThemes] = useState<WeeklyTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"manage" | "schedule" | "active">("manage");
  const [dailyRoutines, setDailyRoutines] = useState<DailyRoutineSession[]>([]);
  const [activeTheme, setActiveTheme] = useState<WeeklyTheme | null>(null);
  const [saving, setSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTheme, setEditingTheme] = useState<WeeklyTheme | null>(null);
  
  const [newTheme, setNewTheme] = useState<Partial<WeeklyTheme>>({
    title: "",
    description: "",
    Startdate: new Date().toISOString().split('T')[0],
    Enddate: "",
    weeklyThemes: {}
  });

  const [weekCount, setWeekCount] = useState(0);
  const [weeklyThemeInputs, setWeeklyThemeInputs] = useState<{ [key: string]: string }>({});
  const [dailyMorningThemes, setDailyMorningThemes] = useState<{ [key: string]: { [key: string]: string } }>({});
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);

  useEffect(() => {
    loadThemes();
    loadDailyRoutines();
    loadActiveTheme();
  }, []);

  const loadThemes = async () => {
    try {
      setLoading(true);
      const fetchedThemes = await getWeeklyThemes();
      setThemes(fetchedThemes);
    } catch (error) {
      console.error("Error loading themes:", error);
      errorToast("Failed to load program themes");
    } finally {
      setLoading(false);
    }
  };

  const loadDailyRoutines = async () => {
    try {
      const [morning, afternoon, night] = await Promise.all([
        getDailyRoutineSessions("morning"),
        getDailyRoutineSessions("afternoon"),
        getDailyRoutineSessions("night")
      ]);
      setDailyRoutines([...morning, ...afternoon, ...night]);
    } catch (error) {
      console.error("Error loading daily routines:", error);
    }
  };

  const loadActiveTheme = async () => {
    try {
      const active = await getActiveWeeklyTheme();
      setActiveTheme(active);
    } catch (error) {
      console.error("Error loading active theme:", error);
    }
  };

  // Calculate number of weeks based on date range
  const calculateWeeks = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationInDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Math.floor(durationInDays / 7);
  };

  // Update week count when dates change (for add dialog)
  useEffect(() => {
    if (newTheme.Startdate && newTheme.Enddate) {
      const weeks = calculateWeeks(newTheme.Startdate, newTheme.Enddate);
      setWeekCount(weeks);
      // Initialize weekly theme inputs
      const initialInputs: { [key: string]: string } = {};
      for (let i = 1; i <= weeks; i++) {
        initialInputs[`week${i}`] = "";
      }
      setWeeklyThemeInputs(initialInputs);
      
      // Initialize daily morning themes for each week
      const initialDailyThemes: { [key: string]: { [key: string]: string } } = {};
      for (let i = 1; i <= weeks; i++) {
        initialDailyThemes[`week${i}`] = {};
        for (let day = 1; day <= 7; day++) {
          initialDailyThemes[`week${i}`][`day${day}`] = "";
        }
      }
      setDailyMorningThemes(initialDailyThemes);
    }
  }, [newTheme.Startdate, newTheme.Enddate]);

  // Update week count when editing theme dates change
  useEffect(() => {
    if (editingTheme && editingTheme.Startdate && editingTheme.Enddate) {
      const weeks = calculateWeeks(editingTheme.Startdate, editingTheme.Enddate);
      setWeekCount(weeks);
      // Preserve existing values or initialize new ones
      const updatedInputs: { [key: string]: string } = {};
      for (let i = 1; i <= weeks; i++) {
        updatedInputs[`week${i}`] = weeklyThemeInputs[`week${i}`] || "";
      }
      setWeeklyThemeInputs(updatedInputs);
    }
  }, [editingTheme?.Startdate, editingTheme?.Enddate]);

  const handleAddTheme = async () => {
    if (!newTheme.title || !newTheme.description || !newTheme.Startdate || !newTheme.Enddate) {
      errorToast("Please fill in all required fields");
      return;
    }

    // Validate title contains only English alphabets and spaces
    const titleRegex = /^[A-Za-z\s]+$/;
    if (!titleRegex.test(newTheme.title)) {
      errorToast("Theme title can only contain English alphabets and spaces");
      return;
    }

    if (new Date(newTheme.Startdate) >= new Date(newTheme.Enddate)) {
      errorToast("End date must be after start date");
      return;
    }

    // Validate duration is a multiple of 7 days
    const startDate = new Date(newTheme.Startdate);
    const endDate = new Date(newTheme.Enddate);
    const durationInDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    if (durationInDays % 7 !== 0) {
      errorToast(`Program theme duration must be 7 days or multiples of 7 (like 7, 14, 21, 28, etc.). Current duration: ${durationInDays} days`);
      return;
    }

    // Validate all weekly themes are filled
    const weeks = calculateWeeks(newTheme.Startdate, newTheme.Enddate);
    for (let i = 1; i <= weeks; i++) {
      if (!weeklyThemeInputs[`week${i}`] || weeklyThemeInputs[`week${i}`].trim() === "") {
        errorToast(`Please fill in the theme for Week ${i}`);
        return;
      }
    }

    // Check for date overlaps with existing themes
    
    const overlappingTheme = themes.find(theme => {
      const themeStart = new Date(theme.Startdate);
      const themeEnd = new Date(theme.Enddate);
      
      // Check if dates overlap
      return (startDate <= themeEnd && endDate >= themeStart);
    });
    
    if (overlappingTheme) {
      errorToast(`A program theme "${overlappingTheme.title}" already exists during this period (${overlappingTheme.Startdate} to ${overlappingTheme.Enddate})`);
      return;
    }

    // Calculate individual week dates
    const weeklyDates: { [key: string]: { startDate: string; endDate: string } } = {};
    const programStartDate = new Date(newTheme.Startdate);
    
    for (let i = 1; i <= weeks; i++) {
      const weekStartDate = new Date(programStartDate);
      weekStartDate.setDate(programStartDate.getDate() + (i - 1) * 7);
      
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);
      
      weeklyDates[`week${i}`] = {
        startDate: weekStartDate.toISOString().split('T')[0],
        endDate: weekEndDate.toISOString().split('T')[0]
      };
    }

    try {
      setSaving(true);
      const newId = await addWeeklyTheme({
        title: newTheme.title!,
        description: newTheme.description!,
        Startdate: newTheme.Startdate!,
        Enddate: newTheme.Enddate!,
        weeklyThemes: weeklyThemeInputs,
        weeklyDates: weeklyDates,
        dailyMorningThemes: dailyMorningThemes
      });

      setThemes([...themes, {
        id: newId,
        title: newTheme.title!,
        description: newTheme.description!,
        Startdate: newTheme.Startdate!,
        Enddate: newTheme.Enddate!,
        weeklyThemes: weeklyThemeInputs,
        weeklyDates: weeklyDates
      }]);

      setNewTheme({
        title: "",
        description: "",
        Startdate: new Date().toISOString().split('T')[0],
        Enddate: "",
        weeklyThemes: {}
      });
      setWeeklyThemeInputs({});
      setDailyMorningThemes({});
      setWeekCount(0);
      setExpandedWeek(null);
      setIsAddDialogOpen(false);
      successToast("Program theme added successfully!");
    } catch (error) {
      console.error("Error adding theme:", error);
      errorToast("Failed to add program theme");
    } finally {
      setSaving(false);
    }
  };

  const handleEditTheme = (theme: WeeklyTheme) => {
    setEditingTheme({...theme});
    // Set up weekly theme inputs for editing
    const weeks = calculateWeeks(theme.Startdate, theme.Enddate);
    setWeekCount(weeks);
    setWeeklyThemeInputs(theme.weeklyThemes || {});
    setDailyMorningThemes(theme.dailyMorningThemes || {});
  };

  const handleUpdateTheme = async () => {
    if (!editingTheme || !editingTheme.id) return;

    // Validate title contains only English alphabets and spaces
    const titleRegex = /^[A-Za-z\s]+$/;
    if (!titleRegex.test(editingTheme.title)) {
      errorToast("Theme title can only contain English alphabets and spaces");
      return;
    }

    if (new Date(editingTheme.Startdate) >= new Date(editingTheme.Enddate)) {
      errorToast("End date must be after start date");
      return;
    }

    // Validate duration is a multiple of 7 days
    const startDate = new Date(editingTheme.Startdate);
    const endDate = new Date(editingTheme.Enddate);
    const durationInDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    if (durationInDays % 7 !== 0) {
      errorToast(`Program theme duration must be 7 days or multiples of 7 (like 7, 14, 21, 28, etc.). Current duration: ${durationInDays} days`);
      return;
    }

    // Validate all weekly themes are filled
    const weeks = calculateWeeks(editingTheme.Startdate, editingTheme.Enddate);
    for (let i = 1; i <= weeks; i++) {
      if (!weeklyThemeInputs[`week${i}`] || weeklyThemeInputs[`week${i}`].trim() === "") {
        errorToast(`Please fill in the theme for Week ${i}`);
        return;
      }
    }

    // Check for date overlaps with existing themes (excluding current theme being edited)
    
    const overlappingTheme = themes.find(theme => {
      if (theme.id === editingTheme.id) return false; // Skip current theme when editing
      
      const themeStart = new Date(theme.Startdate);
      const themeEnd = new Date(theme.Enddate);
      
      // Check if dates overlap
      return (startDate <= themeEnd && endDate >= themeStart);
    });
    
    if (overlappingTheme) {
      errorToast(`A program theme "${overlappingTheme.title}" already exists during this period (${overlappingTheme.Startdate} to ${overlappingTheme.Enddate})`);
      return;
    }

    // Calculate individual week dates
    const weeklyDates: { [key: string]: { startDate: string; endDate: string } } = {};
    const programStartDate = new Date(editingTheme.Startdate);
    
    for (let i = 1; i <= weeks; i++) {
      const weekStartDate = new Date(programStartDate);
      weekStartDate.setDate(programStartDate.getDate() + (i - 1) * 7);
      
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);
      
      weeklyDates[`week${i}`] = {
        startDate: weekStartDate.toISOString().split('T')[0],
        endDate: weekEndDate.toISOString().split('T')[0]
      };
    }

    try {
      setSaving(true);
      await updateWeeklyTheme(editingTheme.id, {
        title: editingTheme.title,
        description: editingTheme.description,
        Startdate: editingTheme.Startdate,
        Enddate: editingTheme.Enddate,
        weeklyThemes: weeklyThemeInputs,
        weeklyDates: weeklyDates,
        dailyMorningThemes: dailyMorningThemes
      });

      const updatedTheme = { ...editingTheme, weeklyThemes: weeklyThemeInputs, weeklyDates: weeklyDates, dailyMorningThemes: dailyMorningThemes };
      setThemes(themes.map(t => t.id === editingTheme.id ? updatedTheme : t));
      setEditingTheme(null);
      setWeeklyThemeInputs({});
      setDailyMorningThemes({});
      setWeekCount(0);
      setExpandedWeek(null);
      successToast("Program theme updated successfully!");
    } catch (error) {
      console.error("Error updating theme:", error);
      errorToast("Failed to update program theme");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTheme = async (id: string) => {
    // Find the theme to check if it's currently active
    const themeToDelete = themes.find(t => t.id === id);
    if (!themeToDelete) return;

    // Check if theme is currently active (today's date is within the theme's date range)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    
    const startDate = new Date(themeToDelete.Startdate);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(themeToDelete.Enddate);
    endDate.setHours(0, 0, 0, 0);

    if (today >= startDate && today <= endDate) {
      errorToast("Cannot delete this program theme as it is currently active in Today's Content. Please wait until the theme period ends or edit the dates.");
      return;
    }

    if (!confirm("Are you sure you want to delete this program theme?")) return;

    try {
      await deleteWeeklyTheme(id);
      setThemes(themes.filter(t => t.id !== id));
      successToast("Program theme deleted successfully!");
    } catch (error) {
      console.error("Error deleting theme:", error);
      errorToast("Failed to delete program theme");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="ml-2 text-lg">Loading program themes...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            Program Themes Management
          </h2>
          <p className="text-base text-gray-600 mt-1">Create and manage program journey themes</p>
        </div>
        
        {activeTab === "manage" && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary h-12 px-6 text-base font-semibold w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" />
              Add New Theme
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Program Theme</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div>
                <Label htmlFor="theme-title" className="text-base font-semibold text-gray-700">Theme Title *</Label>
                <Input
                  id="theme-title"
                  value={newTheme.title}
                  onChange={(e) => setNewTheme({...newTheme, title: e.target.value})}
                  placeholder="e.g., Calm and Equanimity"
                  className="h-11 text-base mt-2"
                />
              </div>

              <div>
                <Label htmlFor="theme-description" className="text-base font-semibold text-gray-700">Description *</Label>
                <Textarea
                  id="theme-description"
                  value={newTheme.description}
                  onChange={(e) => setNewTheme({...newTheme, description: e.target.value})}
                  placeholder="Brief overview of the theme's focus and purpose"
                  className="min-h-[120px] text-base mt-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="start-date" className="text-base font-semibold text-gray-700">Start Date *</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={newTheme.Startdate}
                    onChange={(e) => setNewTheme({...newTheme, Startdate: e.target.value})}
                    className="h-11 text-base mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="end-date" className="text-base font-semibold text-gray-700">End Date *</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={newTheme.Enddate}
                    onChange={(e) => setNewTheme({...newTheme, Enddate: e.target.value})}
                    className="h-11 text-base mt-2"
                  />
                </div>
              </div>
              <p className="text-sm text-indigo-600 bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                <strong>Note:</strong> Program theme duration must be 7 days or multiples of 7 (e.g., 7, 14, 21, 28, 35, 42, 49 days)
              </p>

              {weekCount > 0 && (
                <div className="space-y-4 border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900">Weekly Themes ({weekCount} weeks)</h3>
                  <p className="text-sm text-gray-600">Set a specific theme for each week of the program</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.from({ length: weekCount }, (_, i) => i + 1).map((weekNum) => (
                      <div key={weekNum} className="space-y-2">
                        <Label htmlFor={`week-${weekNum}`} className="text-base font-semibold text-gray-700">
                          Week {weekNum} Theme *
                        </Label>
                        <Input
                          id={`week-${weekNum}`}
                          value={weeklyThemeInputs[`week${weekNum}`] || ""}
                          onChange={(e) => setWeeklyThemeInputs({...weeklyThemeInputs, [`week${weekNum}`]: e.target.value})}
                          placeholder={`e.g., Mindfulness, Gratitude, Self-Care`}
                          className="h-11 text-base"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Daily Morning Themes for each week */}
                  <div className="mt-6 space-y-4">
                    <h4 className="text-base font-semibold text-gray-900">Daily Morning Themes (7 days per week)</h4>
                    <p className="text-sm text-gray-600">Set a morning theme for each day of the week</p>
                    {Array.from({ length: weekCount }, (_, i) => i + 1).map((weekNum) => {
                      // Calculate the start date for this week
                      const programStartDate = new Date(newTheme.Startdate!);
                      const weekStartDate = new Date(programStartDate);
                      weekStartDate.setDate(programStartDate.getDate() + (weekNum - 1) * 7);
                      
                      return (
                        <div key={`daily-week-${weekNum}`} className="border border-gray-200 rounded-lg p-4">
                          <button
                            type="button"
                            onClick={() => setExpandedWeek(expandedWeek === weekNum ? null : weekNum)}
                            className="w-full flex items-center justify-between text-left"
                          >
                            <span className="font-semibold text-gray-900">
                              Week {weekNum} - Daily Themes ({weekStartDate.toLocaleDateString()} onwards)
                            </span>
                            <span className="text-gray-500">{expandedWeek === weekNum ? "▼" : "▶"}</span>
                          </button>
                          {expandedWeek === weekNum && (
                            <div className="mt-4 grid grid-cols-1 gap-3">
                              {Array.from({ length: 7 }, (_, dayIndex) => {
                                const currentDate = new Date(weekStartDate);
                                currentDate.setDate(weekStartDate.getDate() + dayIndex);
                                const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
                                const dateStr = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                
                                return (
                                  <div key={`week${weekNum}-day${dayIndex + 1}`} className="space-y-1">
                                    <Label className="text-sm font-semibold text-gray-900">
                                      Day {(weekNum - 1) * 7 + dayIndex + 1} - {dayName} ({dateStr})
                                    </Label>
                                    <Input
                                      value={dailyMorningThemes[`week${weekNum}`]?.[`day${dayIndex + 1}`] || ""}
                                      onChange={(e) => {
                                        const updated = { ...dailyMorningThemes };
                                        if (!updated[`week${weekNum}`]) updated[`week${weekNum}`] = {};
                                        updated[`week${weekNum}`][`day${dayIndex + 1}`] = e.target.value;
                                        setDailyMorningThemes(updated);
                                      }}
                                      placeholder={`Morning theme for ${dayName}`}
                                      className="h-10 text-sm"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="h-11 px-6 text-base font-semibold">
                  Cancel
                </Button>
                <Button onClick={handleAddTheme} disabled={saving} className="btn-theme-primary h-11 px-6 text-base font-semibold">
                  {saving ? "Saving..." : "Save Theme"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("manage")}
          className={`px-6 py-3 font-semibold text-base transition-all ${
            activeTab === "manage"
              ? "border-b-2 border-indigo-500 text-indigo-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <List className="w-5 h-5 inline mr-2" />
          Manage Themes
        </button>
        <button
          onClick={() => setActiveTab("schedule")}
          className={`px-6 py-3 font-semibold text-base transition-all ${
            activeTab === "schedule"
              ? "border-b-2 border-indigo-500 text-indigo-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <PlayCircle className="w-5 h-5 inline mr-2" />
          Content Schedule
        </button>
        <button
          onClick={() => setActiveTab("active")}
          className={`px-6 py-3 font-semibold text-base transition-all ${
            activeTab === "active"
              ? "border-b-2 border-indigo-500 text-indigo-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Activity className="w-5 h-5 inline mr-2" />
          Active Theme
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "manage" && (
      <div className="space-y-5">
        {themes.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="p-16 text-center">
              <Sparkles className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-700">No program themes yet</p>
              <p className="text-base text-gray-500 mt-2">Get started by adding your first theme</p>
            </CardContent>
          </Card>
        ) : (
          themes.map((theme) => (
            <Card key={theme.id} className="transition-all duration-300 hover:shadow-lg border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-6">
                  <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
                    <div className="flex flex-col items-center pt-2">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-md">
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 leading-tight">{theme.title}</h3>
                          <p className="text-base text-gray-600 mt-2 line-clamp-2">{theme.description}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-2 sm:mt-4">
                        <div className="flex items-center gap-2 text-sm sm:text-base text-gray-700">
                          <Calendar className="w-5 h-5 text-gray-500" />
                          <span className="font-medium">{theme.Startdate} - {theme.Enddate}</span>
                        </div>
                      </div>

                      {theme.weeklyThemes && Object.keys(theme.weeklyThemes).length > 0 && (
                        <div className="mt-4 pt-4 border-t border-purple-200">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Weekly Themes:</h4>
                          <div className="space-y-2">
                            {Object.entries(theme.weeklyThemes).sort(([a], [b]) => a.localeCompare(b)).map(([week, weekTheme]) => {
                              const weekDates = theme.weeklyDates?.[week];
                              return (
                                <div key={week} className="flex items-center justify-between bg-indigo-50 px-3 py-2 rounded-lg">
                                  <span className="font-medium text-indigo-900">
                                    {week.replace('week', 'Week ')}: {weekTheme}
                                  </span>
                                  {weekDates && (
                                    <span className="text-sm text-indigo-700">
                                      {weekDates.startDate} to {weekDates.endDate}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 lg:mt-0 flex items-center gap-2 sm:gap-3 flex-shrink-0 self-end lg:self-auto">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => handleEditTheme(theme)}
                      className="h-10 w-10 sm:h-11 sm:w-11 p-0 border-2 hover:border-indigo-500 hover:bg-indigo-50"
                    >
                      <Edit className="w-5 h-5 text-indigo-600" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => handleDeleteTheme(theme.id!)}
                      className="h-10 w-10 sm:h-11 sm:w-11 p-0 border-2 hover:border-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      )}

      {/* Edit Theme Dialog - Always available */}
      {editingTheme && (
        <Dialog open={!!editingTheme} onOpenChange={() => setEditingTheme(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Edit Program Theme</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div>
                <Label htmlFor="edit-title" className="text-base font-semibold text-gray-700">Theme Title *</Label>
                <Input
                  id="edit-title"
                  value={editingTheme.title}
                  onChange={(e) => setEditingTheme({...editingTheme, title: e.target.value})}
                  className="h-11 text-base mt-2"
                />
              </div>

              <div>
                <Label htmlFor="edit-description" className="text-base font-semibold text-gray-700">Description *</Label>
                <Textarea
                  id="edit-description"
                  value={editingTheme.description}
                  onChange={(e) => setEditingTheme({...editingTheme, description: e.target.value})}
                  className="min-h-[120px] text-base mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="edit-start" className="text-base font-semibold text-gray-700">Start Date *</Label>
                  <Input
                    id="edit-start"
                    type="date"
                    value={editingTheme.Startdate}
                    onChange={(e) => setEditingTheme({...editingTheme, Startdate: e.target.value})}
                    className="h-11 text-base mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="edit-end" className="text-base font-semibold text-gray-700">End Date *</Label>
                  <Input
                    id="edit-end"
                    type="date"
                    value={editingTheme.Enddate}
                    onChange={(e) => setEditingTheme({...editingTheme, Enddate: e.target.value})}
                    className="h-11 text-base mt-2"
                  />
                </div>
              </div>
              <p className="text-sm text-indigo-600 bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                <strong>Note:</strong> Program theme duration must be 7 days or multiples of 7 (e.g., 7, 14, 21, 28, 35, 42, 49 days)
              </p>

              {weekCount > 0 && (
                <div className="space-y-4 border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900">Weekly Themes ({weekCount} weeks)</h3>
                  <p className="text-sm text-gray-600">Set a specific theme for each week of the program</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.from({ length: weekCount }, (_, i) => i + 1).map((weekNum) => (
                      <div key={weekNum} className="space-y-2">
                        <Label htmlFor={`edit-week-${weekNum}`} className="text-base font-semibold text-gray-700">
                          Week {weekNum} Theme *
                        </Label>
                        <Input
                          id={`edit-week-${weekNum}`}
                          value={weeklyThemeInputs[`week${weekNum}`] || ""}
                          onChange={(e) => setWeeklyThemeInputs({...weeklyThemeInputs, [`week${weekNum}`]: e.target.value})}
                          placeholder={`e.g., Mindfulness, Gratitude, Self-Care`}
                          className="h-11 text-base"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Daily Morning Themes for each week */}
                  <div className="mt-6 space-y-4">
                    <h4 className="text-base font-semibold text-gray-900">Daily Morning Themes (7 days per week)</h4>
                    <p className="text-sm text-gray-600">Set a morning theme for each day of the week</p>
                    {Array.from({ length: weekCount }, (_, i) => i + 1).map((weekNum) => {
                      // Calculate the start date for this week
                      const programStartDate = new Date(editingTheme.Startdate);
                      const weekStartDate = new Date(programStartDate);
                      weekStartDate.setDate(programStartDate.getDate() + (weekNum - 1) * 7);
                      
                      return (
                        <div key={`edit-daily-week-${weekNum}`} className="border border-gray-200 rounded-lg p-4">
                          <button
                            type="button"
                            onClick={() => setExpandedWeek(expandedWeek === weekNum ? null : weekNum)}
                            className="w-full flex items-center justify-between text-left"
                          >
                            <span className="font-semibold text-gray-900">
                              Week {weekNum} - Daily Themes ({weekStartDate.toLocaleDateString()} onwards)
                            </span>
                            <span className="text-gray-500">{expandedWeek === weekNum ? "▼" : "▶"}</span>
                          </button>
                          {expandedWeek === weekNum && (
                            <div className="mt-4 grid grid-cols-1 gap-3">
                              {Array.from({ length: 7 }, (_, dayIndex) => {
                                const currentDate = new Date(weekStartDate);
                                currentDate.setDate(weekStartDate.getDate() + dayIndex);
                                const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
                                const dateStr = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                
                                return (
                                  <div key={`edit-week${weekNum}-day${dayIndex + 1}`} className="space-y-1">
                                    <Label className="text-sm font-semibold text-gray-900">
                                      Day {(weekNum - 1) * 7 + dayIndex + 1} - {dayName} ({dateStr})
                                    </Label>
                                    <Input
                                      value={dailyMorningThemes[`week${weekNum}`]?.[`day${dayIndex + 1}`] || ""}
                                      onChange={(e) => {
                                        const updated = { ...dailyMorningThemes };
                                        if (!updated[`week${weekNum}`]) updated[`week${weekNum}`] = {};
                                        updated[`week${weekNum}`][`day${dayIndex + 1}`] = e.target.value;
                                        setDailyMorningThemes(updated);
                                      }}
                                      placeholder={`Morning theme for ${dayName}`}
                                      className="h-10 text-sm"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={() => setEditingTheme(null)} className="h-11 px-6 text-base font-semibold">
                  Cancel
                </Button>
                <Button onClick={handleUpdateTheme} disabled={saving} className="btn-theme-primary h-11 px-6 text-base font-semibold">
                  {saving ? "Updating..." : "Update Theme"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Content Schedule Tab */}
      {activeTab === "schedule" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Daily Routine Content Schedule</h3>
              <p className="text-gray-600 mb-6">View all audio/video content assigned to specific dates</p>
              
              {dailyRoutines.length === 0 ? (
                <div className="text-center py-12">
                  <PlayCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg text-gray-600">No content scheduled yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {dailyRoutines
                    .sort((a, b) => new Date(a.startdate).getTime() - new Date(b.startdate).getTime())
                    .map((routine) => (
                      <Card key={routine.id} className="border-l-4 border-indigo-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  routine.Type === "morning" ? "bg-orange-100 text-orange-800" :
                                  routine.Type === "afternoon" ? "bg-blue-100 text-blue-800" :
                                  "bg-indigo-100 text-indigo-800"
                                }`}>
                                  {routine.Type.charAt(0).toUpperCase() + routine.Type.slice(1)}
                                </span>
                                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800">
                                  {routine.MediaType}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-gray-900">{routine.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">Duration: {routine.Duration} seconds</p>
                              <div className="flex items-center gap-2 mt-2 text-sm text-gray-700">
                                <Calendar className="w-4 h-4" />
                                <span>{routine.startdate} to {routine.enddate}</span>
                              </div>
                              {routine.Associatedtheme && (
                                <p className="text-sm text-indigo-600 mt-2">
                                  <Sparkles className="w-4 h-4 inline mr-1" />
                                  Theme: {routine.Associatedtheme}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Active Theme Tab */}
      {activeTab === "active" && (
        <div className="space-y-4">
          {activeTheme ? (
            <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md">
                    <Activity className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900">{activeTheme.title}</h3>
                    <p className="text-gray-600 mt-2">{activeTheme.description}</p>
                    <div className="flex items-center gap-2 mt-3 text-gray-700">
                      <Calendar className="w-5 h-5" />
                      <span className="font-medium">{activeTheme.Startdate} - {activeTheme.Enddate}</span>
                    </div>
                  </div>
                </div>

                {activeTheme.weeklyThemes && Object.keys(activeTheme.weeklyThemes).length > 0 && (
                  <div className="mt-6 pt-6 border-t border-green-200">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Weekly Themes:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(activeTheme.weeklyThemes).sort(([a], [b]) => a.localeCompare(b)).map(([week, weekTheme]) => {
                        const weekNum = parseInt(week.replace('week', ''));
                        const startDate = new Date(activeTheme.Startdate);
                        startDate.setDate(startDate.getDate() + (weekNum - 1) * 7);
                        const endDate = new Date(startDate);
                        endDate.setDate(endDate.getDate() + 6);
                        
                        const today = new Date();
                        const isCurrentWeek = today >= startDate && today <= endDate;
                        
                        return (
                          <div
                            key={week}
                            className={`p-4 rounded-lg border-2 ${
                              isCurrentWeek
                                ? "border-green-500 bg-green-100"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-gray-700">
                                {week.replace('week', 'Week ')}
                              </span>
                              {isCurrentWeek && (
                                <span className="px-2 py-1 text-xs font-bold bg-green-500 text-white rounded-full">
                                  CURRENT
                                </span>
                              )}
                            </div>
                            <p className="text-base font-bold text-gray-900">{weekTheme}</p>
                            <p className="text-xs text-gray-600 mt-2">
                              {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="p-16 text-center">
                <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-xl font-semibold text-gray-700">No Active Theme</p>
                <p className="text-base text-gray-500 mt-2">There is no program theme active for today's date</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default WeeklyThemes;








