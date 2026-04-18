"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Settings } from "lucide-react";

export default function MorningSchedulePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Morning Routine Schedule</h1>
          <p className="text-gray-600 mt-1">Configure scheduling and availability for morning sessions</p>
        </div>
        <Button className="btn-theme-primary">
          <Settings className="w-4 h-4 mr-2" />
          Schedule Settings
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Schedule Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            This page will contain scheduling functionality for morning routines.
            For now, use the main Today Content Management page with tabs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}















