"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { DatePicker } from "@/components/ui/date-picker";
import { 
  Plus, 
  Edit, 
  Trash2, 
  GripVertical, 
  Sun,
  Clock,
  FileText,
  Video,
  Music,
  Upload,
  Eye,
  EyeOff,
  Save,
  Loader2,
  Calendar,
  Sparkles
} from "lucide-react";
import { 
  getDailyRoutineSessions, 
  addDailyRoutineSession, 
  updateDailyRoutineSession, 
  deleteDailyRoutineSession,
  uploadMediaFile,
  deleteMediaFile,
  DailyRoutineSession 
} from "@/services/dailyRoutineService";
import { getActiveWeeklyTheme, getActiveDayNumber, getDayInfoForDate } from "@/services/weeklyThemeService";
import { successToast, errorToast } from "@/lib/toasts";

const MorningRoutine = () => {
  const [sessions, setSessions] = useState<DailyRoutineSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<DailyRoutineSession | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editSelectedFile, setEditSelectedFile] = useState<File | null>(null);
  const [activeWeeklyThemeId, setActiveWeeklyThemeId] = useState<string | null>(null);
  const [activeWeeklyThemeTitle, setActiveWeeklyThemeTitle] = useState<string>("");
  const [activeDayInfo, setActiveDayInfo] = useState<{ dayNumber: number; weekNumber: number; dayInWeek: number } | null>(null);
  const [selectedRoutineDayInfo, setSelectedRoutineDayInfo] = useState<{ dayNumber: number; weekNumber: number; dayInWeek: number; dateString: string } | null>(null);
  
  const [newSession, setNewSession] = useState<Partial<DailyRoutineSession>>({
    title: "",
    Duration: "0",
    Type: "morning", // Set to morning for this component
    Media: "",
    MediaType: "Text", // Default to Text
    mediaurl: "",
    Associatedtheme: activeWeeklyThemeTitle || "",
    weeklyThemeId: "",
    content: "", // Add content field
    startdate: new Date().toISOString().split('T')[0],
    enddate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    routineDate: new Date().toISOString().split('T')[0],
    programDay: undefined,
    programWeek: undefined,
    dayInWeek: undefined,
    isActive: true,
    order: 1
  });

  // Date picker states
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));
  const [editStartDate, setEditStartDate] = useState<Date>(new Date());
  const [editEndDate, setEditEndDate] = useState<Date>(new Date());

  // Function to calculate duration from media file in seconds
  const calculateMediaDuration = async (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const isAudio = file.type.startsWith('audio/');
      

      if (isVideo) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          URL.revokeObjectURL(url);
          const durationInSeconds = Math.round(video.duration); // Exact duration in seconds
          resolve(durationInSeconds);
        };
        video.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Failed to load video metadata'));
        };
        video.src = url;
      } else if (isAudio) {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.onloadedmetadata = () => {
          URL.revokeObjectURL(url);
          const durationInSeconds = Math.round(audio.duration); // Exact duration in seconds
          resolve(durationInSeconds);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Failed to load audio metadata'));
        };
        audio.src = url;
      } else {
        URL.revokeObjectURL(url);
        reject(new Error('Unsupported file type'));
      }
    });
  };



  // Load sessions and active weekly theme on component mount
  useEffect(() => {
    loadSessions();
    loadActiveWeeklyTheme();
  }, []);



  const loadSessions = async () => {
    try {
      setLoading(true);
      console.log("Loading morning routine sessions...");
      const fetchedSessions = await getDailyRoutineSessions("morning");
      console.log("Fetched sessions:", fetchedSessions);
      setSessions(fetchedSessions);
      console.log("Sessions state updated");
      
      // Recalculate next available day after loading sessions
      const activeTheme = await getActiveWeeklyTheme();
      if (activeTheme) {
        await calculateNextAvailableDay(activeTheme, fetchedSessions);
      }
    } catch (error) {
      console.error("Error loading sessions:", error);
      errorToast("Failed to load morning routine sessions");
    } finally {
      setLoading(false);
    }
  };

  const loadActiveWeeklyTheme = async () => {
    try {
      console.log("🔍 Loading active weekly theme...");
      const activeTheme = await getActiveWeeklyTheme();
      if (activeTheme && activeTheme.id) {
        setActiveWeeklyThemeId(activeTheme.id);
        setActiveWeeklyThemeTitle(activeTheme.title);
        setNewSession(prev => ({ ...prev, weeklyThemeId: activeTheme.id }));
        console.log("✅ Active weekly theme loaded:", activeTheme.title);
        
        // Load active day info
        const dayInfo = await getActiveDayNumber();
        if (dayInfo) {
          setActiveDayInfo(dayInfo);
          console.log("✅ Active day info loaded:", dayInfo);
        }
        
        // Calculate next available day for new routine
        await calculateNextAvailableDay(activeTheme);
      } else {
        console.log("ℹ️ No active weekly theme for current date");
      }
    } catch (error) {
      console.error("❌ Error loading active weekly theme:", error);
    }
  };

  // Calculate the next available day for creating a routine
  const calculateNextAvailableDay = async (activeTheme: any, currentSessions?: DailyRoutineSession[]) => {
    try {
      const sessionsToCheck = currentSessions || sessions;
      console.log("🔍 Calculating next available day...");
      console.log("📊 Sessions to check:", sessionsToCheck.length);
      
      const programStartDate = new Date(activeTheme.Startdate);
      programStartDate.setHours(0, 0, 0, 0);
      
      const programEndDate = new Date(activeTheme.Enddate);
      programEndDate.setHours(0, 0, 0, 0);
      
      // Find the highest day number from existing sessions
      // Check both programDay field and calculate from routineDate/startdate
      let maxDayNumber = 0;
      
      sessionsToCheck.forEach(session => {
        let dayNumber = 0;
        
        // First, try to use programDay if it exists
        if (session.programDay) {
          dayNumber = session.programDay;
          console.log(`  - Session "${session.title}" has programDay: ${dayNumber}`);
        } 
        // Otherwise, calculate from routineDate
        else if (session.routineDate) {
          const routineDate = new Date(session.routineDate);
          routineDate.setHours(0, 0, 0, 0);
          const daysDiff = Math.floor((routineDate.getTime() - programStartDate.getTime()) / (1000 * 60 * 60 * 24));
          dayNumber = daysDiff + 1;
          console.log(`  - Session "${session.title}" calculated from routineDate: ${dayNumber}`);
        }
        // Fallback: calculate from startdate
        else if (session.startdate) {
          const startDate = new Date(session.startdate);
          startDate.setHours(0, 0, 0, 0);
          const daysDiff = Math.floor((startDate.getTime() - programStartDate.getTime()) / (1000 * 60 * 60 * 24));
          dayNumber = daysDiff + 1;
          console.log(`  - Session "${session.title}" calculated from startdate: ${dayNumber}`);
        }
        
        if (dayNumber > maxDayNumber) {
          maxDayNumber = dayNumber;
        }
      });
      
      console.log("📈 Max day number found:", maxDayNumber);
      
      // Calculate current day number in the program
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const daysSinceStart = Math.floor((today.getTime() - programStartDate.getTime()) / (1000 * 60 * 60 * 24));
      const currentDayNumber = daysSinceStart + 1;
      console.log("📅 Current day number:", currentDayNumber);
      
      // Next day is max + 1, or current day if no sessions exist
      let nextDayNumber;
      if (maxDayNumber === 0) {
        // No routines exist, start from current day
        nextDayNumber = currentDayNumber;
        console.log("🆕 No routines exist, starting from current day:", nextDayNumber);
      } else {
        // Routines exist, next day is max + 1
        nextDayNumber = maxDayNumber + 1;
        console.log("➕ Next day after max:", nextDayNumber);
      }
      
      // Calculate the date for this day
      const nextDate = new Date(programStartDate);
      nextDate.setDate(programStartDate.getDate() + (nextDayNumber - 1));
      
      // Check if next date is beyond program end date
      if (nextDate > programEndDate) {
        console.log("⚠️ Next day would be beyond program end date");
        errorToast("All program days have been assigned routines!");
        return;
      }
      
      const nextDateString = nextDate.toISOString().split('T')[0];
      console.log("📆 Next date string:", nextDateString);
      
      // Get day info for this date
      const dayInfo = await getDayInfoForDate(nextDateString);
      
      if (dayInfo) {
        setSelectedRoutineDayInfo(dayInfo);
        setNewSession(prev => ({
          ...prev,
          routineDate: nextDateString,
          programDay: dayInfo.dayNumber,
          programWeek: dayInfo.weekNumber,
          dayInWeek: dayInfo.dayInWeek
        }));
        console.log(`✅ Next available day set: Day ${nextDayNumber} (${nextDateString})`);
      }
    } catch (error) {
      console.error("❌ Error calculating next available day:", error);
    }
  };

  const handleAddSession = async () => {
    if (!newSession.title) {
      errorToast("Please fill in the session title");
      return;
    }
    
    // Check if there's an active weekly theme and use its dates
    const activeTheme = await getActiveWeeklyTheme();
    if (!activeTheme) {
      errorToast("Cannot save routine: No active weekly theme exists. Please create a weekly theme first.");
      return;
    }
    
    // Use the active theme's dates for the routine
    const routineStartDate = activeTheme.Startdate;
    const routineEndDate = activeTheme.Enddate;
    
    // For audio/video, a file must be selected
    if ((newSession.MediaType === "Video" || newSession.MediaType === "Audio") && !selectedFile) {
      errorToast("Please select a media file");
      return;
    }

    // Check for maximum 3 routines in the same date range
    const newStartDate = new Date(routineStartDate);
    const newEndDate = new Date(routineEndDate);
    
    const overlappingRoutines = sessions.filter(session => {
      const sessionStart = new Date(session.startdate);
      const sessionEnd = new Date(session.enddate);
      
      // Check if dates overlap
      return (newStartDate <= sessionEnd && newEndDate >= sessionStart);
    });
    
    if (overlappingRoutines.length >= 3) {
      errorToast(`Maximum 3 morning routines allowed for overlapping dates. Currently ${overlappingRoutines.length} routines exist in this period (${routineStartDate} to ${routineEndDate})`);
      return;
    }

    try {
      setSaving(true);
      
      let mediaUrl = "";
      let mediaFilename = newSession.Media || "";
      
      // Upload file if one is selected
      if (selectedFile && (newSession.MediaType === "Video" || newSession.MediaType === "Audio")) {
        console.log("Starting file upload...", {
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          fileType: selectedFile.type,
          mediaType: newSession.MediaType
        });
        
        try {
          mediaUrl = await uploadMediaFile(selectedFile, "morning");
          mediaFilename = selectedFile.name;
          
          // Verify URL was returned
          if (!mediaUrl) {
            throw new Error("Upload succeeded but no URL was returned");
          }
          
          console.log("File uploaded successfully!", {
            fileName: mediaFilename,
            mediaUrl: mediaUrl
          });
          successToast("Media file uploaded successfully!");
        } catch (uploadError) {
          console.error("Error uploading file:", uploadError);
          errorToast(`Failed to upload media file: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
          setSaving(false);
          return;
        }
      } else if (newSession.MediaType === "Video" || newSession.MediaType === "Audio") {
        // User selected Video/Audio but didn't pick a file
        errorToast("Please select a file to upload");
        setSaving(false);
        return;
      }

      console.log("📝 newSession state before saving:", {
        routineDate: newSession.routineDate,
        programDay: newSession.programDay,
        programWeek: newSession.programWeek,
        dayInWeek: newSession.dayInWeek
      });

      const sessionToAdd: Omit<DailyRoutineSession, 'id'> = {
        title: newSession.title!,
        Duration: newSession.Duration!,
        Type: "morning",
        Media: mediaFilename,
        MediaType: newSession.MediaType || "Text",
        mediaurl: mediaUrl,
        Associatedtheme: activeWeeklyThemeTitle || "",
        weeklyThemeId: activeTheme.id || "",
        startdate: routineStartDate,
        enddate: routineEndDate,
        routineDate: newSession.routineDate,
        programDay: newSession.programDay,
        programWeek: newSession.programWeek,
        dayInWeek: newSession.dayInWeek,
        isActive: newSession.isActive!,
        order: newSession.order || sessions.length + 1
      };

      console.log("💾 Saving session to Firestore:", {
        routineDate: sessionToAdd.routineDate,
        programDay: sessionToAdd.programDay,
        programWeek: sessionToAdd.programWeek,
        dayInWeek: sessionToAdd.dayInWeek,
        weeklyThemeId: sessionToAdd.weeklyThemeId,
        hasWeeklyThemeId: !!sessionToAdd.weeklyThemeId
      });
      
      if ((sessionToAdd.MediaType === "Video" || sessionToAdd.MediaType === "Audio") && !sessionToAdd.mediaurl) {
        console.error("⚠️ WARNING: Trying to save Video/Audio session without mediaurl!");
        errorToast("Upload succeeded but URL is missing. Please try again.");
        setSaving(false);
        return;
      }
      
      const newId = await addDailyRoutineSession(sessionToAdd);
      console.log("Session saved with ID:", newId, "mediaurl:", sessionToAdd.mediaurl);
      
      // Reload sessions from database to ensure fresh state
      // This will also recalculate the next available day
      await loadSessions();
      
      // Reset form
      setNewSession({
        title: "",
        Duration: "0",
        Type: "morning",
        Media: "",
        MediaType: "Text",
        mediaurl: "",
        Associatedtheme: activeWeeklyThemeTitle || "",
        weeklyThemeId: activeWeeklyThemeId || "",
        startdate: new Date().toISOString().split('T')[0],
        enddate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        routineDate: "",
        programDay: undefined,
        programWeek: undefined,
        dayInWeek: undefined,
        isActive: true,
        order: sessions.length + 2
      });
      
      setSelectedFile(null);
      setIsAddDialogOpen(false);
      successToast("Morning session added successfully!");
    } catch (error) {
      console.error("Error adding session:", error);
      errorToast("Failed to add session");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSession = (session: DailyRoutineSession) => {
    setEditingSession(session);
    setEditStartDate(new Date(session.startdate));
    setEditEndDate(new Date(session.enddate));
  };

  const handleUpdateSession = async () => {
    if (!editingSession || !editingSession.id) return;

    try {
      setSaving(true);
      
      let mediaUrl = editingSession.mediaurl || "";
      let mediaFilename = editingSession.Media || "";
      
      // Upload new file if one is selected
      if (editSelectedFile && (editingSession.MediaType === "Video" || editingSession.MediaType === "Audio")) {
        try {
          // Delete old file if exists
          if (editingSession.mediaurl) {
            await deleteMediaFile(editingSession.mediaurl);
          }
          
          mediaUrl = await uploadMediaFile(editSelectedFile, "morning");
          mediaFilename = editSelectedFile.name;
        } catch (uploadError) {
          console.error("Error uploading file:", uploadError);
          errorToast(`Failed to upload media file: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
          setSaving(false);
          return;
        }
      }

      const updatedSession = {
        ...editingSession,
        Media: mediaFilename,
        mediaurl: mediaUrl
      };

      await updateDailyRoutineSession(editingSession.id, {
        title: updatedSession.title,
        Duration: updatedSession.Duration,
        Media: updatedSession.Media,
        MediaType: updatedSession.MediaType,
        mediaurl: updatedSession.mediaurl,
        Associatedtheme: activeWeeklyThemeTitle || updatedSession.Associatedtheme,
        weeklyThemeId: updatedSession.weeklyThemeId,
        startdate: updatedSession.startdate,
        enddate: updatedSession.enddate,
        isActive: updatedSession.isActive,
        order: updatedSession.order
      });

      setSessions(sessions.map(s => s.id === editingSession.id ? updatedSession : s));
      setEditingSession(null);
      setEditSelectedFile(null);
      successToast("Session updated successfully!");
    } catch (error) {
      console.error("Error updating session:", error);
      errorToast("Failed to update session");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm("Are you sure you want to delete this session?")) return;

    try {
      const sessionToDelete = sessions.find(s => s.id === id);
      if (sessionToDelete?.mediaurl) {
        await deleteMediaFile(sessionToDelete.mediaurl);
      }
      await deleteDailyRoutineSession(id);
      setSessions(sessions.filter(s => s.id !== id));
      successToast("Session deleted successfully!");
    } catch (error) {
      console.error("Error deleting session:", error);
      errorToast("Failed to delete session");
    }
  };

  const getTypeIcon = (mediaType: string) => {
    switch (mediaType) {
      case 'Audio': return <Music className="w-5 h-5 text-blue-600" />;
      case 'Video': return <Video className="w-5 h-5 text-purple-600" />;
      case 'Text': return <FileText className="w-5 h-5 text-orange-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const renderMediaInput = (mediaType: string, value: string, mediaUrl: string, onChange: (value: string) => void, isEdit: boolean = false) => {
    const inputId = isEdit ? "edit-media" : "media";
    
    switch (mediaType) {
      case 'Video':
        return (
          <div className="space-y-2">
            <Label htmlFor={inputId} className="text-base font-semibold text-gray-700">Select Video File</Label>
            <div className="flex items-center gap-3">
              <Input
                id={inputId}
                type="file"
                accept="video/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (isEdit) {
                      setEditSelectedFile(file);
                    } else {
                      setSelectedFile(file);
                    }
                    onChange(file.name);
                    
                    // Auto-calculate duration in seconds
                    try {
                      const durationInSeconds = await calculateMediaDuration(file);
                      const minutes = Math.floor(durationInSeconds / 60);
                      const seconds = durationInSeconds % 60;
                      const displayTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                      
                      if (isEdit && editingSession) {
                        setEditingSession({...editingSession, Duration: durationInSeconds.toString()});
                      } else {
                        setNewSession({...newSession, Duration: durationInSeconds.toString()});
                      }
                      successToast(`Duration: ${displayTime} (${durationInSeconds}s)`);
                    } catch (error) {
                      console.error("Error calculating duration:", error);
                      errorToast("Failed to calculate media duration");
                    }
                  }
                }}
                className="h-11 text-base"
              />
              <Upload className="w-5 h-5 text-gray-500" />
            </div>
            {value && <p className="text-sm text-gray-600">Selected: {value}</p>}
            {mediaUrl && (
              <div className="mt-2">
                <video controls className="w-full max-w-md h-32 rounded-md">
                  <source src={mediaUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            )}
          </div>
        );
      
      case 'Audio':
        return (
          <div className="space-y-2">
            <Label htmlFor={inputId} className="text-base font-semibold text-gray-700">Select Audio File</Label>
            <div className="flex items-center gap-3">
              <Input
                id={inputId}
                type="file"
                accept="audio/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (isEdit) {
                      setEditSelectedFile(file);
                    } else {
                      setSelectedFile(file);
                    }
                    onChange(file.name);
                    
                    // Auto-calculate duration in seconds
                    try {
                      const durationInSeconds = await calculateMediaDuration(file);
                      const minutes = Math.floor(durationInSeconds / 60);
                      const seconds = durationInSeconds % 60;
                      const displayTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                      
                      if (isEdit && editingSession) {
                        setEditingSession({...editingSession, Duration: durationInSeconds.toString()});
                      } else {
                        setNewSession({...newSession, Duration: durationInSeconds.toString()});
                      }
                      successToast(`Duration: ${displayTime} (${durationInSeconds}s)`);
                    } catch (error) {
                      console.error("Error calculating duration:", error);
                      errorToast("Failed to calculate media duration");
                    }
                  }
                }}
                className="h-11 text-base"
              />
              <Upload className="w-5 h-5 text-gray-500" />
            </div>
            {value && <p className="text-sm text-gray-600">Selected: {value}</p>}
            {mediaUrl && (
              <div className="mt-2">
                <audio controls className="w-full max-w-md">
                  <source src={mediaUrl} type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </div>
        );
      
      case 'Text':
        return (
          <div className="space-y-2">
            <Label htmlFor={inputId} className="text-base font-semibold text-gray-700">Text Content</Label>
            <Textarea
              id={inputId}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Enter your text content here..."
              className="min-h-[120px] text-base resize-none"
              rows={5}
            />
          </div>
        );
      
      default:
        return (
          <div className="space-y-2">
            <Label htmlFor={inputId} className="text-base font-semibold text-gray-700">Media URL/File</Label>
            <Input
              id={inputId}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://example.com/media or filename"
              className="h-11 text-base"
            />
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        <span className="ml-2 text-lg">Loading morning routine sessions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-amber-400 via-orange-500 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg">
            <Sun className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Morning Routine</h1>
            <p className="text-lg text-gray-600 mt-2">Manage morning session scheduling and content</p>
            {activeWeeklyThemeTitle && (
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <Badge className="bg-indigo-100 text-indigo-800 border border-indigo-300 px-3 py-1">
                  <Calendar className="w-3 h-3 mr-1.5 inline" />
                  Active Theme: {activeWeeklyThemeTitle}
                </Badge>
                {activeDayInfo && (
                  <Badge className="bg-green-100 text-green-800 border border-green-300 px-3 py-1">
                    <Sparkles className="w-3 h-3 mr-1.5 inline" />
                    Day {activeDayInfo.dayNumber} (Week {activeDayInfo.weekNumber}, Day {activeDayInfo.dayInWeek})
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={async (open) => {
          setIsAddDialogOpen(open);
          if (open) {
            console.log("🚪 Add dialog opened - reloading sessions...");
            // Reload sessions first to get the latest data
            const fetchedSessions = await getDailyRoutineSessions("morning");
            console.log("📥 Fetched sessions:", fetchedSessions.length);
            setSessions(fetchedSessions);
            
            // Recalculate next available day when dialog opens with fresh data
            const activeTheme = await getActiveWeeklyTheme();
            if (activeTheme) {
              console.log("🎯 Active theme found, calculating next day...");
              await calculateNextAvailableDay(activeTheme, fetchedSessions);
            }
          }
        }}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary h-12 px-6 text-base font-semibold shadow-lg w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" />
              Add New Session
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Morning Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-base font-semibold text-gray-700">Session Title</Label>
                  <Input
                    id="title"
                    value={newSession.title}
                    onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                    placeholder="e.g., Morning Meditation"
                    className="h-11 text-base"
                  />
                </div>
                {(newSession.MediaType === "Video" || newSession.MediaType === "Audio") && (
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-base font-semibold text-gray-700">
                      Duration (auto-calculated)
                    </Label>
                    <Input
                      id="duration"
                      value={newSession.Duration && newSession.Duration !== "0" 
                        ? `${Math.floor(parseInt(newSession.Duration) / 60)}:${(parseInt(newSession.Duration) % 60).toString().padStart(2, '0')}` 
                        : "Upload file to calculate"}
                      disabled={true}
                      className="h-11 text-base bg-gray-100 cursor-not-allowed"
                      placeholder="Will be calculated from media file"
                    />
                    <p className="text-xs text-blue-600">Duration is automatically detected from your media file</p>
                  </div>
                )}
              </div>

              {/* Auto-calculated Routine Day Info */}
              <div className="space-y-3 bg-gradient-to-r from-green-50 to-blue-50 p-5 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-green-600" />
                  <Label className="text-base font-semibold text-gray-900">
                    This Routine is for:
                  </Label>
                </div>
                {selectedRoutineDayInfo && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-green-600 text-white px-4 py-2 text-base font-semibold">
                        <Calendar className="w-4 h-4 mr-2 inline" />
                        Day {selectedRoutineDayInfo.dayNumber}
                      </Badge>
                      <Badge className="bg-blue-600 text-white px-4 py-2 text-base font-semibold">
                        Week {selectedRoutineDayInfo.weekNumber}
                      </Badge>
                      <Badge className="bg-purple-600 text-white px-4 py-2 text-base font-semibold">
                        Day {selectedRoutineDayInfo.dayInWeek} of Week
                      </Badge>
                    </div>
                    <div className="bg-white p-3 rounded-md border border-green-300">
                      <p className="text-base font-semibold text-gray-900">
                        📅 {new Date(selectedRoutineDayInfo.dateString).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-xs text-gray-600 mt-2">
                  ✨ Day number is automatically assigned based on existing routines. This will be the next routine in sequence.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="mediaType" className="text-base font-semibold text-gray-700">Content Type</Label>
                  <select
                    id="mediaType"
                    value={newSession.MediaType}
                    onChange={(e) => {
                      const newMediaType = e.target.value;
                      setNewSession({
                        ...newSession, 
                        MediaType: newMediaType, 
                        Media: "",
                        Duration: "0" // Reset duration when changing type
                      });
                      setSelectedFile(null);
                    }}
                    className="h-11 text-base border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    <option value="Text">Text Content</option>
                    <option value="Video">Video File</option>
                    <option value="Audio">Audio File</option>
                  </select>
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="mediaType" className="text-base font-semibold text-gray-700">Content Type</Label>
                  <select
                    id="mediaType"
                    value={newSession.MediaType}
                    onChange={(e) => {
                      const newMediaType = e.target.value;
                      setNewSession({
                        ...newSession, 
                        MediaType: newMediaType, 
                        Media: "",
                        Duration: "0" // Reset duration when changing type
                      });
                      setSelectedFile(null);
                    }}
                    className="h-11 text-base border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    <option value="Text">Text Content</option>
                    <option value="Video">Video File</option>
                    <option value="Audio">Audio File</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="order" className="text-base font-semibold text-gray-700">Order</Label>
                  <Input
                    id="order"
                    type="number"
                    value={newSession.order}
                    onChange={(e) => setNewSession({...newSession, order: parseInt(e.target.value) || 1})}
                    placeholder="1"
                    min="1"
                    className="h-11 text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="weeklyTheme" className="text-base font-semibold text-gray-700">Weekly Theme</Label>
                {activeWeeklyThemeId && activeWeeklyThemeTitle ? (
                  <div className="h-11 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 flex items-center justify-between">
                    <span className="text-base text-gray-900">{activeWeeklyThemeTitle}</span>
                    <Badge className="bg-green-100 text-green-800 border-green-300">Active</Badge>
                  </div>
                ) : (
                  <div className="h-11 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 flex items-center">
                    <span className="text-base text-gray-500">No active theme</span>
                  </div>
                )}
                <p className="text-xs text-gray-500">Automatically assigned based on current date</p>
              </div>

              {renderMediaInput(
                newSession.MediaType || "Text",
                newSession.Media || "",
                newSession.mediaurl || "",
                (value) => setNewSession({...newSession, Media: value})
              )}

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="h-11 px-6 text-base font-semibold">
                  Cancel
                </Button>
                <Button onClick={handleAddSession} disabled={saving} className="btn-theme-primary h-11 px-6 text-base font-semibold">
                  {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                  {saving ? "Saving..." : "Save Session"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sessions List */}
      <div className="space-y-5">
        {sessions.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="p-16 text-center">
              <Sun className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-700">No morning sessions yet</p>
              <p className="text-base text-gray-500 mt-2">Get started by adding your first session</p>
            </CardContent>
          </Card>
        ) : (
          sessions
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((session) => (
              <Card 
                key={session.id} 
                className={`transition-all duration-300 hover:shadow-lg border-2 overflow-hidden ${
                  session.isActive 
                    ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50' 
                    : 'border-gray-200 bg-white'
                }`}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-6">
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                      <div className="flex flex-col items-center pt-2">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
                          <span className="text-white font-bold text-lg">{session.order || 1}</span>
                        </div>
                        <GripVertical className="w-5 h-5 text-gray-400 mt-2 cursor-move hover:text-gray-600" />
                      </div>

                      <div className="flex-shrink-0 pt-1">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md bg-blue-100">
                          {getTypeIcon(session.MediaType || "Text")}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-3">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight break-words">
                            {session.title}
                          </h3>
                          <Badge 
                            variant={session.isActive ? "default" : "secondary"}
                            className={`self-start sm:self-auto px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold ${
                              session.isActive 
                                ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                                : 'bg-gray-300 text-gray-700'
                            }`}
                          >
                            {session.isActive ? (
                              <><Eye className="w-4 h-4 mr-1.5 inline" />Active</>
                            ) : (
                              <><EyeOff className="w-4 h-4 mr-1.5 inline" />Inactive</>
                            )}
                          </Badge>
                        </div>

                        {/* Day Info Display */}
                        {session.programDay && (
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge className="bg-green-600 text-white px-3 py-1 text-xs font-semibold">
                              Day {session.programDay}
                            </Badge>
                            <Badge className="bg-blue-600 text-white px-3 py-1 text-xs font-semibold">
                              Week {session.programWeek}
                            </Badge>
                            <Badge className="bg-purple-600 text-white px-3 py-1 text-xs font-semibold">
                              Day {session.dayInWeek} of Week
                            </Badge>
                            {session.routineDate && (
                              <Badge className="bg-orange-600 text-white px-3 py-1 text-xs font-semibold">
                                <Calendar className="w-3 h-3 mr-1 inline" />
                                {new Date(session.routineDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-2 sm:mt-3">
                          {session.Duration && session.Duration !== "0" && (
                            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-700">
                              <Clock className="w-5 h-5 text-gray-500" />
                              <span className="font-semibold">
                                {(() => {
                                  const duration = parseInt(session.Duration);
                                  const minutes = Math.floor(duration / 60);
                                  const seconds = duration % 60;
                                  // Format as M:SS or H:MM:SS if over 60 minutes
                                  if (minutes >= 60) {
                                    const hours = Math.floor(minutes / 60);
                                    const mins = minutes % 60;
                                    return `${hours}:${mins.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                                  }
                                  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
                                })()}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="px-3 py-1 bg-blue-100 text-blue-800 font-semibold border border-blue-200">
                              {session.MediaType || "Text"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="px-3 py-1 bg-amber-100 text-amber-800 font-semibold border border-amber-200">
                              {session.Associatedtheme}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 lg:mt-0 flex items-center gap-2 sm:gap-3 self-end">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => handleEditSession(session)}
                        className="h-10 w-10 sm:h-11 sm:w-11 p-0 border-2 hover:border-amber-500 hover:bg-amber-50"
                      >
                        <Edit className="w-5 h-5 text-amber-600" />
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => handleDeleteSession(session.id!)}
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

      {/* Edit Dialog */}
      {editingSession && (
        <Dialog open={!!editingSession} onOpenChange={() => setEditingSession(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Edit Morning Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              {/* Day Info Display in Edit */}
              {editingSession.programDay && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border-2 border-green-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-green-600" />
                    <Label className="text-base font-semibold text-gray-900">
                      Routine Day Information:
                    </Label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-green-600 text-white px-4 py-2 text-base font-semibold">
                      Day {editingSession.programDay}
                    </Badge>
                    <Badge className="bg-blue-600 text-white px-4 py-2 text-base font-semibold">
                      Week {editingSession.programWeek}
                    </Badge>
                    <Badge className="bg-purple-600 text-white px-4 py-2 text-base font-semibold">
                      Day {editingSession.dayInWeek} of Week
                    </Badge>
                    {editingSession.routineDate && (
                      <Badge className="bg-orange-600 text-white px-4 py-2 text-base font-semibold">
                        <Calendar className="w-4 h-4 mr-2 inline" />
                        {new Date(editingSession.routineDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-gray-700">Session Title</Label>
                  <Input
                    value={editingSession.title}
                    onChange={(e) => setEditingSession({...editingSession, title: e.target.value})}
                    className="h-11 text-base"
                  />
                </div>
                {(editingSession.MediaType === "Video" || editingSession.MediaType === "Audio") && (
                  <div className="space-y-2">
                    <Label className="text-base font-semibold text-gray-700">
                      Duration (auto-calculated)
                    </Label>
                    <Input
                      value={editingSession.Duration && editingSession.Duration !== "0" 
                        ? `${Math.floor(parseInt(editingSession.Duration) / 60)}:${(parseInt(editingSession.Duration) % 60).toString().padStart(2, '0')}` 
                        : "Upload file to calculate"}
                      disabled={true}
                      className="h-11 text-base bg-gray-100 cursor-not-allowed"
                    />
                    <p className="text-xs text-blue-600">Duration is automatically detected from your media file</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-gray-700">Content Type</Label>
                  <select
                    value={editingSession.MediaType || "Text"}
                    onChange={(e) => {
                      const newMediaType = e.target.value;
                      setEditingSession({
                        ...editingSession, 
                        MediaType: newMediaType, 
                        Media: "",
                        Duration: "0" // Reset duration when changing type
                      });
                      setEditSelectedFile(null);
                    }}
                    className="h-11 text-base border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    <option value="Text">Text Content</option>
                    <option value="Video">Video File</option>
                    <option value="Audio">Audio File</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-gray-700">Order</Label>
                  <Input
                    type="number"
                    value={editingSession.order || 1}
                    onChange={(e) => setEditingSession({...editingSession, order: parseInt(e.target.value) || 1})}
                    min="1"
                    className="h-11 text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-weeklyTheme" className="text-base font-semibold text-gray-700">Weekly Theme</Label>
                {activeWeeklyThemeId && activeWeeklyThemeTitle ? (
                  <div className="h-11 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 flex items-center justify-between">
                    <span className="text-base text-gray-900">{activeWeeklyThemeTitle}</span>
                    <Badge className="bg-green-100 text-green-800 border-green-300">Active</Badge>
                  </div>
                ) : (
                  <div className="h-11 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 flex items-center">
                    <span className="text-base text-gray-500">No active theme</span>
                  </div>
                )}
                <p className="text-xs text-gray-500">Automatically assigned based on current date</p>
              </div>

              {renderMediaInput(
                editingSession.MediaType || "Text",
                editingSession.Media || "",
                editingSession.mediaurl || "",
                (value) => setEditingSession({...editingSession, Media: value}),
                true
              )}

              <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={() => setEditingSession(null)} className="h-11 px-6 text-base font-semibold">
                  Cancel
                </Button>
                <Button onClick={handleUpdateSession} disabled={saving} className="btn-theme-primary h-11 px-6 text-base font-semibold">
                  {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                  {saving ? "Updating..." : "Update Session"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default MorningRoutine;