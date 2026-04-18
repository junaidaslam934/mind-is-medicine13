"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Loader2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  getInterventions, 
  addIntervention, 
  updateIntervention, 
  deleteIntervention,
  Intervention
} from "@/services/interventionsService";
import { getSOSCategories, SOSCategory } from "@/services/sosCategoriesService";
import { uploadSOSMedia } from "@/services/storageService";
import { successToast, errorToast } from "@/lib/toasts";

export default function InterventionsManager() {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [categories, setCategories] = useState<SOSCategory[]>([]);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Intervention | null>(null);
  
  // Form fields
  const [title, setTitle] = useState("");
  const [categaryid, setCategaryid] = useState(""); // This will store category ID
  const [duration, setDuration] = useState("");
  const [publish, setPublish] = useState("true");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // Cleanup preview URL when component unmounts or dialog closes
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const loadData = async () => {
    try {
      const [interventionsData, categoriesData] = await Promise.all([
        getInterventions(),
        getSOSCategories()
      ]);
      setInterventions(interventionsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error loading data:", error);
      errorToast("Failed to load data");
    }
  };

  function resetForm() {
    setEditing(null);
    setTitle("");
    setCategaryid("");
    setDuration("");
    setPublish("true");
    setMediaFile(null);
    setMediaUrl("");
    setPreviewUrl(null);
    setUploadProgress(0);
  }

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate that it's an audio file
      const validAudioTypes = ["audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/m4a", "audio/aac"];
      
      if (!file.type.startsWith('audio/') && !validAudioTypes.includes(file.type)) {
        errorToast("Please select a valid audio file (MP3, WAV, OGG, M4A, AAC)");
        return;
      }

      setMediaFile(file);
      
      // Create preview URL for the selected file
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      
      // Calculate audio duration
      const audio = new Audio(objectUrl);
      audio.addEventListener('loadedmetadata', () => {
        const durationInSeconds = audio.duration;
        const formattedDuration = formatDuration(durationInSeconds);
        setDuration(formattedDuration);
        console.log('Audio duration:', formattedDuration);
      });
      
      audio.addEventListener('error', (error) => {
        console.error('Error loading audio metadata:', error);
        errorToast('Could not read audio duration');
      });
    }
  };

  const uploadMediaFile = async (file: File): Promise<string> => {
    try {
      // Upload to Firebase Storage in "sos" folder
      const downloadURL = await uploadSOSMedia(file, (progress) => {
        setUploadProgress(progress);
      });
      return downloadURL;
    } catch (error) {
      console.error("Error uploading file:", error);
      throw error;
    }
  };

  async function onSave() {
    if (!title.trim()) {
      errorToast("Please enter a title");
      return;
    }
    if (!categaryid) {
      errorToast("Please select a category");
      return;
    }
    
    // Validate that at least one audio file exists (either new file or existing URL)
    if (!mediaFile && !mediaUrl) {
      errorToast("Please upload an audio file");
      return;
    }

    try {
      setSaving(true);
      
      let finalMediaUrl = mediaUrl;
      
      // Upload file if a new file is selected
      if (mediaFile) {
        setUploading(true);
        finalMediaUrl = await uploadMediaFile(mediaFile);
        setUploading(false);
      }
      
      const interventionData = {
        title,
        categaryid, // This is the category ID from SosCatogaries
        duration,
        publish,
        mediaurl: finalMediaUrl
      };
      
      if (editing && editing.id) {
        // Update existing intervention
        await updateIntervention(editing.id, interventionData);
        setInterventions(prev => prev.map(i => 
          i.id === editing.id 
            ? { ...i, ...interventionData } 
            : i
        ));
        successToast("Intervention updated successfully!");
      } else {
        // Add new intervention
        const newId = await addIntervention(interventionData);
        setInterventions(prev => [{
          id: newId,
          ...interventionData
        }, ...prev]);
        successToast("Intervention added successfully!");
      }
      
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving intervention:", error);
      errorToast("Failed to save intervention");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDeleteId) return;
    
    try {
      setDeleting(true);
      await deleteIntervention(toDeleteId);
      setInterventions(prev => prev.filter(i => i.id !== toDeleteId));
      setShowDeleteDialog(false);
      setToDeleteId(null);
      successToast("Intervention deleted successfully!");
    } catch (error) {
      console.error("Error deleting intervention:", error);
      errorToast("Failed to delete intervention");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">SOS Interventions</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary" onClick={() => setEditing(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Intervention
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Intervention" : "Add Intervention"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input 
                  id="title"
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g., Deep Breathing Exercise" 
                />
              </div>
              
              <div>
                <Label htmlFor="category">SOS Category</Label>
                <Select value={categaryid} onValueChange={setCategaryid}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length === 0 ? (
                      <SelectItem value="none" disabled>No categories available</SelectItem>
                    ) : (
                      categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id!}>
                          {cat.categoryName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="duration">Duration (Auto-calculated)</Label>
                <Input 
                  id="duration"
                  value={duration} 
                  readOnly
                  placeholder="Upload audio to calculate duration" 
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">Duration is automatically calculated from the audio file</p>
              </div>

              {/* Audio Upload Section */}
              {(
                <div className="space-y-3">
                  <Label htmlFor="mediaFile">Upload Audio File</Label>
                  <Input 
                    id="mediaFile"
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                    disabled={uploading}
                  />
                  {mediaFile && (
                    <div className="flex items-center justify-between p-2 bg-gray-100 rounded" style={{ transition: 'none' }}>
                      <p className="text-sm text-gray-600">
                        Selected: {mediaFile.name} ({(mediaFile.size / 1024 / 1024).toFixed(2)} MB)
                      </p>
                      <button
                        onClick={() => {
                          setMediaFile(null);
                          setPreviewUrl(null);
                          setDuration("");
                        }}
                        className="text-red-600 p-1 cursor-pointer"
                        style={{ 
                          background: 'transparent', 
                          border: 'none',
                          transition: 'none',
                          outline: 'none'
                        }}
                        type="button"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  {mediaUrl && !mediaFile && (
                    <p className="text-sm text-gray-600">
                      Current file: {mediaUrl.split('/').pop()?.split('_').slice(1).join('_') || 'Uploaded file'}
                    </p>
                  )}
                  
                  {/* Upload Progress Bar */}
                  {uploading && uploadProgress > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  {/* Audio Preview Section */}
                  {(previewUrl || (mediaUrl && !mediaFile)) && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <Label className="mb-2 block">Audio Preview:</Label>
                      <audio 
                        controls 
                        className="w-full"
                        src={previewUrl || mediaUrl}
                      >
                        Your browser does not support the audio tag.
                      </audio>
                    </div>
                  )}
                </div>
              )}

              <div>
                <Label htmlFor="publish">Publish Status</Label>
                <Select value={publish} onValueChange={setPublish}>
                  <SelectTrigger id="publish">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Published</SelectItem>
                    <SelectItem value="false">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button className="btn-theme-primary" onClick={onSave} disabled={saving || uploading}>
                {uploading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading {uploadProgress}%</>
                ) : saving ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  "Save"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Interventions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {interventions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500">
                      No interventions yet. Add your first intervention!
                    </TableCell>
                  </TableRow>
                ) : (
                  interventions.map((intervention) => {
                    // Find category name from ID
                    const category = categories.find(cat => cat.id === intervention.categaryid);
                    const categoryName = category?.categoryName || intervention.categaryid;
                    
                    return (
                    <TableRow key={intervention.id}>
                      <TableCell className="font-medium">{intervention.title}</TableCell>
                      <TableCell>{categoryName}</TableCell>
                      <TableCell>{intervention.duration}</TableCell>
                      <TableCell>
                        <Badge variant={intervention.publish === "true" ? "default" : "secondary"}>
                          {intervention.publish === "true" ? "Published" : "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => { 
                            setEditing(intervention); 
                            setTitle(intervention.title);
                            setCategaryid(intervention.categaryid); // This is the category ID
                            setDuration(intervention.duration);
                            setPublish(intervention.publish);
                            const url = intervention.mediaurl || "";
                            setMediaUrl(url);
                            setPreviewUrl(null); // Reset preview for new file selection
                            setOpen(true); 
                          }}
                        >
                          <Edit2 className="w-4 h-4" /> Edit
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => { 
                            setToDeleteId(intervention.id!); 
                            setShowDeleteDialog(true); 
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-[340px] !rounded-[2rem] p-6 text-center shadow-lg border-0 bg-white" hideClose>
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle className="font-adelle text-[17px] font-medium text-gray-800">
              Are you sure?
            </DialogTitle>
            <p className="mb-7 text-lightGray text-base">
              Do you want to delete this intervention?
            </p>
            <div className="flex gap-3 w-full">
              <DialogClose asChild>
                <Button 
                  variant="outline" 
                  className="flex-1 py-2 rounded-[7px] border border-black bg-white text-black font-semibold shadow-none"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button 
                className="flex-1 py-2 rounded-[7px] bg-gradient-to-r from-theme-primary to-theme-secondary text-white font-semibold hover:opacity-90 transition-opacity border-none shadow-none"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</> : 'Yes, Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
