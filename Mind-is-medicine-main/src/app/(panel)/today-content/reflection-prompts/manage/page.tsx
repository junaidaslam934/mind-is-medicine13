"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare } from "lucide-react";

export default function ReflectionPromptsManagePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reflection Prompts Management</h1>
          <p className="text-gray-600 mt-1">Add / Edit prompts (Insight, Gratitude, Progress)</p>
        </div>
        <Button className="btn-theme-primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Prompt
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Prompt Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            This page will contain detailed prompt management functionality.
            For now, use the main Today Content Management page with tabs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}















