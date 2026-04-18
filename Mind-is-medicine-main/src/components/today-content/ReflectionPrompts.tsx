"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Edit, MessageSquare, Save, 
  Heart, Loader2, Trophy
} from "lucide-react";
import {
  getReflectionPrompts,
  updateReflectionPrompt,
  ReflectionPrompt
} from "@/services/reflectionService";
import { successToast, errorToast } from "@/lib/toasts";

const ReflectionPrompts = () => {
  const [prompts, setPrompts] = useState<ReflectionPrompt[]>([
    {
      id: "4rfQOO0BWWh5cyDpYD4LB",
      question: "What was your biggest win today?",
      category: "Wins",
      order: 1
    },
    {
      id: "ZC5bhoGvfPv81veDHJrIY",
      question: "What are you grateful for today?",
      category: "Gratitude",
      order: 2
    },
    {
      id: "iQT4cPH6tiy8EVAHwV",
      question: "What insight or lesson did you learn today?",
      category: "Insights",
      order: 3
    }
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [editingPrompt, setEditingPrompt] = useState<ReflectionPrompt | null>(null);

  // Load questions from Firebase on mount
  useEffect(() => {
    loadPrompts();
  }, []);

  const loadPrompts = async () => {
    try {
      setLoading(true);
      const data = await getReflectionPrompts();
      setPrompts(data);
    } catch (error) {
      console.error("Error loading prompts:", error);
      errorToast("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  // Prompt handlers
  const handleUpdatePrompt = async () => {
    if (!editingPrompt || !editingPrompt.id) return;

    if (!editingPrompt.question.trim()) {
      errorToast("Please enter a question");
      return;
    }

    try {
      setSaving(true);
      await updateReflectionPrompt(editingPrompt.id, editingPrompt.question, editingPrompt.category);

      setPrompts(prompts.map(p => p.id === editingPrompt.id ? editingPrompt : p));
      setEditingPrompt(null);
      successToast("Question updated successfully!");
    } catch (error) {
      console.error("Error updating prompt:", error);
      errorToast("Failed to update question");
    } finally {
      setSaving(false);
    }
  };

  const handleEditPrompt = (prompt: ReflectionPrompt) => {
    setEditingPrompt(prompt);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Wins': return <Trophy className="w-4 h-4 text-yellow-500" />;
      case 'Gratitude': return <Heart className="w-4 h-4 text-green-500" />;
      case 'Insights': return <MessageSquare className="w-4 h-4 text-blue-500" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Wins': return 'bg-yellow-50 border-yellow-200';
      case 'Gratitude': return 'bg-green-50 border-green-200';
      case 'Insights': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-lg">Loading reflection questions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Reflection Prompts</h2>
              <p className="text-gray-600 mt-1">Manage reflection questions for users</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reflection Prompts Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-500" />
            Reflection Questions (3 Fixed Categories)
          </h3>
        </div>

        {/* Prompts List */}
        <div className="space-y-4">
          {prompts.map((prompt) => (
              <Card key={prompt.id} className={`transition-all duration-200 border-2 ${getCategoryColor(prompt.category)}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-md">
                          <span className="text-white font-bold">{prompt.order}</span>
                        </div>
                        {getCategoryIcon(prompt.category)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs">{prompt.category}</Badge>
                        </div>
                        
                        <p className="text-gray-900 text-lg">{prompt.question}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditPrompt(prompt)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          }
        </div>
      </div>

      {/* Edit Prompt Dialog */}
      {editingPrompt && (
        <Dialog open={!!editingPrompt} onOpenChange={() => setEditingPrompt(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Edit Reflection Question</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-prompt-category">Category (Fixed)</Label>
                <select
                  id="edit-prompt-category"
                  value={editingPrompt.category}
                  disabled
                  className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
                >
                  <option value="Wins">Wins</option>
                  <option value="Gratitude">Gratitude</option>
                  <option value="Insights">Insights</option>
                </select>
                <p className="text-xs text-gray-500">Category cannot be changed for fixed questions</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-prompt-question">Question</Label>
                <Textarea
                  id="edit-prompt-question"
                  value={editingPrompt.question}
                  onChange={(e) => setEditingPrompt({...editingPrompt, question: e.target.value})}
                  rows={3}
                  placeholder="Enter your reflection question..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setEditingPrompt(null)}>Cancel</Button>
                <Button onClick={handleUpdatePrompt} disabled={saving} className="btn-theme-primary">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Update Question
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ReflectionPrompts;
