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
import { getCurrentWeekTheme, getActiveWeeklyTheme } from "@/services/weeklyThemeService";
import { successToast, errorToast } from "@/lib/toasts";

const AfternoonRoutine = () => {
  const [sessions, setSessions] = useState<DailyRoutineSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<DailyRoutineSession | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editSelectedFile, setEditSelectedFile] = useState<File | null>(null);
  const [currentWeekTheme, setCurrentWeekTheme] = useState<string | null>(null);
  
  const [activeWeeklyThemeId, setActiveWeeklyThemeId] = useState<string | null>(null);
  const [activeWeeklyThemeTitle, setActiveWeeklyThemeTitle] = useState<string>("");
  
  // Edit session date states
  const [editStartDate, setEditStartDate] = useState<Date>(new Date());
  const [editEndDate, setEditEndDate] = useState<Date>(new Date());
  
  const [newSession, setNewSession] = useState<Partial<DailyRoutineSession>>({
    title: "",
    Duration: "0",
    Type: "afternoon", // Set to afternoon for this component
    Media: "",
    MediaType: "Text", // Default to Text
    mediaurl: "",
    Associatedtheme: activeWeeklyThemeTitle || "",
    weeklyThemeId: "",
    content: "", // Add content field
    startdate: new Date().toISOString().split('T')[0],
    enddate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isActive: true,
    order: 1
  });

  // Separate state for date picker dates
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));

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
          const durationInSeconds = Math.round(video.duration);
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
          const durationInSeconds = Math.round(audio.duration);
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
    loadCurrentWeekTheme();
  }, []);

  const loadCurrentWeekTheme = async () => {
    try {
      const weekTheme = await getCurrentWeekTheme();
      setCurrentWeekTheme(weekTheme);
      console.log("✅ Current week theme loaded:", weekTheme);
    } catch (error) {
      console.error("Error loading current week theme:", error);
    }
  };

  const loadActiveWeeklyTheme = async () => {
    try {
      console.log("🔍 Loading active weekly theme...");
      const activeTheme = await getActiveWeeklyTheme();
      if (activeTheme && activeTheme.id) {
        setActiveWeeklyThemeId(activeTheme.id);
        setActiveWeeklyThemeTitle(activeTheme.title);
        setNewSession(prev => ({ ...prev, weeklyThemeId: activeTheme.id, Associatedtheme: activeTheme.title }));
        console.log("✅ Active weekly theme loaded:", activeTheme.title);
      } else {
        console.log("ℹ️ No active weekly theme for current date");
      }
    } catch (error) {
      console.error("❌ Error loading active weekly theme:", error);
    }
  };

  const loadSessions = async () => {
    try {
      setLoading(true);
      const fetchedSessions = await getDailyRoutineSessions("afternoon");
      setSessions(fetchedSessions);
    } catch (error) {
      console.error("Error loading sessions:", error);
      errorToast("Failed to load afternoon routine sessions");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSession = async () => {
    if (!newSession.title) {
      errorToast("Please fill in the session title");
      return;
    }
    
    // Check if there's an active program theme and use its dates
    const activeTheme = await getActiveWeeklyTheme();
    if (!activeTheme) {
      errorToast("Cannot save routine: No active program theme exists. Please create a program theme first.");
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
      errorToast(`Maximum 3 afternoon routines allowed for overlapping dates. Currently ${overlappingRoutines.length} routines exist in this period (${routineStartDate} to ${routineEndDate})`);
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
          mediaUrl = await uploadMediaFile(selectedFile, "afternoon");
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

      const sessionToAdd: Omit<DailyRoutineSession, 'id'> = {
        title: newSession.title!,
        Duration: newSession.Duration!,
        Type: "afternoon",
        Media: mediaFilename,
        MediaType: newSession.MediaType || "Text",
        mediaurl: mediaUrl,
        Associatedtheme: activeWeeklyThemeTitle || "",
        weeklyThemeId: activeTheme.id || "",
        startdate: routineStartDate,
        enddate: routineEndDate,
        isActive: newSession.isActive!,
        order: newSession.order || sessions.length + 1
      };

      console.log("Saving session to Firestore:", {
        ...sessionToAdd,
        mediaUrlLength: mediaUrl.length,
        hasMediaUrl: !!mediaUrl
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
      await loadSessions();
      
      // Reset form
      setNewSession({
        title: "",
        Duration: "0",
        Type: "afternoon",
        Media: "",
        MediaType: "Text",
        mediaurl: "",
        Associatedtheme: activeWeeklyThemeTitle || "",
        weeklyThemeId: activeWeeklyThemeId || "",
        startdate: new Date().toISOString().split('T')[0],
        enddate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        isActive: true,
        order: sessions.length + 2
      });
      
      setSelectedFile(null);
      setIsAddDialogOpen(false);
      successToast("Afternoon session added successfully!");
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
          
          mediaUrl = await uploadMediaFile(editSelectedFile, "afternoon");
          mediaFilename = editSelectedFile.name;
          
          if (!mediaUrl) {
            throw new Error("Upload succeeded but no URL was returned");
          }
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
        Associatedtheme: updatedSession.Associatedtheme,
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
        <span className="ml-2 text-lg">Loading afternoon routine sessions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-orange-400 via-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
            <Sun className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Afternoon Routine</h1>
            <p className="text-lg text-gray-600 mt-2">Manage afternoon session scheduling and content</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {activeWeeklyThemeTitle && (
                <Badge className="bg-indigo-100 text-indigo-800 border border-indigo-300 px-3 py-1">
                  <Calendar className="w-3 h-3 mr-1.5 inline" />
                  Active Program: {activeWeeklyThemeTitle}
                </Badge>
              )}
              {currentWeekTheme && (
                <Badge className="bg-purple-100 text-purple-800 border border-purple-300 px-3 py-1.5 text-sm font-semibold">
                  <Sparkles className="w-4 h-4 mr-1.5 inline" />
                  This Week's Theme: {currentWeekTheme}
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary h-12 px-6 text-base font-semibold shadow-lg w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" />
              Add New Session
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Afternoon Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-base font-semibold text-gray-700">Session Title</Label>
                  <Input
                    id="title"
                    value={newSession.title}
                    onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                    placeholder="e.g., Midday Reflection"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="mediaType" className="text-base font-semibold text-gray-700">Content Type</Label>
                  <select
                    id="mediaType"
                    value={newSession.MediaType}
                    onChange={(e) => setNewSession({...newSession, MediaType: e.target.value, Media: ""})}
                    className="h-11 text-base border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  Save Session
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
              <p className="text-xl font-semibold text-gray-700">No afternoon sessions yet</p>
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
                    ? 'border-orange-300 bg-gradient-to-br from-orange-50 to-red-50' 
                    : 'border-gray-200 bg-white'
                }`}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-6">
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                      <div className="flex flex-col items-center pt-2">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-md">
                          <span className="text-white font-bold text-lg">{session.order || 1}</span>
                        </div>
                        <GripVertical className="w-5 h-5 text-gray-400 mt-2 cursor-move hover:text-gray-600" />
                      </div>

                      <div className="flex-shrink-0 pt-1">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md bg-orange-100">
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
                                ? 'bg-orange-500 hover:bg-orange-600 text-white' 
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
                            <Badge variant="secondary" className="px-3 py-1 bg-orange-100 text-orange-800 font-semibold border border-orange-200">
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
                        className="h-10 w-10 sm:h-11 sm:w-11 p-0 border-2 hover:border-orange-500 hover:bg-orange-50"
                      >
                        <Edit className="w-5 h-5 text-orange-600" />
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
              <DialogTitle className="text-2xl font-bold">Edit Afternoon Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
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
                    onChange={(e) => setEditingSession({...editingSession, MediaType: e.target.value, Media: ""})}
                    className="h-11 text-base border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  Update Session
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AfternoonRoutine;