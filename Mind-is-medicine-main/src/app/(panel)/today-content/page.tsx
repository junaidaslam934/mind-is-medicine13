"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sun, 
  Sunset, 
  Moon, 
  Heart, 
  MessageSquare, 
  Plus,
  Calendar,
  BarChart3
} from "lucide-react";

// Import routine components (we'll create these)
import MorningRoutine from "@/components/today-content/MorningRoutine";
import AfternoonRoutine from "@/components/today-content/AfternoonRoutine";
import NightRoutine from "@/components/today-content/NightRoutine";
import HealthMetricsSetup from "@/components/today-content/HealthMetricsSetup";
import ReflectionPrompts from "@/components/today-content/ReflectionPrompts";

export default function TodayContentManagement() {
  const [activeTab, setActiveTab] = useState("morning");

  const routineStats = {
    morning: { total: 12, active: 8, completed: 5 },
    afternoon: { total: 8, active: 6, completed: 3 },
    night: { total: 10, active: 7, completed: 4 }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Today Content Management</h1>
          <p className="text-gray-600 mt-2">
            Manage daily routines, health metrics, and user engagement features
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button className="btn-theme-primary">
            <Calendar className="w-4 h-4 mr-2" />
            Schedule Overview
          </Button>
          <Button variant="outline" className="btn-theme-outline">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-800">Morning Routine</p>
                <p className="text-2xl font-bold text-yellow-900">{routineStats.morning.total}</p>
                <p className="text-xs text-yellow-700">{routineStats.morning.active} active sessions</p>
              </div>
              <Sun className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">Afternoon Routine</p>
                <p className="text-2xl font-bold text-blue-900">{routineStats.afternoon.total}</p>
                <p className="text-xs text-blue-700">{routineStats.afternoon.active} active sessions</p>
              </div>
              <Sunset className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Night Routine</p>
                <p className="text-2xl font-bold text-purple-900">{routineStats.night.total}</p>
                <p className="text-xs text-purple-700">{routineStats.night.active} active sessions</p>
              </div>
              <Moon className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-gray-100">
          <TabsTrigger value="morning" className="flex items-center gap-2">
            <Sun className="w-4 h-4" />
            Morning
          </TabsTrigger>
          <TabsTrigger value="afternoon" className="flex items-center gap-2">
            <Sunset className="w-4 h-4" />
            Afternoon
          </TabsTrigger>
          <TabsTrigger value="night" className="flex items-center gap-2">
            <Moon className="w-4 h-4" />
            Night
          </TabsTrigger>
          <TabsTrigger value="reflection" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Reflection
          </TabsTrigger>
        </TabsList>

        <TabsContent value="morning" className="space-y-6">
          <MorningRoutine />
        </TabsContent>

        <TabsContent value="afternoon" className="space-y-6">
          <AfternoonRoutine />
        </TabsContent>

        <TabsContent value="night" className="space-y-6">
          <NightRoutine />
        </TabsContent>

        <TabsContent value="reflection" className="space-y-6">
          <ReflectionPrompts />
        </TabsContent>
      </Tabs>
    </div>
  );
}

