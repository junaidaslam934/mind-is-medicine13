"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, Save, Loader2, X } from "lucide-react";
import {
  getExploreCategories,
  addExploreCategory,
  updateExploreCategory,
  deleteExploreCategory,
  ExploreCategory
} from "@/services/exploreCategoriesService";
import { uploadSOSMedia } from "@/services/storageService";
import { successToast, errorToast } from "@/lib/toasts";

const ExploreCategoriesManager = () => {
  const [categories, setCategories] = useState<ExploreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ExploreCategory | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [newCategory, setNewCategory] = useState({
    title: "",
    description: "",
    illustration: "",
    isSubscriptionRequired: false,
    isPublished: true,
    sortOrder: 1
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getExploreCategories();
      // Sort categories by sortOrder
      const sortedCategories = data.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      setCategories(sortedCategories);
    } catch (error) {
      console.error("Error loading categories:", error);
      errorToast("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploading(true);
      const downloadURL = await uploadSOSMedia(file, (progress) => {
        setUploadProgress(progress);
      });
      setNewCategory({...newCategory, illustration: downloadURL});
      setImagePreview(downloadURL);
      setUploading(false);
      setUploadProgress(0);
      successToast("Image uploaded successfully!");
    } catch (error) {
      console.error("Error uploading image:", error);
      errorToast("Failed to upload image");
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Only allow JPEG and PNG
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type.toLowerCase())) {
        errorToast("Please select a JPEG or PNG image only");
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);
      handleImageUpload(file);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.title || !newCategory.description) {
      errorToast("Please fill in all fields");
      return;
    }

    if (newCategory.title.length > 30) {
      errorToast("Category title must be 30 characters or less");
      return;
    }

    const titleRegex = /^[A-Za-z\s]+$/;
    if (!titleRegex.test(newCategory.title)) {
      errorToast("Category title can only contain English alphabets and spaces");
      return;
    }

    // Check description word count
    const descriptionWords = newCategory.description.trim().split(/\s+/).filter(word => word.length > 0);
    if (descriptionWords.length > 20) {
      errorToast("Description must be 20 words or less");
      return;
    }

    if (!newCategory.illustration) {
      errorToast("Please upload a category image");
      return;
    }

    // Validate sort order
    if (newCategory.sortOrder <= 0) {
      errorToast("Sort order must be greater than 0");
      return;
    }

    // Check if sort order already exists
    const existingSortOrder = categories.find(cat => cat.sortOrder === newCategory.sortOrder);
    if (existingSortOrder) {
      const maxSortOrder = Math.max(...categories.map(cat => cat.sortOrder || 0), 0);
      errorToast(`Sort order ${newCategory.sortOrder} is already taken. Next available: ${maxSortOrder + 1}`);
      return;
    }

    try {
      setSaving(true);
      // Always set isSubscriptionRequired to true
      const categoryData = {
        ...newCategory,
        isSubscriptionRequired: true
      };
      const newId = await addExploreCategory(categoryData);
      await loadCategories();
      setNewCategory({ title: "", description: "", illustration: "", isSubscriptionRequired: false, isPublished: true, sortOrder: 1 });
      setImagePreview(null);
      setIsAddDialogOpen(false);
      successToast("Category added successfully!");
    } catch (error) {
      console.error("Error adding category:", error);
      errorToast("Failed to add category");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory || !editingCategory.id) return;

    if (!editingCategory.title || !editingCategory.description) {
      errorToast("Please fill in all fields");
      return;
    }

    if (editingCategory.title.length > 30) {
      errorToast("Category title must be 30 characters or less");
      return;
    }

    const titleRegex = /^[A-Za-z\s]+$/;
    if (!titleRegex.test(editingCategory.title)) {
      errorToast("Category title can only contain English alphabets and spaces");
      return;
    }

    // Check description word count
    const descriptionWords = editingCategory.description.trim().split(/\s+/).filter(word => word.length > 0);
    if (descriptionWords.length > 20) {
      errorToast("Description must be 20 words or less");
      return;
    }

    if (!editingCategory.illustration) {
      errorToast("Please upload a category image");
      return;
    }

    // Validate sort order
    if (editingCategory.sortOrder <= 0) {
      errorToast("Sort order must be greater than 0");
      return;
    }

    // Check if sort order already exists (excluding current category)
    const existingSortOrder = categories.find(cat => cat.sortOrder === editingCategory.sortOrder && cat.id !== editingCategory.id);
    if (existingSortOrder) {
      const maxSortOrder = Math.max(...categories.map(cat => cat.sortOrder || 0), 0);
      errorToast(`Sort order ${editingCategory.sortOrder} is already taken. Next available: ${maxSortOrder + 1}`);
      return;
    }

    try {
      setSaving(true);
      // Always set isSubscriptionRequired to true
      const updateData = {
        ...editingCategory,
        isSubscriptionRequired: true
      };
      await updateExploreCategory(editingCategory.id, updateData);
      await loadCategories();
      setEditingCategory(null);
      successToast("Category updated successfully!");
    } catch (error) {
      console.error("Error updating category:", error);
      errorToast("Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      setDeleting(true);
      await deleteExploreCategory(categoryToDelete);
      await loadCategories();
      setShowDeleteDialog(false);
      setCategoryToDelete(null);
      successToast("Category deleted successfully!");
    } catch (error) {
      console.error("Error deleting category:", error);
      errorToast("Failed to delete category");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-lg">Loading categories...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories Manager</h1>
          <p className="text-gray-600 mt-1">Manage explore content categories</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 btn-theme-primary">
              <Plus className="w-4 h-4" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Category Title (max 30 characters)</Label>
                <Input
                  id="title"
                  value={newCategory.title}
                  onChange={(e) => setNewCategory({...newCategory, title: e.target.value})}
                  placeholder="e.g., Mindfulness"
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (max 20 words)</Label>
                <Textarea
                  id="description"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                  placeholder="Brief description of the category"
                  rows={3}
                />
                <p className="text-xs text-gray-500">
                  {newCategory.description.trim().split(/\s+/).filter(word => word.length > 0).length} / 20 words
                </p>         
              </div>

              <div className="space-y-2">
                <Label htmlFor="sortOrder">Sort Order (must be greater than 0)</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  min="1"
                  value={newCategory.sortOrder}
                  onChange={(e) => setNewCategory({...newCategory, sortOrder: parseInt(e.target.value) || 1})}
                  placeholder="1"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={newCategory.isPublished}
                  onChange={(e) => setNewCategory({...newCategory, isPublished: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <Label htmlFor="isPublished" className="cursor-pointer">Published (visible in sessions)</Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Category Image (JPEG or PNG only)</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleImageChange}
                  disabled={uploading}
                />
                {uploading && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-blue-600 h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  </div>
                )}
                {imagePreview && (
                  <div className="mt-3 p-4 bg-black rounded-lg relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 text-white hover:bg-red-500 hover:text-white"
                      onClick={() => {
                        setNewCategory({...newCategory, illustration: ""});
                        setImagePreview(null);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <p className="text-white text-sm mb-2">Preview:</p>
                    <img src={imagePreview} alt="Category preview" className="w-32 h-32 object-contain mx-auto" />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddCategory} disabled={saving} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Category
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500">
                      No categories yet. Add your first category!
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        {category.illustration ? (
                          <div className="w-16 h-16 bg-black rounded-lg flex items-center justify-center p-2">
                            <img src={category.illustration} alt={category.title} className="w-full h-full object-contain" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No image</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{category.title}</TableCell>
                      <TableCell className="max-w-md">
                        <p className="text-sm text-gray-600">{category.description}</p>
                      </TableCell>
                      <TableCell>{category.sortOrder}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => setEditingCategory(category)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setCategoryToDelete(category.id!);
                              setShowDeleteDialog(true);
                            }}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-[340px] !rounded-[2rem] p-6 text-center shadow-lg border-0 bg-white" hideClose>
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle className="font-adelle text-[17px] font-medium text-gray-800">Are you sure?</DialogTitle>
            <p className="mb-7 text-lightGray text-base">Do you want to delete this category?</p>
            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1 py-2 rounded-[7px] border border-black bg-white text-black font-semibold shadow-none hover:bg-white hover:text-black hover:border-black" onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </Button>
              <Button className="flex-1 py-2 rounded-[7px] bg-gradient-to-r from-theme-primary to-theme-secondary text-white font-semibold hover:opacity-90 transition-opacity border-none shadow-none" onClick={confirmDelete} disabled={deleting}>
                {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</> : 'Yes, Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      {editingCategory && (
        <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Category</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Category Title</Label>
                <Input value={editingCategory.title} onChange={(e) => setEditingCategory({...editingCategory, title: e.target.value})} />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={editingCategory.description} onChange={(e) => setEditingCategory({...editingCategory, description: e.target.value})} rows={3} />
              </div>

              <div className="space-y-2">
                <Label>Sort Order (must be greater than 0)</Label>
                <Input type="number" min="1" value={editingCategory.sortOrder} onChange={(e) => setEditingCategory({...editingCategory, sortOrder: parseInt(e.target.value) || 1})} />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit-isPublished"
                  checked={editingCategory.isPublished !== false}
                  onChange={(e) => setEditingCategory({...editingCategory, isPublished: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <Label htmlFor="edit-isPublished" className="cursor-pointer">Published (visible in sessions)</Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-image">Category Image (JPEG or PNG only)</Label>
                <Input
                  id="edit-image"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      // Only allow JPEG and PNG
                      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
                      if (!allowedTypes.includes(file.type.toLowerCase())) {
                        errorToast("Please select a JPEG or PNG image only");
                        return;
                      }
                      try {
                        setUploading(true);
                        const downloadURL = await uploadSOSMedia(file, (progress) => setUploadProgress(progress));
                        setEditingCategory({...editingCategory, illustration: downloadURL});
                        setUploading(false);
                        setUploadProgress(0);
                        successToast("Image uploaded successfully!");
                      } catch (error) {
                        console.error("Error uploading image:", error);
                        errorToast("Failed to upload image");
                        setUploading(false);
                        setUploadProgress(0);
                      }
                    }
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
                      <div className="bg-blue-600 h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  </div>
                )}
                {editingCategory.illustration && (
                  <div className="mt-3 p-4 bg-black rounded-lg relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 text-white hover:bg-red-500 hover:text-white"
                      onClick={() => setEditingCategory({...editingCategory, illustration: ""})}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <p className="text-white text-sm mb-2">Current Image:</p>
                    <img src={editingCategory.illustration} alt="Category preview" className="w-32 h-32 object-contain mx-auto" />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setEditingCategory(null)}>Cancel</Button>
                <Button onClick={handleUpdateCategory} disabled={saving || uploading} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Update Category
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ExploreCategoriesManager;
