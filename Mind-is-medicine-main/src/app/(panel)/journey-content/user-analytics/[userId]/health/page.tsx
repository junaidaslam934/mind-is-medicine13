"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Heart, 
  Activity,
  Thermometer,
  Droplet,
  Wind,
  Zap,
  Loader2,
  Calendar,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { firestore } from "@/lib/firebase";

interface Vital {
  name: string;
  type: "single" | "dual";
  value?: string;
  unit?: string;
  values?: {
    systolic?: string;
    diastolic?: string;
  };
}

interface HealthMetric {
  vitals?: Vital[];
  createdAt?: any;
  lastUpdated?: any;
  userId?: string;
}

export default function UserHealthPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;
  
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState<HealthMetric | null>(null);
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (userId) {
      loadUserHealth();
    }
  }, [userId]);

  const loadUserHealth = async () => {
    try {
      setLoading(true);
      
      // Fetch user info
      const userDoc = await getDocs(query(collection(firestore, "users"), where("__name__", "==", userId)));
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        setUsername(userData.username || "Unknown User");
      }
      
      // Fetch vitals from Surveys collection
      const surveysRef = collection(firestore, "Surveys");
      const q = query(surveysRef, where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        // Sort by createdAt in memory
        const sortedDocs = querySnapshot.docs.sort((a, b) => {
          const aTime = a.data().createdAt?.toMillis?.() || 0;
          const bTime = b.data().createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });
        
        const surveyData = sortedDocs[0].data();
        if (surveyData.vitals) {
          setHealthData({
            vitals: surveyData.vitals,
            createdAt: surveyData.createdAt,
            lastUpdated: surveyData.lastUpdated,
            userId: surveyData.userId
          });
        }
      }
    } catch (error) {
      console.error("Error loading user health:", error);
    } finally {
      setLoading(false);
    }
  };

  const getVitalByName = (name: string) => {
    return healthData?.vitals?.find(v => v.name === name);
  };

  const getHealthStatus = (value: number, min: number, max: number) => {
    if (value < min) return { label: "Low", color: "text-yellow-600 bg-yellow-100" };
    if (value > max) return { label: "High", color: "text-red-600 bg-red-100" };
    return { label: "Normal", color: "text-green-600 bg-green-100" };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="ml-2 text-lg">Loading health data...</span>
      </div>
    );
  }

  if (!healthData) {
    return (
      <div className="p-6">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card>
          <CardContent className="p-16 text-center">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl font-semibold text-gray-700">No health data available</p>
            <p className="text-gray-500 mt-2">This user hasn't recorded any health metrics yet</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const heartRateVital = getVitalByName("heartRate");
  const bloodPressureVital = getVitalByName("bloodPressure");
  const bloodSugarVital = getVitalByName("bloodSugar");
  
  const heartRateValue = heartRateVital?.value ? parseInt(heartRateVital.value) : null;
  const heartRateStatus = heartRateValue ? getHealthStatus(heartRateValue, 60, 100) : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Health Metrics</h1>
          <p className="text-gray-600">{username}</p>
        </div>
      </div>

      {/* Last Updated */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Last updated: {healthData.lastUpdated?.toDate?.()?.toLocaleDateString() || "N/A"}</span>
          </div>
        </CardContent>
      </Card>

      {/* Vital Signs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Heart Rate */}
        {heartRateVital && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-600" />
                Heart Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold">{heartRateVital.value}</span>
                  <span className="text-gray-600">{heartRateVital.unit}</span>
                </div>
                {heartRateStatus && (
                  <Badge className={heartRateStatus.color}>
                    {heartRateStatus.label}
                  </Badge>
                )}
                <p className="text-xs text-gray-500">Normal: 60-100 bpm</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Blood Pressure */}
        {bloodPressureVital && bloodPressureVital.values && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Blood Pressure
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold">
                    {bloodPressureVital.values.systolic}/{bloodPressureVital.values.diastolic}
                  </span>
                  <span className="text-gray-600">mmHg</span>
                </div>
                <p className="text-xs text-gray-500">Normal: 120/80 mmHg</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Blood Sugar */}
        {bloodSugarVital && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplet className="w-5 h-5 text-purple-600" />
                Blood Sugar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold">{bloodSugarVital.value}</span>
                  <span className="text-gray-600">{bloodSugarVital.unit}</span>
                </div>
                <p className="text-xs text-gray-500">Normal: 70-100 mg/dL (fasting)</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* All Vitals */}
      {healthData.vitals && healthData.vitals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>All Recorded Vitals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {healthData.vitals.map((vital, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2 capitalize">{vital.name.replace(/([A-Z])/g, ' $1').trim()}</p>
                  {vital.type === "single" ? (
                    <p className="text-2xl font-bold">{vital.value} {vital.unit}</p>
                  ) : (
                    <p className="text-2xl font-bold">
                      {vital.values?.systolic}/{vital.values?.diastolic}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
