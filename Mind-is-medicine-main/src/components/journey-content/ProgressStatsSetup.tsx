"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

import { TrendingUp } from "lucide-react";

type MetricKey = "Stress" | "Anxiety" | "Reactivity";

interface Question {
  id: string;
  text: string;
  scaleMin: number;
  scaleMax: number;
  order: number;
  active: boolean;
}

interface QuestionSet {
  metric: MetricKey;
  active: boolean;
  questions: Question[];
  
}

const initialSets: QuestionSet[] = [
  {
    metric: "Stress",
    active: true,
    questions: [
      { id: "qs-1", text: "I felt overwhelmed today", scaleMin: 1, scaleMax: 5, order: 1, active: true },
      { id: "qs-2", text: "Stress interfered with my focus", scaleMin: 1, scaleMax: 5, order: 2, active: true },
    ],
  },
  {
    metric: "Anxiety",
    active: true,
    questions: [
      { id: "qa-1", text: "I felt tension or worry", scaleMin: 1, scaleMax: 5, order: 1, active: true },
    ],
  },
  {
    metric: "Reactivity",
    active: false,
    questions: [
      { id: "qr-1", text: "I reacted impulsively", scaleMin: 1, scaleMax: 5, order: 1, active: true },
    ],
  },
];

export default function ProgressStatsSetup() {
  const [sets, setSets] = useState<QuestionSet[]>(initialSets);
  const [activeMetric, setActiveMetric] = useState<MetricKey>("Stress");
  const current = useMemo(() => sets.find(s => s.metric === activeMetric)!, [sets, activeMetric]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [text, setText] = useState("");
  const [scaleMin, setScaleMin] = useState(1);
  const [scaleMax, setScaleMax] = useState(5);
  const [active, setActive] = useState(true);

  function resetForm() {
    setEditing(null);
    setText("");
    setScaleMin(1);
    setScaleMax(5);
    setActive(true);
  }

  function saveQuestion() {
    setSets(prev => prev.map(s => {
      if (s.metric !== activeMetric) return s;
      if (editing) {
        const updated = s.questions.map(q => q.id === editing.id ? { ...q, text, scaleMin, scaleMax, active } : q)
          .sort((a,b) => a.order - b.order);
        return { ...s, questions: updated };
      }
      const order = (s.questions[s.questions.length - 1]?.order || 0) + 1;
      const q: Question = { id: `q-${Date.now()}`, text, scaleMin, scaleMax, order, active };
      return { ...s, questions: [...s.questions, q] };
    }));
    setOpen(false);
    resetForm();
  }

  function editQuestion(q: Question) {
    setEditing(q);
    setText(q.text);
    setScaleMin(q.scaleMin);
    setScaleMax(q.scaleMax);
    setActive(q.active);
    setOpen(true);
  }

  function deleteQuestion(id: string) {
    setSets(prev => prev.map(s => s.metric === activeMetric ? { ...s, questions: s.questions.filter(q => q.id !== id) } : s));
  }

  function moveQuestion(id: string, dir: -1 | 1) {
    setSets(prev => prev.map(s => {
      if (s.metric !== activeMetric) return s;
      const qs = [...s.questions].sort((a,b) => a.order - b.order);
      const idx = qs.findIndex(q => q.id === id);
      if (idx < 0) return s;
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= qs.length) return s;
      const a = qs[idx];
      const b = qs[swapIdx];
      const tmp = a.order; a.order = b.order; b.order = tmp;
      return { ...s, questions: qs.sort((x,y) => x.order - y.order) };
    }));
  }

  function toggleSetActive(metric: MetricKey) {
    setSets(prev => prev.map(s => s.metric === metric ? { ...s, active: !s.active } : s));
  }

  function resetAssessmentCycle() {
    // Mocked reset: simply logics placeholder (could set a timestamp or version)
    alert("Assessment cycle has been reset (mock)");
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-gray-600" />
          <h1 className="text-2xl font-semibold">Progress Stats (Assessment Data)</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetAssessmentCycle}>Reset Cycle</Button>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Question Sets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="flex gap-2 items-center">
              <span className="text-sm text-gray-700">Metric</span>
              <Select value={activeMetric} onValueChange={(v) => setActiveMetric(v as MetricKey)}>
                <SelectTrigger className="w-48"><SelectValue placeholder="Select metric" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Stress">Stress</SelectItem>
                  <SelectItem value="Anxiety">Anxiety</SelectItem>
                  <SelectItem value="Reactivity">Reactivity</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-4 items-center">
              <span className="text-sm">Set Active</span>
              <Switch 
                checked={current.active} 
                onCheckedChange={() => toggleSetActive(activeMetric)} 
                className="data-[state=checked]:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                aria-label="Toggle set active"
              />
              <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button className="btn-theme-primary">Add Question</Button>
                </DialogTrigger>
                <DialogContent className="max-w-xl">
                  <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Question</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-sm text-gray-700">Question Text</label>
                      <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g., I felt overwhelmed today" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">Scale Min</label>
                      <Input type="number" value={scaleMin} onChange={(e) => setScaleMin(Number(e.target.value || 0))} />
                    </div>
                    <div>
                      <label className="text-sm text-gray-700">Scale Max</label>
                      <Input type="number" value={scaleMax} onChange={(e) => setScaleMax(Number(e.target.value || 0))} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={active} 
                        onCheckedChange={setActive} 
                        className="data-[state=checked]:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                        aria-label="Toggle question active"
                      />
                      <span className="text-sm">Active</span>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button className="btn-theme-primary" onClick={saveQuestion}>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead>Scale</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {current.questions.length === 0 ? (
                  <TableRow><TableCell colSpan={5}>No questions</TableCell></TableRow>
                ) : current.questions.sort((a,b)=>a.order-b.order).map(q => (
                  <TableRow key={q.id}>
                    <TableCell>{q.order}</TableCell>
                    <TableCell>{q.text}</TableCell>
                    <TableCell>{q.scaleMin}–{q.scaleMax}</TableCell>
                    <TableCell>
                      <Switch checked={q.active} onCheckedChange={(v) => setSets(prev => prev.map(s => s.metric===activeMetric?{...s, questions: s.questions.map(qq=>qq.id===q.id?{...qq, active:v}:qq)}:s))} />
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => moveQuestion(q.id, -1)}>Up</Button>
                      <Button variant="outline" size="sm" onClick={() => moveQuestion(q.id, 1)}>Down</Button>
                      <Button variant="outline" size="sm" onClick={() => editQuestion(q)}>Edit</Button>
                      <Button variant="destructive" size="sm" onClick={() => deleteQuestion(q.id)}>Delete</Button>
                    </TableCell>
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

