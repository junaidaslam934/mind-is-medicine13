"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Plus, 
  Send, 
  Users, 
  Calendar,
  Settings,
  Trash2,
  Edit
} from "lucide-react";

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to Mind is Medicine",
      message: "Start your wellness journey today with our guided sessions.",
      type: "welcome",
      sent: true,
      sentAt: "2025-11-06T10:00:00Z",
      recipients: 150
    },
    {
      id: 2,
      title: "Daily Reminder",
      message: "Don't forget to complete your morning routine!",
      type: "reminder",
      sent: false,
      scheduledFor: "2025-11-07T08:00:00Z",
      recipients: 200
    }
  ]);

  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    type: "general",
    sendNow: false,
    scheduledFor: ""
  });

  const handleSendNotification = () => {
    // Implementation for sending notifications
    console.log("Sending notification:", newNotification);
    // Reset form
    setNewNotification({
      title: "",
      message: "",
      type: "general",
      sendNow: false,
      scheduledFor: ""
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-1">Manage and send notifications to users</p>
        </div>
        <div className="flex items-center gap-2">
          <Bell className="w-6 h-6 text-blue-600" />
          <Badge variant="secondary" className="px-3 py-1">
            {notifications.filter(n => !n.sent).length} Pending
          </Badge>
        </div>
      </div>

      {/* Create New Notification */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create New Notification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={newNotification.title}
                onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                placeholder="Notification title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                value={newNotification.type}
                onChange={(e) => setNewNotification({...newNotification, type: e.target.value})}
                className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="general">General</option>
                <option value="reminder">Reminder</option>
                <option value="welcome">Welcome</option>
                <option value="update">Update</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={newNotification.message}
              onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
              placeholder="Enter your notification message..."
              rows={4}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                checked={newNotification.sendNow}
                onCheckedChange={(checked) => setNewNotification({...newNotification, sendNow: checked})}
              />
              <Label>Send immediately</Label>
            </div>
            
            {!newNotification.sendNow && (
              <div className="space-y-2">
                <Label htmlFor="scheduledFor">Schedule for</Label>
                <Input
                  id="scheduledFor"
                  type="datetime-local"
                  value={newNotification.scheduledFor}
                  onChange={(e) => setNewNotification({...newNotification, scheduledFor: e.target.value})}
                />
              </div>
            )}
          </div>

          <Button onClick={handleSendNotification} className="w-full">
            <Send className="w-4 h-4 mr-2" />
            {newNotification.sendNow ? "Send Now" : "Schedule Notification"}
          </Button>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div key={notification.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{notification.title}</h3>
                  <div className="flex items-center gap-2">
                    <Badge variant={notification.sent ? "default" : "secondary"}>
                      {notification.sent ? "Sent" : "Scheduled"}
                    </Badge>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <p className="text-gray-600">{notification.message}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {notification.recipients} recipients
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {notification.sent 
                      ? `Sent ${new Date(notification.sentAt!).toLocaleDateString()}`
                      : `Scheduled for ${new Date(notification.scheduledFor!).toLocaleDateString()}`
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Notifications;