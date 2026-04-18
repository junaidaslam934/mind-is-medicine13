"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface ReflectionEntry {
  id: string;
  user: string;
  date: string;
  type: "Reflection" | "Gratitude";
  excerpt: string;
}

const MOCK_REFLECTIONS: ReflectionEntry[] = [
  { id: "r1", user: "Jane Doe", date: "2025-10-01", type: "Reflection", excerpt: "Felt calmer after breathing..." },
  { id: "r2", user: "John Smith", date: "2025-10-02", type: "Gratitude", excerpt: "Grateful for supportive team..." },
  { id: "r3", user: "Ava Patel", date: "2025-10-03", type: "Reflection", excerpt: "Managed stress better at work..." },
];

export default function Reflections() {
  const [query, setQuery] = useState("");
  const filtered = MOCK_REFLECTIONS.filter(r =>
    r.user.toLowerCase().includes(query.toLowerCase()) || r.excerpt.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reflections & Gratitude</h1>
        <div className="w-full sm:w-72">
          <Input placeholder="Search by user or text..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Excerpt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={4}>No entries</TableCell></TableRow>
                ) : filtered.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>{r.user}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell>{r.excerpt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
















