"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  TrendingUp, 
  Activity, 
  Brain,
  Heart,
  Moon,
  Zap,
  Loader2,
  Calendar
} from "lucide-react";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { firestore } from "@/lib/firebase";

interface SurveyData {
  anxiety: number;
  anxietyPercentage: number;
  depression: number;
  depressionPercentage: number;
  stress: number;
  stressPercentage: number;
  sleepQuality: number;
  sleepQualityPercentage: number;
  reactivity: number;
  reactivityPercentage: number;
  symptomScoreTotal: number;
  symptomPercentage: number;
  createdAt: any;
  lastUpdated: any;
  feelAlive?: string[];
  values?: string[];
  scores?: Record<string, number>;
}

export default function UserProgressPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;
  
  const [loading, setLoading] = useState(true);
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (userId) {
      loadUserProgress();
    }
  }, [userId]);

  const loadUserProgress = async () => {
    try {
      setLoading(true);
      
      // Fetch user info
      const userDoc = await getDocs(query(collection(firestore, "users"), where("__name__", "==", userId)));
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        setUsername(userData.username || "Unknown User");
      }
      
      // Fetch latest survey data from top-level Surveys collection
      const surveysRef = collection(firestore, "Surveys");
      const q = query(surveysRef, where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        // Sort by createdAt in memory to avoid composite index requirement
        const sortedDocs = querySnapshot.docs.sort((a, b) => {
          const aTime = a.data().createdAt?.toMillis?.() || 0;
          const bTime = b.data().createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });
        
        const data = sortedDocs[0].data() as SurveyData;
        setSurveyData(data);
      }
    } catch (error) {
      console.error("Error loading user progress:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (percentage: number) => {
    if (percentage < 30) return "text-green-600 bg-green-100";
    if (percentage < 60) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getStatusLabel = (percentage: number) => {
    if (percentage < 30) return "Low";
    if (percentage < 60) return "Moderate";
    return "High";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="ml-2 text-lg">Loading progress data...</span>
      </div>
    );
  }

  if (!surveyData) {
    return (
      <div className="p-6">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card>
          <CardContent className="p-16 text-center">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl font-semibold text-gray-700">No survey data available</p>
            <p className="text-gray-500 mt-2">This user hasn't completed any surveys yet</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Progress Stats</h1>
          <p className="text-gray-600">{username}</p>
        </div>
      </div>

      {/* Last Updated */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Last updated: {surveyData.lastUpdated?.toDate?.()?.toLocaleDateString() || "N/A"}</span>
          </div>
        </CardContent>
      </Card>

      {/* Mental Health Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Anxiety */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Anxiety Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.anxietyPercentage}%</span>
                <Badge className={getStatusColor(surveyData.anxietyPercentage)}>
                  {getStatusLabel(surveyData.anxietyPercentage)}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.anxietyPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Score: {surveyData.anxiety}/21</p>
            </div>
          </CardContent>
        </Card>

        {/* Depression */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-blue-600" />
              Depression Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.depressionPercentage}%</span>
                <Badge className={getStatusColor(surveyData.depressionPercentage)}>
                  {getStatusLabel(surveyData.depressionPercentage)}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.depressionPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Score: {surveyData.depression}/27</p>
            </div>
          </CardContent>
        </Card>

        {/* Stress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-600" />
              Stress Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.stressPercentage}%</span>
                <Badge className={getStatusColor(surveyData.stressPercentage)}>
                  {getStatusLabel(surveyData.stressPercentage)}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-orange-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.stressPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Score: {surveyData.stress}/40</p>
            </div>
          </CardContent>
        </Card>

        {/* Sleep Quality */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-indigo-600" />
              Sleep Quality
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.sleepQualityPercentage}%</span>
                <Badge className={surveyData.sleepQualityPercentage > 70 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}>
                  {surveyData.sleepQualityPercentage > 70 ? "Good" : "Poor"}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.sleepQualityPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Score: {surveyData.sleepQuality}/5</p>
            </div>
          </CardContent>
        </Card>

        {/* Reactivity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-pink-600" />
              Reactivity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.reactivityPercentage}%</span>
                <Badge className={getStatusColor(surveyData.reactivityPercentage)}>
                  {getStatusLabel(surveyData.reactivityPercentage)}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-pink-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.reactivityPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Score: {surveyData.reactivity}/5</p>
            </div>
          </CardContent>
        </Card>

        {/* Symptoms */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-600" />
              Physical Symptoms
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{surveyData.symptomPercentage}%</span>
                <Badge className={getStatusColor(surveyData.symptomPercentage)}>
                  {getStatusLabel(surveyData.symptomPercentage)}
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-600 h-2 rounded-full transition-all"
                  style={{ width: `${surveyData.symptomPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">Total Score: {surveyData.symptomScoreTotal}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feel Alive Activities */}
      {surveyData.feelAlive && surveyData.feelAlive.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Activities That Make Them Feel Alive</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {surveyData.feelAlive.map((activity, index) => (
                <Badge key={index} variant="outline" className="text-base py-2 px-4">
                  {activity}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Core Values */}
      {surveyData.values && surveyData.values.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Core Values</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {surveyData.values.map((value, index) => (
                <Badge key={index} variant="outline" className="text-base py-2 px-4 bg-indigo-50">
                  {value}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Symptom Breakdown */}
      {surveyData.scores && (
        <Card>
          <CardHeader>
            <CardTitle>Symptom Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Object.entries(surveyData.scores)
                .filter(([key]) => !key.includes('-q'))
                .map(([symptom, score]) => (
                  <div key={symptom} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">{symptom}</p>
                    <p className="text-2xl font-bold">{score}</p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
