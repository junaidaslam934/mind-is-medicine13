"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ROUTES from "@/components/constants/routes";

export default function SOSHub() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SOS Content Management</h1>
          <p className="text-gray-600 mt-2">Manage SOS categories with audio interventions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Manage Categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">Add, edit categories with audio options for each intervention.</p>
            <Link href={ROUTES.dashboard.sosContentManagement.categories.home}>
              <Button className="btn-theme-primary w-full sm:w-auto">Open Categories</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
















