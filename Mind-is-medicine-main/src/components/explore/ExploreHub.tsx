"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ROUTES from "@/components/constants/routes";

export default function ExploreHub() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
          Explore Content Management
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-2">
          Manage categories, subcategories, and sessions
        </p>
      </div>
      <div className="max-w-7xl mx-auto mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <Card className="shadow-sm h-full">
            <CardHeader><CardTitle>Categories</CardTitle></CardHeader>
            <CardContent className="flex flex-col h-full">
              <p className="text-sm text-gray-600 mb-4">Add, edit, remove categories</p>
              <div className="mt-auto">
                <Link href={ROUTES.dashboard.exploreContentManagement.categories}>
                  <Button className="btn-theme-primary w-full sm:w-auto">Open</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm h-full">
            <CardHeader><CardTitle>Subcategories</CardTitle></CardHeader>
            <CardContent className="flex flex-col h-full">
              <p className="text-sm text-gray-600 mb-4">Add, edit, remove subcategories</p>
              <div className="mt-auto">
                <Link href={ROUTES.dashboard.exploreContentManagement.subcategories}>
                  <Button className="btn-theme-primary w-full sm:w-auto">Open</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm h-full">
            <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
            <CardContent className="flex flex-col h-full">
              <p className="text-sm text-gray-600 mb-4">Create media sessions and publish</p>
              <div className="mt-auto">
                <Link href={ROUTES.dashboard.exploreContentManagement.sessions}>
                  <Button className="btn-theme-primary w-full sm:w-auto">Open</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}








