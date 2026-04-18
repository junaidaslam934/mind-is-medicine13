"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save,
  Loader2,
  Upload,
  X
} from "lucide-react";
import {
  getExploreSessions,
  addExploreSession,
  updateExploreSession,
  deleteExploreSession,
  ExploreSession,
  ExploreMedia,
  getExploreMedia,
  addExploreMedia,
  deleteExploreMedia
} from "@/services/exploreSessionsService";
import { getExploreCategories, ExploreCategory } from "@/services/exploreCategoriesService";
import { getExploreSubcategories, ExploreSubcategory } from "@/services/exploreSubcategoriesService";
import { uploadSOSMedia } from "@/services/storageService";
import { successToast, errorToast } from "@/lib/toasts";
import Pagination from "@/components/common/pagination";

interface MediaItem {
  id?: string;
  title: string;
  url: string;
  type: "audio" | "video" | "text";
  duration: number;
  sortOrder: number;
}

const SessionsManager = () => {
  const [sessions, setSessions] = useState<ExploreSession[]>([]);
  const [allMedia, setAllMedia] = useState<ExploreMedia[]>([]);
  const [categories, setCategories] = useState<ExploreCategory[]>([]);
  const [subcategories, setSubcategories] = useState<ExploreSubcategory[]>([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState<ExploreSubcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<ExploreSession | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoUploadProgress, setLogoUploadProgress] = useState(0);
  const [uploadingIllustration, setUploadingIllustration] = useState(false);
  const [illustrationUploadProgress, setIllustrationUploadProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  const [newSession, setNewSession] = useState({
    title: "",
    description: "",
    categoryId: "",
    subCategoryId: "",
    logo: "",
    illustration: "",
    isLocked: false,
    isPublished: true,
    sortOrder: 0,
    mediaItems: [] as MediaItem[]
  });

  // Get available sort orders for a specific category
  const getAvailableSortOrdersForCategory = (categoryId: string, excludeSessionId?: string): number[] => {
    if (!categoryId) return [1];
    
    // Filter sessions by the same category (excluding current session if editing)
    const categorySessions = sessions.filter(session => 
      session.categoryId === categoryId && session.id !== excludeSessionId
    );
    
    if (categorySessions.length === 0) {
      return [1]; // First session in this category
    }
    
    // Get all used sort orders in this category
    const usedOrders = categorySessions.map(session => session.sortOrder || 0).sort((a, b) => a - b);
    const maxOrder = Math.max(...usedOrders);
    
    // Find available orders (gaps in sequence + next available)
    const availableOrders: number[] = [];
    
    // Check for gaps in sequence
    for (let i = 1; i <= maxOrder; i++) {
      if (!usedOrders.includes(i)) {
        availableOrders.push(i);
      }
    }
    
    // Add next available order
    availableOrders.push(maxOrder + 1);
    
    return availableOrders;
  };

  // Check if sort order is valid for category
  const validateSortOrderForCategory = (categoryId: string, sortOrder: number, excludeSessionId?: string): { isValid: boolean; message: string } => {
    if (!categoryId) {
      return { isValid: false, message: "Please select a category first" };
    }
    
    const availableOrders = getAvailableSortOrdersForCategory(categoryId, excludeSessionId);
    
    if (availableOrders.includes(sortOrder)) {
      return { isValid: true, message: "" };
    }
    
    const categoryName = categories.find(c => c.id === categoryId)?.title || "this category";
    const availableOrdersText = availableOrders.slice(0, 5).join(", ") + (availableOrders.length > 5 ? "..." : "");
    
    return { 
      isValid: false, 
      message: `Sort order ${sortOrder} is already taken in "${categoryName}". Available orders: ${availableOrdersText}` 
    };
  };

  // Handle category change
  const handleCategoryChange = (categoryId: string) => {
    // Filter subcategories for the selected category
    const filtered = subcategories.filter(sub => sub.categoryId === categoryId);
    setFilteredSubcategories(filtered);
    
    setNewSession(prev => ({
      ...prev,
      categoryId: categoryId,
      subCategoryId: "" // Reset subcategory when category changes
    }));
  };

  // Handle edit category change
  const handleEditCategoryChange = (categoryId: string) => {
    if (!editingSession) return;
    
    // Filter subcategories for the selected category
    const filtered = subcategories.filter(sub => sub.categoryId === categoryId);
    setFilteredSubcategories(filtered);
    
    setEditingSession(prev => ({
      ...prev!,
      categoryId: categoryId,
      subCategoryId: "" // Reset subcategory when category changes
    }));
  };
  
  const [currentMedia, setCurrentMedia] = useState<MediaItem>({
    title: "",
    url: "",
    type: "audio" as "audio" | "video" | "text",
    duration: 0,
    sortOrder: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  // Auto-adjust current page if it exceeds available pages
  useEffect(() => {
    const totalPages = Math.ceil(sessions.length / itemsPerPage);
    if (sessions.length > 0 && totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [sessions.length, itemsPerPage, currentPage]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sessionsData, categoriesData, mediaData, subcategoriesData] = await Promise.all([
        getExploreSessions(),
        getExploreCategories(),
        getExploreMedia(),
        getExploreSubcategories()
      ]);
      setSessions(sessionsData);
      // Filter to show only published categories
      const publishedCategories = categoriesData.filter(cat => cat.isPublished !== false);
      setCategories(publishedCategories);
      setAllMedia(mediaData);
      setSubcategories(subcategoriesData);
    } catch (error) {
      console.error("Error loading data:", error);
      errorToast("Failed to load data");
    } finally {
      setLoading(false);
    }
  };



  const getCategoryName = (categoryId: string) => {
    if (!categoryId) return "None";
    const category = categories.find(c => c.id === categoryId);
    return category?.title || categoryId;
  };

  const getSubcategoryName = (subcategoryId: string) => {
    if (!subcategoryId) return "None";
    const subcategory = subcategories.find(s => s.id === subcategoryId);
    return subcategory?.title || subcategoryId;
  };

  const getSessionMedia = (mediaIds: string[]) => {
    return allMedia.filter(m => mediaIds.includes(m.id!));
  };

  const handleMediaUpload = async (file: File) => {
    const validAudioTypes = ["audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/m4a", "audio/aac"];
    const validVideoTypes = ["video/mp4", "video/webm", "video/ogg"];
    
    const isAudio = file.type.startsWith('audio/') || validAudioTypes.includes(file.type);
    const isVideo = file.type.startsWith('video/') || validVideoTypes.includes(file.type);
    
    if (!isAudio && !isVideo) {
      errorToast("Please select a valid audio or video file");
      return;
    }

    try {
      setUploading(true);
      
      const objectUrl = URL.createObjectURL(file);
      const media = isAudio ? new Audio(objectUrl) : document.createElement('video');
      if (isVideo) {
        (media as HTMLVideoElement).src = objectUrl;
      }
      
      await new Promise((resolve, reject) => {
        media.addEventListener('loadedmetadata', async () => {
          const durationInSeconds = Math.floor(isAudio ? (media as HTMLAudioElement).duration : (media as HTMLVideoElement).duration);
          
          const downloadURL = await uploadSOSMedia(file, (progress) => {
            setUploadProgress(progress);
          });
          
          setCurrentMedia({
            ...currentMedia,
            url: downloadURL,
            type: isAudio ? "audio" : "video",
            duration: durationInSeconds
          });
          
          URL.revokeObjectURL(objectUrl);
          setUploading(false);
          setUploadProgress(0);
          successToast(`${isAudio ? 'Audio' : 'Video'} uploaded successfully!`);
          resolve(downloadURL);
        });
        
        media.addEventListener('error', (error) => {
          reject(error);
        });
      });
    } catch (error) {
      console.error("Error uploading media:", error);
      errorToast("Failed to upload media");
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleAddMediaItem = () => {
    if (!currentMedia.title) {
      errorToast("Please enter a media title");
      return;
    }

    if (currentMedia.type === "text") {
      if (!currentMedia.url) {
        errorToast("Please enter text content");
        return;
      }
      if (currentMedia.type !== "text" && currentMedia.duration <= 0) {
        errorToast("Please enter duration in minutes");
        return;
      }
    } else {
      if (!currentMedia.url) {
        errorToast("Please upload a media file");
        return;
      }
    }

    setNewSession({
      ...newSession,
      mediaItems: [...newSession.mediaItems, { ...currentMedia, sortOrder: newSession.mediaItems.length }]
    });

    setCurrentMedia({
      title: "",
      url: "",
      type: "audio",
      duration: 0,
      sortOrder: 0
    });

    successToast("Media added to session!");
  };

  const handleRemoveMediaItem = (index: number) => {
    const updatedItems = newSession.mediaItems.filter((_, i) => i !== index);
    setNewSession({
      ...newSession,
      mediaItems: updatedItems
    });
    successToast("Media removed!");
  };

  const handleAddSession = async () => {
    if (!newSession.title || !newSession.categoryId) {
      errorToast("Please fill in all required fields (Title, Category)");
      return;
    }

    if (newSession.title.length > 30) {
      errorToast("Session title must be 30 characters or less");
      return;
    }

    if (newSession.mediaItems.length === 0) {
      errorToast("Please add at least one media item to the session");
      return;
    }

    // Validate sort order for category
    const sortOrderValidation = validateSortOrderForCategory(newSession.categoryId, newSession.sortOrder);
    if (!sortOrderValidation.isValid) {
      errorToast(sortOrderValidation.message);
      return;
    }

    try {
      setSaving(true);
      
      // First, create media documents
      const mediaIds: string[] = [];
      for (const mediaItem of newSession.mediaItems) {
        const mediaId = await addExploreMedia({
          title: mediaItem.title,
          url: mediaItem.url,
          type: mediaItem.type,
          duration: mediaItem.duration,
          sortOrder: mediaItem.sortOrder,
          sessionId: "" // Will be updated after session creation
        });
        mediaIds.push(mediaId);
      }
      
      // Then create the session
      const sessionData: Omit<ExploreSession, 'id'> = {
        title: newSession.title,
        description: newSession.description,
        categoryId: newSession.categoryId,
        subCategoryId: newSession.subCategoryId,
        mediaIds: mediaIds,
        logo: newSession.logo,
        illustration: newSession.illustration,
        isLocked: newSession.isLocked,
        isPublished: newSession.isPublished,
        sortOrder: newSession.sortOrder
      };
      
      const newId = await addExploreSession(sessionData);

      // Reload data to get updated lists
      await loadData();
      
      // Reset form
      setNewSession({
        title: "",
        description: "",
        categoryId: "",
        subCategoryId: "",
        logo: "",
        illustration: "",
        isLocked: false,
        isPublished: true,
        sortOrder: 0,
        mediaItems: []
      });
      setCurrentMedia({
        title: "",
        url: "",
        type: "audio",
        duration: 0,
        sortOrder: 0
      });
      setFilteredSubcategories([]);
      
      setIsAddDialogOpen(false);
      successToast("Session added successfully!");
    } catch (error) {
      console.error("Error adding session:", error);
      errorToast("Failed to add session");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSession = (session: ExploreSession) => {
    const sessionMedia = getSessionMedia(session.mediaIds);
    const mediaItems: MediaItem[] = sessionMedia.map(m => ({
      id: m.id,
      title: m.title,
      url: m.url,
      type: m.type,
      duration: m.duration,
      sortOrder: m.sortOrder
    }));

    // Store mediaItems separately for display purposes
    const sessionWithMedia = {
      ...session,
      mediaItems: mediaItems
    };

    setEditingSession(sessionWithMedia as any);
    const filtered = subcategories.filter(sub => sub.categoryId === session.categoryId);
    setFilteredSubcategories(filtered);
  };



  const handleUpdateSession = async () => {
    if (!editingSession || !editingSession.id) return;

    if (!editingSession.title || !editingSession.categoryId) {
      errorToast("Please fill in all required fields (Title, Category)");
      return;
    }

    if (editingSession.title.length > 30) {
      errorToast("Session title must be 30 characters or less");
      return;
    }

    // Validate sort order for category
    const sortOrderValidation = validateSortOrderForCategory(editingSession.categoryId, editingSession.sortOrder, editingSession.id);
    if (!sortOrderValidation.isValid) {
      errorToast(sortOrderValidation.message);
      return;
    }

    try {
      setSaving(true);
      
      const updateData: Partial<ExploreSession> = {
        title: editingSession.title,
        description: editingSession.description,
        categoryId: editingSession.categoryId,
        subCategoryId: editingSession.subCategoryId,
        logo: editingSession.logo,
        illustration: editingSession.illustration,
        isLocked: editingSession.isLocked,
        isPublished: editingSession.isPublished,
        sortOrder: editingSession.sortOrder,
        mediaIds: editingSession.mediaIds
      };
      
      await updateExploreSession(editingSession.id, updateData);

      await loadData();
      
      setEditingSession(null);
      successToast("Session updated successfully!");
    } catch (error) {
      console.error("Error updating session:", error);
      errorToast("Failed to update session");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm("Are you sure you want to delete this session? This will also delete all associated media.")) return;

    try {
      const session = sessions.find(s => s.id === id);
      if (session && session.mediaIds) {
        // Delete all associated media
        for (const mediaId of session.mediaIds) {
          await deleteExploreMedia(mediaId);
        }
      }
      
      await deleteExploreSession(id);
      await loadData();
      successToast("Session deleted successfully!");
    } catch (error) {
      console.error("Error deleting session:", error);
      errorToast("Failed to delete session");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-lg">Loading sessions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sessions Manager</h1>
          <p className="text-gray-600 mt-1">Manage explore content sessions</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 btn-theme-primary">
              <Plus className="w-4 h-4" />
              Add Session
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title * (max 30 characters)</Label>
                <Input
                  id="title"
                  value={newSession.title}
                  onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                  placeholder="e.g., Calm Breathing Meditation"
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={newSession.description}
                  onChange={(e) => setNewSession({...newSession, description: e.target.value})}
                  placeholder="Brief description of the session"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Session Logo (PNG/JPEG)</Label>
                <Input
                  id="logo"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
                        errorToast("Please select a PNG or JPEG image");
                        e.target.value = '';
                        return;
                      }
                      try {
                        setUploadingLogo(true);
                        const downloadURL = await uploadSOSMedia(file, (progress) => {
                          setLogoUploadProgress(progress);
                        });
                        setNewSession({...newSession, logo: downloadURL});
                        setUploadingLogo(false);
                        setLogoUploadProgress(0);
                        successToast("Logo uploaded successfully!");
                      } catch (error) {
                        console.error("Error uploading logo:", error);
                        errorToast("Failed to upload logo");
                        setUploadingLogo(false);
                        setLogoUploadProgress(0);
                      }
                    }
                  }}
                  disabled={uploadingLogo}
                />
                {uploadingLogo && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Uploading logo...</span>
                      <span>{logoUploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${logoUploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {newSession.logo && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={newSession.logo} alt="Logo preview" className="w-16 h-16 object-cover rounded border" />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setNewSession({...newSession, logo: ""});
                        const fileInput = document.getElementById('logo') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                      }}
                      className="text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="illustration">Background Illustration (PNG/JPEG)</Label>
                <Input
                  id="illustration"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
                        errorToast("Please select a PNG or JPEG image");
                        e.target.value = '';
                        return;
                      }
                      try {
                        setUploadingIllustration(true);
                        const downloadURL = await uploadSOSMedia(file, (progress) => {
                          setIllustrationUploadProgress(progress);
                        });
                        setNewSession({...newSession, illustration: downloadURL});
                        setUploadingIllustration(false);
                        setIllustrationUploadProgress(0);
                        successToast("Illustration uploaded successfully!");
                      } catch (error) {
                        console.error("Error uploading illustration:", error);
                        errorToast("Failed to upload illustration");
                        setUploadingIllustration(false);
                        setIllustrationUploadProgress(0);
                      }
                    }
                  }}
                  disabled={uploadingIllustration}
                />
                {uploadingIllustration && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Uploading illustration...</span>
                      <span>{illustrationUploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${illustrationUploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {newSession.illustration && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={newSession.illustration} alt="Illustration preview" className="w-32 h-20 object-cover rounded border" />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setNewSession({...newSession, illustration: ""});
                        const fileInput = document.getElementById('illustration') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                      }}
                      className="text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={newSession.categoryId} onValueChange={handleCategoryChange}>
                    <SelectTrigger id="category" className="bg-white">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id!}>
                          {cat.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subcategory">Subcategory (Optional)</Label>
                  <Select 
                    value={newSession.subCategoryId} 
                    onValueChange={(value) => setNewSession({...newSession, subCategoryId: value})}
                    disabled={!newSession.categoryId}
                  >
                    <SelectTrigger id="subcategory" className="bg-white">
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {filteredSubcategories.length === 0 ? (
                        <SelectItem value="none" disabled>No subcategories</SelectItem>
                      ) : (
                        filteredSubcategories.map((sub, idx) => (
                          <SelectItem key={`${sub.categoryId}-${idx}`} value={sub.id!}>
                            {sub.title}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sortOrder">Sort Order *</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={newSession.sortOrder}
                  onChange={(e) => setNewSession({...newSession, sortOrder: parseInt(e.target.value) || 0})}
                  placeholder="Enter sort order"
                  min="1"
                  className={`${
                    newSession.categoryId && !validateSortOrderForCategory(newSession.categoryId, newSession.sortOrder).isValid
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : ''
                  }`}
                />
                {newSession.categoryId && (
                  <div className="text-xs">
                    {validateSortOrderForCategory(newSession.categoryId, newSession.sortOrder).isValid ? (
                      <span className="text-green-600">✓ Valid sort order for this category</span>
                    ) : (
                      <span className="text-red-600">
                        {validateSortOrderForCategory(newSession.categoryId, newSession.sortOrder).message}
                      </span>
                    )}
                  </div>
                )}
                {!newSession.categoryId && (
                  <p className="text-xs text-gray-500">Select a category first to see available sort orders</p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={newSession.isPublished}
                  onChange={(e) => setNewSession({...newSession, isPublished: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <Label htmlFor="isPublished" className="cursor-pointer">Published (visible to users)</Label>
              </div>

              <div className="border-t pt-4 space-y-4">
                <Label className="text-lg font-semibold">Add Media Items</Label>
                
                <div className="space-y-2">
                  <Label htmlFor="mediaTitle">Media Title *</Label>
                  <Input
                    id="mediaTitle"
                    value={currentMedia.title}
                    onChange={(e) => setCurrentMedia({...currentMedia, title: e.target.value})}
                    placeholder="e.g., Introduction"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mediaType">Media Type *</Label>
                  <Select 
                    value={currentMedia.type} 
                    onValueChange={(value: any) => {
                      setCurrentMedia({
                        ...currentMedia, 
                        type: value, 
                        url: "", 
                        duration: value === "text" ? 0 : 0 // Set duration to 0 for all types initially
                      });
                      const fileInput = document.getElementById('mediaFile') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }}
                  >
                    <SelectTrigger id="mediaType" className="bg-white">
                      <SelectValue placeholder="Select media type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="audio">Audio</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="text">Text</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {currentMedia.type === "text" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="textContent">Text Content *</Label>
                      <Input
                        id="textContent"
                        value={currentMedia.url}
                        onChange={(e) => setCurrentMedia({...currentMedia, url: e.target.value})}
                        placeholder="Enter text content"
                      />
                    </div>
                    {currentMedia.type !== "text" && (
                      <div className="space-y-2">
                        <Label htmlFor="mediaDuration">Duration (minutes) *</Label>
                        <Input
                          id="mediaDuration"
                          type="number"
                          min="1"
                          value={currentMedia.duration > 0 ? Math.floor(currentMedia.duration / 60) : ""}
                          onChange={(e) => {
                            const minutes = parseInt(e.target.value) || 0;
                            setCurrentMedia({...currentMedia, duration: minutes * 60});
                          }}
                          placeholder="Enter duration in minutes"
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="mediaFile">Upload Media File ({currentMedia.type === "audio" ? "Audio" : "Video"}) *</Label>
                    <Input
                      id="mediaFile"
                      key={currentMedia.type}
                      type="file"
                      accept={currentMedia.type === "audio" ? "audio/*" : "video/*"}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleMediaUpload(file);
                      }}
                      disabled={uploading}
                    />
                    {uploading && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    {currentMedia.url && (
                      <div className="mt-2">
                        <Badge variant="default">
                          <Upload className="w-3 h-3 mr-1" />
                          {currentMedia.type} Uploaded ({currentMedia.duration}s)
                        </Badge>
                      </div>
                    )}
                  </div>
                )}

                <Button type="button" onClick={handleAddMediaItem} disabled={uploading} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Media to Session
                </Button>
              </div>

              {newSession.mediaItems.length > 0 && (
                <div className="border-t pt-4 space-y-2">
                  <Label className="text-lg font-semibold">Added Media ({newSession.mediaItems.length})</Label>
                  <div className="space-y-2">
                    {newSession.mediaItems.map((media, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="default">{media.type}</Badge>
                          <div>
                            <div className="font-medium">{media.title}</div>
                            <div className="text-xs text-gray-500">
                              {media.type === "text" 
                                ? media.url.substring(0, 50) + "..." 
                                : `Media File - ${media.duration}s`
                              }
                            </div>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveMediaItem(index)}
                          className="text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddSession} disabled={saving || uploading} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Session
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={!!editingSession} onOpenChange={(open) => !open && setEditingSession(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Session</DialogTitle>
          </DialogHeader>
          {editingSession && (
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title * (max 30 characters)</Label>
                <Input
                  id="edit-title"
                  value={editingSession.title}
                  onChange={(e) => setEditingSession({...editingSession, title: e.target.value})}
                  placeholder="e.g., Calm Breathing Meditation"
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={editingSession.description}
                  onChange={(e) => setEditingSession({...editingSession, description: e.target.value})}
                  placeholder="Brief description of the session"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-logo">Session Logo (PNG/JPEG)</Label>
                <Input
                  id="edit-logo"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
                        errorToast("Please select a PNG or JPEG image");
                        e.target.value = '';
                        return;
                      }
                      try {
                        setUploadingLogo(true);
                        const downloadURL = await uploadSOSMedia(file, (progress) => {
                          setLogoUploadProgress(progress);
                        });
                        setEditingSession({...editingSession, logo: downloadURL});
                        setUploadingLogo(false);
                        setLogoUploadProgress(0);
                        successToast("Logo uploaded successfully!");
                      } catch (error) {
                        console.error("Error uploading logo:", error);
                        errorToast("Failed to upload logo");
                        setUploadingLogo(false);
                        setLogoUploadProgress(0);
                      }
                    }
                  }}
                  disabled={uploadingLogo}
                />
                {uploadingLogo && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Uploading logo...</span>
                      <span>{logoUploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${logoUploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {editingSession.logo && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={editingSession.logo} alt="Logo preview" className="w-16 h-16 object-cover rounded border" />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingSession({...editingSession, logo: ""});
                        const fileInput = document.getElementById('edit-logo') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                      }}
                      className="text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-illustration">Background Illustration (PNG/JPEG)</Label>
                <Input
                  id="edit-illustration"
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
                        errorToast("Please select a PNG or JPEG image");
                        e.target.value = '';
                        return;
                      }
                      try {
                        setUploadingIllustration(true);
                        const downloadURL = await uploadSOSMedia(file, (progress) => {
                          setIllustrationUploadProgress(progress);
                        });
                        setEditingSession({...editingSession, illustration: downloadURL});
                        setUploadingIllustration(false);
                        setIllustrationUploadProgress(0);
                        successToast("Illustration uploaded successfully!");
                      } catch (error) {
                        console.error("Error uploading illustration:", error);
                        errorToast("Failed to upload illustration");
                        setUploadingIllustration(false);
                        setIllustrationUploadProgress(0);
                      }
                    }
                  }}
                  disabled={uploadingIllustration}
                />
                {uploadingIllustration && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Uploading illustration...</span>
                      <span>{illustrationUploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${illustrationUploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                {editingSession.illustration && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={editingSession.illustration} alt="Illustration preview" className="w-32 h-20 object-cover rounded border" />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingSession({...editingSession, illustration: ""});
                        const fileInput = document.getElementById('edit-illustration') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                      }}
                      className="text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-category">Category *</Label>
                  <Select value={editingSession.categoryId} onValueChange={handleEditCategoryChange}>
                    <SelectTrigger id="edit-category" className="bg-white">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id!}>
                          {cat.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-subcategory">Subcategory (Optional)</Label>
                  <Select 
                    value={editingSession.subCategoryId} 
                    onValueChange={(value) => setEditingSession({...editingSession, subCategoryId: value})}
                    disabled={!editingSession.categoryId}
                  >
                    <SelectTrigger id="edit-subcategory" className="bg-white">
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {filteredSubcategories.length === 0 ? (
                        <SelectItem value="none" disabled>No subcategories</SelectItem>
                      ) : (
                        filteredSubcategories.map((sub, idx) => (
                          <SelectItem key={`edit-${sub.categoryId}-${idx}`} value={sub.id!}>
                            {sub.title}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-sortOrder">Sort Order *</Label>
                <Input
                  id="edit-sortOrder"
                  type="number"
                  value={editingSession.sortOrder}
                  onChange={(e) => setEditingSession({...editingSession, sortOrder: parseInt(e.target.value) || 0})}
                  placeholder="Enter sort order"
                  min="1"
                  className={`${
                    editingSession.categoryId && !validateSortOrderForCategory(editingSession.categoryId, editingSession.sortOrder, editingSession.id).isValid
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : ''
                  }`}
                />
                {editingSession.categoryId && (
                  <div className="text-xs">
                    {validateSortOrderForCategory(editingSession.categoryId, editingSession.sortOrder, editingSession.id).isValid ? (
                      <span className="text-green-600">✓ Valid sort order for this category</span>
                    ) : (
                      <span className="text-red-600">
                        {validateSortOrderForCategory(editingSession.categoryId, editingSession.sortOrder, editingSession.id).message}
                      </span>
                    )}
                  </div>
                )}
                {!editingSession.categoryId && (
                  <p className="text-xs text-gray-500">Select a category first to see available sort orders</p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit-isPublished"
                  checked={editingSession.isPublished !== false}
                  onChange={(e) => setEditingSession({...editingSession, isPublished: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <Label htmlFor="edit-isPublished" className="cursor-pointer">Published (visible to users)</Label>
              </div>

              {(editingSession as any).mediaItems && (editingSession as any).mediaItems.length > 0 && (
                <div className="border-t pt-4 space-y-2">
                  <Label className="text-lg font-semibold">Session Media ({(editingSession as any).mediaItems.length})</Label>
                  <div className="space-y-2">
                    {(editingSession as any).mediaItems.map((media: MediaItem, index: number) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="default">{media.type}</Badge>
                          <div className="flex-1">
                            <div className="font-medium">{media.title}</div>
                            <div className="text-xs text-gray-500">
                              {media.type === "text" ? "Text Content" : `Duration: ${media.duration}s`}
                            </div>
                          </div>
                        </div>
                        {media.type === "audio" && media.url && (
                          <audio controls className="w-full mt-2" src={media.url}>
                            Your browser does not support audio playback.
                          </audio>
                        )}
                        {media.type === "video" && media.url && (
                          <video controls className="w-full max-h-64 rounded mt-2" src={media.url}>
                            Your browser does not support video playback.
                          </video>
                        )}
                        {media.type === "text" && (
                          <div className="mt-2 p-2 bg-white rounded text-sm">
                            {media.url}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setEditingSession(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateSession} disabled={saving} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Update Session
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>All Sessions ({sessions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Logo</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Subcategory</TableHead>
                  <TableHead>Media Count</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-gray-500">
                      No sessions yet. Add your first session!
                    </TableCell>
                  </TableRow>
                ) : (
                  (() => {
                    // Calculate pagination
                    const totalPages = Math.ceil(sessions.length / itemsPerPage);
                    const indexOfLastItem = currentPage * itemsPerPage;
                    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                    const paginatedSessions = sessions.slice(indexOfFirstItem, indexOfLastItem);
                    
                    return paginatedSessions.map((session) => {
                    const sessionMedia = getSessionMedia(session.mediaIds);
                    return (
                      <TableRow key={session.id}>
                        <TableCell>
                          {session.logo ? (
                            <img src={session.logo} alt={session.title} className="w-10 h-10 object-cover rounded border" />
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded border flex items-center justify-center text-gray-400 text-xs">
                              No logo
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{session.title}</TableCell>
                        <TableCell className="max-w-xs truncate">{session.description}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {getCategoryName(session.categoryId)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getSubcategoryName(session.subCategoryId)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="default">{sessionMedia.length} media</Badge>
                        </TableCell>
                        <TableCell>{session.sortOrder}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditSession(session)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteSession(session.id!)}
                              className="text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })})()
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {sessions.length > itemsPerPage && (
        <div className="flex justify-end mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(sessions.length / itemsPerPage)}
            totalItems={sessions.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            itemName="sessions"
            showInfo={false}
          />
        </div>
      )}
    </div>
  );
};

export default SessionsManager;
