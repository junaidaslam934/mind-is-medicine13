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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save,
  Loader2
} from "lucide-react";
import {
  getExploreSubcategories,
  addExploreSubcategory,
  updateExploreSubcategory,
  deleteExploreSubcategory,
  ExploreSubcategory
} from "@/services/exploreSubcategoriesService";
import { getExploreCategories, ExploreCategory } from "@/services/exploreCategoriesService";
import { successToast, errorToast } from "@/lib/toasts";

const SubcategoriesManager = () => {
  const [subcategories, setSubcategories] = useState<ExploreSubcategory[]>([]);
  const [categories, setCategories] = useState<ExploreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<ExploreSubcategory | null>(null);
  const [saving, setSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [subcategoryToDelete, setSubcategoryToDelete] = useState<ExploreSubcategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [newSubcategory, setNewSubcategory] = useState({
    title: "",
    description: "",
    categoryId: "",
    sortOrder: 1
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subcategoriesData, categoriesData] = await Promise.all([
        getExploreSubcategories(),
        getExploreCategories()
      ]);
      // Sort subcategories by sortOrder
      const sortedSubcategories = subcategoriesData.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      setSubcategories(sortedSubcategories);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error loading data:", error);
      errorToast("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.title || categoryId;
  };

  const handleAddSubcategory = async () => {
    if (!newSubcategory.title || !newSubcategory.categoryId) {
      errorToast("Please fill in title and select a category");
      return;
    }

    if (newSubcategory.title.length > 30) {
      errorToast("Subcategory title must be 30 characters or less");
      return;
    }

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(newSubcategory.title)) {
      errorToast("Title can only contain English alphabets and spaces");
      return;
    }

    // Check description word count
    if (newSubcategory.description) {
      const descriptionWords = newSubcategory.description.trim().split(/\s+/).filter(word => word.length > 0);
      if (descriptionWords.length > 20) {
        errorToast("Description must be 20 words or less");
        return;
      }
    }

    // Validate sort order
    if (newSubcategory.sortOrder <= 0) {
      errorToast("Sort order must be greater than 0");
      return;
    }

    const existingSortOrder = subcategories.find(sub => sub.sortOrder === newSubcategory.sortOrder);
    if (existingSortOrder) {
      const maxSortOrder = Math.max(...subcategories.map(sub => sub.sortOrder || 0), 0);
      errorToast(`Sort order ${newSubcategory.sortOrder} is already taken. Next available: ${maxSortOrder + 1}`);
      return;
    }

    try {
      setSaving(true);
      await addExploreSubcategory(newSubcategory);
      await loadData();
      
      setNewSubcategory({
        title: "",
        description: "",
        categoryId: "",
        sortOrder: 1
      });
      
      setIsAddDialogOpen(false);
      successToast("Subcategory added successfully!");
    } catch (error) {
      console.error("Error adding subcategory:", error);
      errorToast("Failed to add subcategory");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubcategory = (subcategory: ExploreSubcategory) => {
    setEditingSubcategory({...subcategory});
  };

  const handleUpdateSubcategory = async () => {
    if (!editingSubcategory || !editingSubcategory.id) return;

    if (!editingSubcategory.title || !editingSubcategory.categoryId) {
      errorToast("Please fill in title and select a category");
      return;
    }

    if (editingSubcategory.title.length > 30) {
      errorToast("Subcategory title must be 30 characters or less");
      return;
    }

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(editingSubcategory.title)) {
      errorToast("Title can only contain English alphabets and spaces");
      return;
    }

    // Check description word count
    if (editingSubcategory.description) {
      const descriptionWords = editingSubcategory.description.trim().split(/\s+/).filter(word => word.length > 0);
      if (descriptionWords.length > 20) {
        errorToast("Description must be 20 words or less");
        return;
      }
    }

    // Validate sort order
    if (editingSubcategory.sortOrder <= 0) {
      errorToast("Sort order must be greater than 0");
      return;
    }

    const existingSortOrder = subcategories.find(sub => sub.sortOrder === editingSubcategory.sortOrder && sub.id !== editingSubcategory.id);
    if (existingSortOrder) {
      const maxSortOrder = Math.max(...subcategories.map(sub => sub.sortOrder || 0), 0);
      errorToast(`Sort order ${editingSubcategory.sortOrder} is already taken. Next available: ${maxSortOrder + 1}`);
      return;
    }

    try {
      setSaving(true);
      await updateExploreSubcategory(editingSubcategory.id, {
        title: editingSubcategory.title,
        description: editingSubcategory.description,
        categoryId: editingSubcategory.categoryId,
        sortOrder: editingSubcategory.sortOrder
      });
      
      await loadData();
      setEditingSubcategory(null);
      successToast("Subcategory updated successfully!");
    } catch (error) {
      console.error("Error updating subcategory:", error);
      errorToast("Failed to update subcategory");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (subcategory: ExploreSubcategory) => {
    setSubcategoryToDelete(subcategory);
    setShowDeleteDialog(true);
  };

  const handleDeleteSubcategory = async () => {
    if (!subcategoryToDelete || !subcategoryToDelete.id) return;

    try {
      setDeleting(true);
      await deleteExploreSubcategory(subcategoryToDelete.id);
      await loadData();
      setShowDeleteDialog(false);
      setSubcategoryToDelete(null);
      successToast("Subcategory deleted successfully!");
    } catch (error) {
      console.error("Error deleting subcategory:", error);
      errorToast("Failed to delete subcategory");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-lg">Loading subcategories...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Subcategories Manager</h1>
          <p className="text-gray-600 mt-1">Manage explore content subcategories</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 btn-theme-primary">
              <Plus className="w-4 h-4" />
              Add Subcategory
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Subcategory</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title * (max 30 characters)</Label>
                <Input
                  id="title"
                  value={newSubcategory.title}
                  onChange={(e) => setNewSubcategory({...newSubcategory, title: e.target.value})}
                  placeholder="e.g., Mindfulness"
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (max 20 words)</Label>
                <Textarea
                  id="description"
                  value={newSubcategory.description}
                  onChange={(e) => setNewSubcategory({...newSubcategory, description: e.target.value})}
                  placeholder="Brief description of the subcategory"
                  rows={3}
                />
                <p className="text-xs text-gray-500">
                  {newSubcategory.description.trim().split(/\s+/).filter(word => word.length > 0).length} / 20 words
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={newSubcategory.categoryId} onValueChange={(value) => setNewSubcategory({...newSubcategory, categoryId: value})}>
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
                <Label htmlFor="sortOrder">Sort Order (must be greater than 0)</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  min="1"
                  value={newSubcategory.sortOrder}
                  onChange={(e) => setNewSubcategory({...newSubcategory, sortOrder: parseInt(e.target.value) || 1})}
                  placeholder="1"
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddSubcategory} disabled={saving} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Subcategory
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={!!editingSubcategory} onOpenChange={(open) => !open && setEditingSubcategory(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Subcategory</DialogTitle>
          </DialogHeader>
          {editingSubcategory && (
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title * (max 30 characters)</Label>
                <Input
                  id="edit-title"
                  value={editingSubcategory.title}
                  onChange={(e) => setEditingSubcategory({...editingSubcategory, title: e.target.value})}
                  placeholder="e.g., Mindfulness"
                  maxLength={30}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description (max 20 words)</Label>
                <Textarea
                  id="edit-description"
                  value={editingSubcategory.description}
                  onChange={(e) => setEditingSubcategory({...editingSubcategory, description: e.target.value})}
                  placeholder="Brief description of the subcategory"
                  rows={3}
                />
                <p className="text-xs text-gray-500">
                  {editingSubcategory.description.trim().split(/\s+/).filter(word => word.length > 0).length} / 20 words
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-category">Category *</Label>
                <Select value={editingSubcategory.categoryId} onValueChange={(value) => setEditingSubcategory({...editingSubcategory, categoryId: value})}>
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
                <Label htmlFor="edit-sortOrder">Sort Order (must be greater than 0)</Label>
                <Input
                  id="edit-sortOrder"
                  type="number"
                  min="1"
                  value={editingSubcategory.sortOrder}
                  onChange={(e) => setEditingSubcategory({...editingSubcategory, sortOrder: parseInt(e.target.value) || 1})}
                />
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" onClick={() => setEditingSubcategory(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateSubcategory} disabled={saving} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Update Subcategory
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Subcategory</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-gray-600">
              Are you sure you want to delete the subcategory "{subcategoryToDelete?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={deleting}>
                Cancel
              </Button>
              <Button onClick={handleDeleteSubcategory} disabled={deleting} className="bg-red-600 hover:bg-red-700 text-white">
                {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>All Subcategories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subcategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500">
                      No subcategories yet. Add your first subcategory!
                    </TableCell>
                  </TableRow>
                ) : (
                  subcategories.map((subcategory) => (
                    <TableRow key={subcategory.id}>
                      <TableCell className="font-medium">{subcategory.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{subcategory.description}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {getCategoryName(subcategory.categoryId)}
                        </Badge>
                      </TableCell>
                      <TableCell>{subcategory.sortOrder}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditSubcategory(subcategory)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(subcategory)}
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
    </div>
  );
};

export default SubcategoriesManager;
