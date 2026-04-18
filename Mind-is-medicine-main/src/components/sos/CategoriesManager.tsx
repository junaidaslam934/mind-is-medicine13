"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Loader2, Plus, X, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  getSOSCategories, 
  addSOSCategory, 
  updateSOSCategory, 
  deleteSOSCategory,
  SOSCategory,
  SOSOption
} from "@/services/sosCategoriesService";
import { uploadSOSMedia } from "@/services/storageService";
import { successToast, errorToast } from "@/lib/toasts";
export default function CategoriesManager() {
  const [categories, setCategories] = useState<SOSCategory[]>([]);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SOSCategory | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [options, setOptions] = useState<SOSOption[]>([]);
  const [newOptionTitle, setNewOptionTitle] = useState("");
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getSOSCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error loading categories:", error);
      errorToast("Failed to load categories");
    }
  };

  function resetForm() {
    setEditing(null);
    setCategoryName("");
    setOptions([]);
    setNewOptionTitle("");
    setUploadingIndex(null);
    setUploadProgress(0);
  }

  const addOption = () => {
    if (newOptionTitle.trim()) {
      setOptions([...options, {
        title: newOptionTitle.trim(),
        audioUrl: ""
      }]);
      setNewOptionTitle("");
    }
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleAudioUpload = async (index: number, file: File) => {
    // Validate audio file
    const validAudioTypes = ["audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/m4a", "audio/aac"];
    
    if (!file.type.startsWith('audio/') && !validAudioTypes.includes(file.type)) {
      errorToast("Please select a valid audio file");
      return;
    }

    try {
      setUploadingIndex(index);
      
      // Upload to Firebase
      const downloadURL = await uploadSOSMedia(file, (progress) => {
        setUploadProgress(progress);
      });
      
      // Update option with audio URL
      const updatedOptions = [...options];
      updatedOptions[index] = {
        ...updatedOptions[index],
        audioUrl: downloadURL
      };
      setOptions(updatedOptions);
      setUploadingIndex(null);
      setUploadProgress(0);
      successToast("Audio uploaded successfully!");
    } catch (error) {
      console.error("Error uploading audio:", error);
      errorToast("Failed to upload audio");
      setUploadingIndex(null);
      setUploadProgress(0);
    }
  };

  async function onSave() {
    if (!categoryName.trim()) {
      errorToast("Please enter a category name");
      return;
    }

    // Check if at least one option exists
    if (options.length === 0) {
      errorToast("Please add at least one option with audio");
      return;
    }

    // Check if all options have audio
    const missingAudio = options.some(opt => !opt.audioUrl);
    if (missingAudio) {
      errorToast("Please upload audio for all options");
      return;
    }

    try {
      setSaving(true);
      
      if (editing && editing.id) {
        // Update existing category
        await updateSOSCategory(editing.id, {
          categoryName: categoryName,
          options: options
        });
        setCategories(prev => prev.map(c => 
          c.id === editing.id 
            ? { ...c, categoryName: categoryName, options } 
            : c
        ));
        successToast("Category updated successfully!");
      } else {
        // Add new category
        const newId = await addSOSCategory({
          categoryName: categoryName,
          options: options,
          createdAt: new Date()
        });
        setCategories(prev => [{
          id: newId,
          categoryName: categoryName,
          options: options
        }, ...prev]);
        successToast("Category added successfully!");
      }
      
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving category:", error);
      errorToast("Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDeleteId) return;
    
    try {
      setDeleting(true);
      await deleteSOSCategory(toDeleteId);
      setCategories(prev => prev.filter(c => c.id !== toDeleteId));
      setShowDeleteDialog(false);
      setToDeleteId(null);
      successToast("Category deleted successfully!");
    } catch (error) {
      console.error("Error deleting category:", error);
      errorToast("Failed to delete category");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">SOS Categories</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary" onClick={() => setEditing(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="categoryName">Category Name</Label>
                <Input 
                  id="categoryName"
                  value={categoryName} 
                  onChange={(e) => setCategoryName(e.target.value)} 
                  placeholder="e.g., Calm Body" 
                />
              </div>
              
              <div>
                <Label>Options with Audio</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    value={newOptionTitle} 
                    onChange={(e) => setNewOptionTitle(e.target.value)} 
                    placeholder="Add an option title"
                    onKeyDown={(e) => e.key === 'Enter' && addOption()}
                  />
                  <Button type="button" onClick={addOption} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                {options.length > 0 && (
                  <div className="mt-3 space-y-3">
                    {options.map((option, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="font-medium">{option.title}</p>
                          </div>
                          <Button 
                            type="button"
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeOption(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Input 
                            type="file"
                            accept="audio/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleAudioUpload(index, file);
                            }}
                            disabled={uploadingIndex === index}
                            className="text-sm"
                          />
                          {option.audioUrl && (
                            <Badge variant="default" className="whitespace-nowrap">
                              <Upload className="w-3 h-3 mr-1" />
                              Uploaded
                            </Badge>
                          )}
                        </div>
                        
                        {uploadingIndex === index && (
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
                        
                        {option.audioUrl && (
                          <audio controls className="w-full mt-2" src={option.audioUrl}>
                            Your browser does not support audio.
                          </audio>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button className="btn-theme-primary" onClick={onSave} disabled={saving || uploadingIndex !== null}>
                {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Options</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-gray-500">
                      No categories yet. Add your first category!
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.categoryName}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {c.options && c.options.length > 0 ? (
                            c.options.map((opt, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {opt.title}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-gray-400 text-sm">No options</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => {
                            resetForm();
                            setEditing(c); 
                            setCategoryName(c.categoryName); 
                            setOptions([...(c.options || [])]); // Create a new array copy
                            setOpen(true); 
                          }}
                        >
                          <Edit2 className="w-4 h-4" /> Edit
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          className="border-2 border-red-500"
                          onClick={() => { 
                            setToDeleteId(c.id!); 
                            setShowDeleteDialog(true); 
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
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
              Do you want to delete this category?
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
