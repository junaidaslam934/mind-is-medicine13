"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Link, FileText } from "lucide-react";

export default function MorningMediaPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Morning Routine Media</h1>
          <p className="text-gray-600 mt-1">Manage media files for morning routine sessions</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="btn-theme-outline">
            <Upload className="w-4 h-4 mr-2" />
            Upload Media
          </Button>
          <Button className="btn-theme-primary">
            <Plus className="w-4 h-4 mr-2" />
            Add Media URL
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Media Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            This page will contain media management functionality for morning routines.
            For now, use the main Today Content Management page with tabs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}















