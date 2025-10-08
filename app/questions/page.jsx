"use client"

import { DragDropUploader } from "@/components/dragAndDrop";
import BudgetSelector from "@/components/BudgetSelector";
import { Libre_Baskerville } from "next/font/google";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const Questions = () => {
  const [step, setStep] = useState(1); // Track current step
  const [budget, setBudget] = useState("");
  const [uploadedImgUrl, setUploadedImgUrl] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [lastAnalysisTime, setLastAnalysisTime] = useState(0);
  const cooldownIntervalRef = useRef(null);
  const router = useRouter();

  const prompt = "Analyze skin: acne, dark spots, texture, lines, under-eye issues. JSON format.";

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, []);

  const handleBudgetSelect = (selectedBudget) => {
    setBudget(selectedBudget);
    setStep(2); // Move to image upload step
  };

  const handleUpload = async (result) => {
    console.log("Uploaded image data:", result.info.secure_url);
    setUploadedImgUrl(result.info.secure_url);
    setResponse("");
    setStep(3); // Move to analysis step
  };

  const handleSubmit = async () => {
    const now = Date.now();
    const timeSinceLastAnalysis = now - lastAnalysisTime;
    const requiredCooldown = 120000; // 2 minutes

    if (timeSinceLastAnalysis < requiredCooldown && lastAnalysisTime > 0) {
      const remainingTime = Math.ceil((requiredCooldown - timeSinceLastAnalysis) / 1000);
      alert(`Please wait ${Math.ceil(remainingTime / 60)} more minutes before analyzing another image. This prevents API rate limiting.`);
      return;
    }

    if (!uploadedImgUrl) {
      alert('Please upload an image first');
      return;
    }

    setLoading(true);
    setLastAnalysisTime(now);

    try {
      const requestBody = {
        imageUrl: uploadedImgUrl,
        prompt: prompt,
        userGoals: "skin improvement",
        budget: budget // Send selected budget to backend
      };

      console.log('Sending request:', requestBody);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json();
      console.log('Response status:', res.status);
      console.log('Response data:', data);

      if (res.ok) {
        console.log('Analysis successful, redirecting to results page...');

        if (typeof window !== 'undefined') {
          sessionStorage.setItem('analysisResult', data.analysis);
          sessionStorage.setItem('imageUrl', data.imageUrl);
        }

        router.push(`/results?id=${data.uploadId}`);

      } else {
        console.error('API Error:', data);

        if (res.status === 429) {
          const waitMinutes = Math.ceil((data.retryAfter || 180) / 60);
          alert(`Rate limit exceeded. Please wait ${waitMinutes} minutes before trying again.\n\nTip: Use smaller images and wait longer between requests to avoid this.`);

          setCooldown(data.retryAfter || 180);

          if (cooldownIntervalRef.current) {
            clearInterval(cooldownIntervalRef.current);
          }

          cooldownIntervalRef.current = setInterval(() => {
            setCooldown(prev => {
              if (prev <= 1) {
                clearInterval(cooldownIntervalRef.current);
                cooldownIntervalRef.current = null;
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          alert(`Error: ${data.error}\n${data.message || ''}`);
        }
      }
    } catch (error) {
      console.error('Network Error:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (step === 2) {
      setStep(1);
      setBudget("");
    } else if (step === 3) {
      setStep(2);
      setUploadedImgUrl("");
    }
  };

  return (
    <div className="relative min-h-screen bg-white ">
    
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-[90vw] h-[80vw] blur-[200px]">
          <div className="w-full h-full bg-gradient-to-tr from-orange-200 via-orange-250 to-orange-200 rounded-full opacity-40" />
        </div>
        <div className="absolute bottom-0 right-0 h-[80vh] w-[60vw] bg-gradient-to-tl from-pink-200 via-pink-250 to-pink-100 blur-2xl opacity-20 rounded-full" />
      </div>


      
      <div className="text-[#4c4c4c] relative z-10">
        <h1 className={`text-4xl font-bold text-center pt-24 ${libreBaskerville.className}`}>
          Analyze & Improve Your Skin
        </h1>
        <p className={`text-center text-lg mt-2 ${libreBaskerville.className}`}>
          {step === 1 && "First, let's understand your budget preferences"}
          {step === 2 && "Now upload a clear photo of your face for analysis"}
          {step === 3 && "Review your image and start the skin analysis"}
        </p>
      </div>

      
      <div className="relative z-10 flex justify-center mt-8">
        <div className="flex items-center ">
          {[1, 2, 3].map((stepNumber) => (
            <div key={stepNumber} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${stepNumber <= step
                ? 'bg-orange-400 text-white'
                : 'bg-gray-200 text-gray-400'
                }`}>
                {stepNumber}
              </div>
              {stepNumber < 3 && (
                <div className={`w-10 h-1 ${stepNumber < step ? 'bg-orange-400' : 'bg-gray-200'
                  }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      
      <div className="relative z-10 mt-12">
        {step === 1 && (
          <div className="flex justify-center">
            <BudgetSelector
              onBudgetSelect={handleBudgetSelect}
              selectedBudget={budget}
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center space-y-6">
            <div className="flex justify-center">
              <DragDropUploader onSuccess={handleUpload} />
            </div>
            <button
              onClick={goBack}
              className="text-gray-600 hover:text-gray-800 underline"
            >
              ← Back to budget selection
            </button>
          </div>
        )}

        {step === 3 && uploadedImgUrl && (
          <div className="flex z-10  items-center justify-center space-x-6">
            <div className="max-w-md">
              <img
                src={uploadedImgUrl}
                alt="Uploaded face for analysis"
                className="max-w-full max-h-96 rounded-lg shadow-lg object-cover"
              />
            </div>

            <div className="flex flex-col items-center space-y-4">

              <div className="text-center">
                <p className="text-gray-600 mb-2">Budget: <span className="font-semibold text-orange-600">{budget}</span></p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading || cooldown > 0}
                className={`hover:scale-105 active:scale-95 font-bold py-2 px-6
    rounded-3xl  shadow-xl transition-all delay-100  ${loading || cooldown > 0
                    ? 'bg-orange-200 cursor-not-allowed'
                    : 'bg-gradient-to-tr from-orange-400 to-yellow-200 cursor-pointer'
                  } text-white shadow-lg`}
              >
                {loading ? 'Analyzing Your Skin...' :
                  cooldown > 0 ? `Wait ${Math.ceil(cooldown / 60)}m ${cooldown % 60}s` :
                    'Start Skin Analysis'}
              </button>

              <button
                onClick={goBack}
                className="text-gray-600 hover:text-gray-800 underline"
              >
                ← Change image
              </button>
            </div>

            {cooldown > 0 && (
              <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded max-w-md">
                <p className="text-sm">
                  <strong>Rate limit protection:</strong> Please wait {Math.ceil(cooldown / 60)} minutes and {cooldown % 60} seconds. This prevents hitting Google's API limits.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Questions;
