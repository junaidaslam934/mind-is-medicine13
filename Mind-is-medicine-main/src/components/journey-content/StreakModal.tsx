"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Flame } from "lucide-react";

export default function StreakModal() {
  return (
    <Card>
      <CardContent className="p-16 text-center">
        <Flame className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-xl font-semibold text-gray-700">Streak Modal Configuration</p>
        <p className="text-base text-gray-500 mt-2">Coming Soon</p>
      </CardContent>
    </Card>
  );
}










