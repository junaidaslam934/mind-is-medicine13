"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Flame, Plus, Save, Edit, Trash2, Trophy, Target, Loader2, RefreshCw } from "lucide-react";
import { getStreakConfig, updateStreakConfig } from "@/services/streakConfigService";
import { successToast, errorToast } from "@/lib/toasts";

interface EditMessageFormProps {
  initialDay: string;
  initialMessage: string;
  onSave: (day: string, message: string) => void;
  onCancel: () => void;
}

const EditMessageForm: React.FC<EditMessageFormProps> = ({ initialDay, initialMessage, onSave, onCancel }) => {
  const [day, setDay] = useState(initialDay);
  const [message, setMessage] = useState(initialMessage);

  return (
    <div className="space-y-4 pt-4">
      <div>
        <Label htmlFor="edit-message-days">Days Count *</Label>
        <Input
          id="edit-message-days"
          type="number"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          min="1"
        />
      </div>
      
      <div>
        <Label htmlFor="edit-message-text">Message *</Label>
        <Textarea
          id="edit-message-text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(day, message)} className="btn-theme-primary">
          <Save className="w-4 h-4 mr-2" />
          Update Message
        </Button>
      </div>
    </div>
  );
};

const StreakConfiguration = () => {
  const [streakCount, setStreakCount] = useState(1);
  const [streakMessages, setStreakMessages] = useState<{ [day: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [isAddMessageDialogOpen, setIsAddMessageDialogOpen] = useState(false);
  const [editingDay, setEditingDay] = useState<string | null>(null);
  
  const [newMessageDay, setNewMessageDay] = useState("");
  const [newMessageText, setNewMessageText] = useState("");

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      console.log("🔄 Fetching streak config from Firebase...");
      const config = await getStreakConfig();
      console.log("✅ Streak config loaded:", config);
      setStreakCount(config.streakCount);
      setStreakMessages(config.streakMessages);
    } catch (error) {
      console.error("❌ Error loading config:", error);
      errorToast("Failed to load streak configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    try {
      setSaving(true);
      console.log("💾 Saving streak config to Firebase:", { streakCount, streakMessages });
      await updateStreakConfig({
        streakCount,
        streakMessages
      });
      console.log("✅ Streak config saved successfully!");
      successToast("Streak configuration saved successfully!");
    } catch (error) {
      console.error("❌ Error saving config:", error);
      errorToast("Failed to save streak configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleAddMessage = () => {
    if (newMessageDay && newMessageText) {
      setStreakMessages({
        ...streakMessages,
        [newMessageDay]: newMessageText
      });
      setNewMessageDay("");
      setNewMessageText("");
      setIsAddMessageDialogOpen(false);
    }
  };

  const handleEditMessage = (day: string) => {
    setEditingDay(day);
  };

  const handleUpdateMessage = (oldDay: string, newDay: string, message: string) => {
    const updated = { ...streakMessages };
    if (oldDay !== newDay) {
      delete updated[oldDay];
    }
    updated[newDay] = message;
    setStreakMessages(updated);
    setEditingDay(null);
  };

  const handleDeleteMessage = (day: string) => {
    if (confirm("Are you sure you want to delete this milestone message?")) {
      const updated = { ...streakMessages };
      delete updated[day];
      setStreakMessages(updated);
    }
  };

  const getSortedMessages = () => {
    return Object.entries(streakMessages)
      .map(([day, message]) => ({ day: parseInt(day), message }))
      .sort((a, b) => a.day - b.day);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-lg">Loading configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
              <Flame className="w-4 h-4 text-white" />
            </div>
            Streak Configuration
          </h2>
          <p className="text-gray-600 mt-1">Configure streak requirements and milestone messages</p>
        </div>
        <Button onClick={handleSaveConfig} disabled={saving} className="btn-theme-primary">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Save Configuration
        </Button>
      </div>

      {/* Streak Days Count Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-orange-500" />
            Streak Days Count
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="streak-days">Days Required to Maintain Streak</Label>
              <div className="flex items-center gap-4 mt-2">
                <Input
                  id="streak-days"
                  type="number"
                  value={streakCount}
                  onChange={(e) => setStreakCount(parseInt(e.target.value) || 1)}
                  className="w-32"
                  min="1"
                  max="365"
                />
                <span className="text-sm text-gray-600">
                  {streakCount === 1 ? 'day' : 'days'}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Users must complete their daily tasks within this many days to maintain their streak
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestone Messages Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Milestone Messages
            </CardTitle>
            <Dialog open={isAddMessageDialogOpen} onOpenChange={setIsAddMessageDialogOpen}>
              <DialogTrigger asChild>
                <Button className="btn-theme-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Message
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add New Milestone Message</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="message-days">Days Count *</Label>
                    <Input
                      id="message-days"
                      type="number"
                      value={newMessageDay}
                      onChange={(e) => setNewMessageDay(e.target.value)}
                      placeholder="e.g., 7, 30, 100"
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="message-text">Message *</Label>
                    <Textarea
                      id="message-text"
                      value={newMessageText}
                      onChange={(e) => setNewMessageText(e.target.value)}
                      placeholder="Enter the milestone message..."
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsAddMessageDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddMessage} className="btn-theme-primary">
                      <Save className="w-4 h-4 mr-2" />
                      Add Message
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Messages List */}
          <div className="space-y-3">
            {Object.keys(streakMessages).length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                No milestone messages yet. Add your first message!
              </div>
            ) : (
              getSortedMessages().map(({ day, message }) => (
                <Card key={day} className="transition-all duration-200 border-l-4 border-l-yellow-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Trophy className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">
                              Day {day}
                            </h3>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{message}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditMessage(day.toString())}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteMessage(day.toString())}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Message Dialog */}
      {editingDay && (
        <Dialog open={!!editingDay} onOpenChange={() => setEditingDay(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Milestone Message</DialogTitle>
            </DialogHeader>
            <EditMessageForm
              initialDay={editingDay}
              initialMessage={streakMessages[editingDay]}
              onSave={(newDay, message) => {
                handleUpdateMessage(editingDay, newDay, message);
              }}
              onCancel={() => setEditingDay(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default StreakConfiguration;
