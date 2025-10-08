"use client"

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Libre_Baskerville, Poppins } from "next/font/google";
import {
  Sun, Moon, Clock, Sparkles, Droplets, AlertCircle, 
  Loader2, ArrowLeft, CheckCircle
} from 'lucide-react';

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const RoutineStep = ({ step, isLast }) => {
  return (
    <div className="relative">
      <div className="flex gap-4 bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:border-orange-300 transition-all group">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg shadow-md">
            {step.step}
          </div>
        </div>

        <div className="flex-1">
          <h4 className="text-xl font-bold text-gray-900 mb-2">
            {step.product}
          </h4>
          
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <Droplets className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold text-gray-700">How: </span>
                <span className="text-gray-600">{step.how}</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Sparkles className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold text-gray-700">Why: </span>
                <span className="text-gray-600">{step.why}</span>
              </div>
            </div>

            {step.wait && step.wait !== "None" && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-2">
                <p className="text-sm text-yellow-800">
                  ⏱️ <strong>Wait Time:</strong> {step.wait}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {!isLast && (
        <div className="flex justify-center my-4">
          <div className="w-0.5 h-8 bg-gradient-to-b from-orange-300 to-pink-300"></div>
        </div>
      )}
    </div>
  );
};

const RoutineContent = () => {
  const [routine, setRoutine] = useState(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const uploadId = searchParams.get('id');

  useEffect(() => {
    const fetchRoutine = async () => {
      if (!uploadId) {
        router.push('/questions');
        return;
      }

      try {
        const res = await fetch(`/api/get-routine?id=${uploadId}`);
        if (res.ok) {
          const data = await res.json();
          setRoutine(data.routine);
        } else {
          throw new Error('Routine not found');
        }
      } catch (error) {
        console.error('Error fetching routine:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutine();
  }, [uploadId, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your routine...</p>
        </div>
      </div>
    );
  }

  if (!routine) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center bg-white p-10 rounded-3xl shadow-xl max-w-md">
          <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Routine Not Found</h2>
          <button
            onClick={() => router.push(`/results?id=${uploadId}`)}
            className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Back to Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 ${poppins.className}`}>
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-orange-200/50 shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <button
            onClick={() => router.push(`/results?id=${uploadId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Results
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className={`text-4xl font-bold text-gray-900 mb-3 ${libreBaskerville.className}`}>
            Your Daily Skincare Routine
          </h1>
          <p className="text-lg text-gray-600">
            Follow these steps for healthy, glowing skin
          </p>
        </div>

        {/* Morning Routine */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-xl">
              <Sun className="w-8 h-8 text-white" />
            </div>
            <h2 className={`text-3xl font-bold text-gray-900 ${libreBaskerville.className}`}>
              Morning Routine
            </h2>
          </div>
          
          <div className="space-y-0">
            {routine.morning?.map((step, index) => (
              <RoutineStep 
                key={index} 
                step={step} 
                isLast={index === routine.morning.length - 1}
              />
            ))}
          </div>
        </div>

        {/* Night Routine */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl">
              <Moon className="w-8 h-8 text-white" />
            </div>
            <h2 className={`text-3xl font-bold text-gray-900 ${libreBaskerville.className}`}>
              Night Routine
            </h2>
          </div>
          
          <div className="space-y-0">
            {routine.night?.map((step, index) => (
              <RoutineStep 
                key={index} 
                step={step} 
                isLast={index === routine.night.length - 1}
              />
            ))}
          </div>
        </div>

        {/* Success Message */}
        <div className="mt-12 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-green-900 mb-2">Consistency is Key!</h3>
              <p className="text-green-800 text-sm">
                Follow this routine daily for best results. It typically takes 4-6 weeks to see noticeable improvements.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const RoutinePage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your routine...</p>
        </div>
      </div>
    }>
      <RoutineContent />
    </Suspense>
  );
};

export default RoutinePage;
