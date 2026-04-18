"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Database } from "lucide-react";

export default function JourneyDataSync() {
  return (
    <Card>
      <CardContent className="p-16 text-center">
        <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-xl font-semibold text-gray-700">Journey Data Sync</p>
        <p className="text-base text-gray-500 mt-2">Coming Soon</p>
      </CardContent>
    </Card>
  );
}















