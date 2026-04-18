"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Settings } from "lucide-react";

export default function HealthMetricsVisibilityPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Metrics Visibility</h1>
          <p className="text-gray-600 mt-1">Toggle visibility (Active / Inactive) for health metrics</p>
        </div>
        <Button className="btn-theme-primary">
          <Settings className="w-4 h-4 mr-2" />
          Visibility Settings
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Visibility Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            This page will contain visibility management functionality for health metrics.
            For now, use the main Today Content Management page with tabs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}















