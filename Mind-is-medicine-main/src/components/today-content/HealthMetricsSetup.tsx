"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Edit, 
  Trash2, 
  GripVertical, 
  Heart,
  Activity,
  Droplets,
  Zap,
  Eye,
  EyeOff,
  Save,
  ArrowUp,
  ArrowDown,
  Settings
} from "lucide-react";

interface HealthMetric {
  id: string;
  label: string;
  unit: string;
  displayOrder: number;
  isVisible: boolean;
  category: 'Physical' | 'Mental' | 'Lifestyle';
}

const HealthMetricsSetup = () => {
  const [metrics, setMetrics] = useState<HealthMetric[]>([
    {
      id: "1",
      label: "Blood Pressure",
      unit: "mmHg",
      displayOrder: 1,
      isVisible: true,
      category: "Physical"
    },
    {
      id: "2",
      label: "Heart Rate",
      unit: "bpm",
      displayOrder: 2,
      isVisible: true,
      category: "Physical"
    },
    {
      id: "3",
      label: "Blood Sugar",
      unit: "mg/dL",
      displayOrder: 3,
      isVisible: true,
      category: "Physical"
    },
    {
      id: "4",
      label: "Mood Level",
      unit: "1-10",
      displayOrder: 4,
      isVisible: true,
      category: "Mental"
    },
    {
      id: "5",
      label: "Sleep Hours",
      unit: "hours",
      displayOrder: 5,
      isVisible: false,
      category: "Lifestyle"
    }
  ]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<HealthMetric | null>(null);
  const [newMetric, setNewMetric] = useState<Partial<HealthMetric>>({
    label: "",
    unit: "",
    displayOrder: metrics.length + 1,
    isVisible: true,
    category: "Physical"
  });

  const handleAddMetric = () => {
    if (newMetric.label && newMetric.unit) {
      const metric: HealthMetric = {
        id: Date.now().toString(),
        label: newMetric.label!,
        unit: newMetric.unit!,
        displayOrder: newMetric.displayOrder!,
        isVisible: newMetric.isVisible!,
        category: newMetric.category as 'Physical' | 'Mental' | 'Lifestyle'
      };
      setMetrics([...metrics, metric]);
      setNewMetric({
        label: "",
        unit: "",
        displayOrder: metrics.length + 2,
        isVisible: true,
        category: "Physical"
      });
      setIsAddDialogOpen(false);
    }
  };

  const handleEditMetric = (metric: HealthMetric) => {
    setEditingMetric(metric);
  };

  const handleUpdateMetric = () => {
    if (editingMetric) {
      setMetrics(metrics.map(m => m.id === editingMetric.id ? editingMetric : m));
      setEditingMetric(null);
    }
  };

  const handleDeleteMetric = (id: string) => {
    setMetrics(metrics.filter(m => m.id !== id));
  };

  const handleToggleVisibility = (id: string) => {
    setMetrics(metrics.map(m => 
      m.id === id ? { ...m, isVisible: !m.isVisible } : m
    ));
  };

  const handleReorder = (dragIndex: number, dropIndex: number) => {
    const newMetrics = [...metrics];
    const draggedMetric = newMetrics[dragIndex];
    newMetrics.splice(dragIndex, 1);
    newMetrics.splice(dropIndex, 0, draggedMetric);
    
    // Update order numbers
    newMetrics.forEach((metric, index) => {
      metric.displayOrder = index + 1;
    });
    
    setMetrics(newMetrics);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Physical': return <Heart className="w-4 h-4 text-red-500" />;
      case 'Mental': return <Activity className="w-4 h-4 text-blue-500" />;
      case 'Lifestyle': return <Zap className="w-4 h-4 text-green-500" />;
      default: return <Heart className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Physical': return 'bg-red-50 border-red-200';
      case 'Mental': return 'bg-blue-50 border-blue-200';
      case 'Lifestyle': return 'bg-green-50 border-green-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-red-400 to-pink-500 rounded-lg flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            Health Metrics Setup
          </h2>
          <p className="text-gray-600 mt-1">Manage health metric labels, display order, and visibility</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-theme-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Metric
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Health Metric</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="label">Metric Label</Label>
                <Input
                  id="label"
                  value={newMetric.label}
                  onChange={(e) => setNewMetric({...newMetric, label: e.target.value})}
                  placeholder="e.g., Blood Pressure, Heart Rate"
                />
              </div>
              
              <div>
                <Label htmlFor="unit">Unit of Measurement</Label>
                <Input
                  id="unit"
                  value={newMetric.unit}
                  onChange={(e) => setNewMetric({...newMetric, unit: e.target.value})}
                  placeholder="e.g., mmHg, bpm, mg/dL"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newMetric.category} onValueChange={(value: 'Physical' | 'Mental' | 'Lifestyle') => setNewMetric({...newMetric, category: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Physical">Physical</SelectItem>
                    <SelectItem value="Mental">Mental</SelectItem>
                    <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={newMetric.isVisible}
                  onCheckedChange={(checked) => setNewMetric({...newMetric, isVisible: checked})}
                  className="data-[state=checked]:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  aria-label="Toggle visibility"
                />
                <div className={`text-sm font-medium px-2.5 py-1 rounded-full border ${newMetric.isVisible ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                  {newMetric.isVisible ? (
                    <span className="inline-flex items-center"><Eye className="w-3 h-3 mr-1" /> Visible to Users</span>
                  ) : (
                    <span className="inline-flex items-center"><EyeOff className="w-3 h-3 mr-1" /> Hidden from Users</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddMetric} className="btn-theme-primary">
                  <Save className="w-4 h-4 mr-2" />
                  Add Metric
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Metrics List */}
      <div className="space-y-4">
        {metrics
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((metric, index) => (
          <Card key={metric.id} className={`transition-all duration-200 ${getCategoryColor(metric.category)}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-gray-500 cursor-move">
                    <GripVertical className="w-4 h-4" />
                    <span className="text-sm font-medium">#{metric.displayOrder}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {getCategoryIcon(metric.category)}
                    <div>
                      <h3 className="font-semibold text-gray-900">{metric.label}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="font-medium">{metric.unit}</span>
                        <Badge variant="secondary" className="text-xs">
                          {metric.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`visibility-${metric.id}`} className="text-sm">
                      {metric.isVisible ? (
                        <>
                          <Eye className="w-3 h-3 mr-1 inline" />
                          Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3 mr-1 inline" />
                          Hidden
                        </>
                      )}
                    </Label>
                    <Switch
                      checked={metric.isVisible}
                      onCheckedChange={() => handleToggleVisibility(metric.id)}
                    />
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditMetric(metric)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteMetric(metric.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Metric Dialog */}
      {editingMetric && (
        <Dialog open={!!editingMetric} onOpenChange={() => setEditingMetric(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Health Metric</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-label">Metric Label</Label>
                <Input
                  id="edit-label"
                  value={editingMetric.label}
                  onChange={(e) => setEditingMetric({...editingMetric, label: e.target.value})}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-unit">Unit of Measurement</Label>
                <Input
                  id="edit-unit"
                  value={editingMetric.unit}
                  onChange={(e) => setEditingMetric({...editingMetric, unit: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select value={editingMetric.category} onValueChange={(value: 'Physical' | 'Mental' | 'Lifestyle') => setEditingMetric({...editingMetric, category: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Physical">Physical</SelectItem>
                    <SelectItem value="Mental">Mental</SelectItem>
                    <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={editingMetric.isVisible}
                  onCheckedChange={(checked) => setEditingMetric({...editingMetric, isVisible: checked})}
                  className="data-[state=checked]:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  aria-label="Toggle visibility"
                />
                <div className={`text-sm font-medium px-2.5 py-1 rounded-full border ${editingMetric.isVisible ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                  {editingMetric.isVisible ? (
                    <span className="inline-flex items-center"><Eye className="w-3 h-3 mr-1" /> Visible to Users</span>
                  ) : (
                    <span className="inline-flex items-center"><EyeOff className="w-3 h-3 mr-1" /> Hidden from Users</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingMetric(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateMetric} className="btn-theme-primary">
                  <Save className="w-4 h-4 mr-2" />
                  Update Metric
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default HealthMetricsSetup;
