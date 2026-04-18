"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar,
  TrendingUp,
  Activity,
  MessageSquare,
  Flame,
  Database,
  BarChart3,
  Settings,
  Plus,
  Sparkles
} from "lucide-react";

// Import components (we'll create these)
import WeeklyThemes from "@/components/journey-content/WeeklyThemes";
import ProgressStatsSetup from "@/components/journey-content/ProgressStatsSetup";
import StreakModal from "@/components/journey-content/StreakModal";
import JourneyDataSync from "@/components/journey-content/JourneyDataSync";

export default function JourneyContentManagement() {
  const [activeTab, setActiveTab] = useState("themes");

  const stats = {
    themes: { total: 12, active: 8, published: 6 },
    stats: { total: 15, active: 12, completed: 8 },
    streak: { active: 5, totalMessages: 20 }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Journey Content Management</h1>
            <p className="text-lg text-gray-600 mt-2">Manage journey themes, progress stats, and user engagement</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" className="btn-theme-outline">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </Button>
          <Button className="btn-theme-primary">
            <Plus className="w-4 h-4 mr-2" />
            Quick Add
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-800">Weekly Themes</p>
                <p className="text-2xl font-bold text-indigo-900">{stats.themes.total}</p>
                <p className="text-xs text-indigo-700">{stats.themes.active} active</p>
              </div>
              <Calendar className="w-10 h-10 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">Progress Stats</p>
                <p className="text-2xl font-bold text-blue-900">{stats.stats.total}</p>
                <p className="text-xs text-blue-700">{stats.stats.active} active</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-800">Streak Modals</p>
                <p className="text-2xl font-bold text-amber-900">{stats.streak.active}</p>
                <p className="text-xs text-amber-700">{stats.streak.totalMessages} messages</p>
              </div>
              <Flame className="w-10 h-10 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-gray-100">
          <TabsTrigger value="themes" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Weekly Themes
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Progress Stats
          </TabsTrigger>
          <TabsTrigger value="streak" className="flex items-center gap-2">
            <Flame className="w-4 h-4" />
            Streak Modal
          </TabsTrigger>
          <TabsTrigger value="dataSync" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Data Sync
          </TabsTrigger>
        </TabsList>

        <TabsContent value="themes" className="space-y-6">
          <WeeklyThemes />
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <ProgressStatsSetup />
        </TabsContent>

        <TabsContent value="streak" className="space-y-6">
          <StreakModal />
        </TabsContent>

        <TabsContent value="dataSync" className="space-y-6">
          <JourneyDataSync />
        </TabsContent>
      </Tabs>
    </div>
  );
}

