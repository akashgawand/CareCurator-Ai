"use client"
export const dynamic = 'force-dynamic'
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Libre_Baskerville } from "next/font/google";
import { Poppins } from 'next/font/google';
import {
  User,
  Target,
  Droplets,
  Sun,
  Eye,
  Sparkles,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  ShoppingCart,
  Star,
  Loader2,
  RefreshCw,
  Download,
  ArrowLeft,
  Clock,
  Award,
  Heart,
  Zap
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


const ICON_MAP = {
  'skin_type': User,
  'acne': AlertCircle,
  'pigmentation': Sun,
  'wrinkles': Eye,
  'texture': Sparkles,
  'hydration': Droplets,
  'pores': Target,
  'overall': CheckCircle
};

const getIconForCategory = (key) => {
  const matchedKey = Object.keys(ICON_MAP).find(mapKey =>
    key.toLowerCase().includes(mapKey)
  );
  return ICON_MAP[matchedKey] || Sparkles;
};

// Memoized ProductCard component with Code 1's beautiful design
const ProductCard = ({ product, index }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleImageLoad = () => setImageLoaded(true);
  const handleImageError = () => setImageError(true);

  return (
    <div className="group bg-white hover:bg-gradient-to-br hover:from-white hover:to-orange-50 rounded-2xl p-5 border border-gray-100 hover:border-orange-200 shadow-sm hover:shadow-lg transition-all duration-300 ease-out">
      <div className="flex gap-4">

        <div className="flex-shrink-0 relative">
          {product.image_url && !imageError ? (
            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100">
              <img
                src={product.image_url}
                alt={product.name}
                className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                loading="lazy"
                decoding="async"
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                </div>
              )}
            </div>
          ) : (
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-orange-100 to-yellow-100 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-orange-400" />
            </div>
          )}


          <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
            <Award className="w-3 h-3 text-white" />
          </div>
        </div>


        <div className="flex-1 min-w-0">

          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-gray-900 text-base line-clamp-2 leading-tight mb-1">
                {product.name}
              </h4>
              <p className="text-orange-600 font-semibold text-sm">
                {product.brand}
              </p>
            </div>


            <div className="text-right flex-shrink-0">
              <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-1">
                <p className="font-bold text-green-700 text-sm whitespace-nowrap">
                  {product.price_in_rupees || product.price_range || 'Check Price'}
                </p>
              </div>
            </div>
          </div>


          <p className="text-gray-600 text-sm mb-3 line-clamp-2 leading-relaxed">
            {product.description}
          </p>


          {product.key_ingredients && product.key_ingredients.length > 0 && (
            <div className="mb-3">
              <div className="flex flex-wrap gap-1.5">
                {product.key_ingredients.slice(0, 3).map((ingredient, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 text-xs bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full font-medium"
                  >
                    <Zap className="w-3 h-3" />
                    {ingredient}
                  </span>
                ))}
                {product.key_ingredients.length > 3 && (
                  <span className="text-xs text-gray-500 px-2 py-1">
                    +{product.key_ingredients.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}


        </div>
      </div>
    </div>
  );
};

const ResultsPage = () => {
  const [analysisData, setAnalysisData] = useState(null);
  const [fulldata, setFulldata] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('analysis');
  const [retryCount, setRetryCount] = useState(0); // Add retry counter

  const searchParams = useSearchParams();
  const router = useRouter();
  const uploadId = searchParams.get('id');

  // Using Code 2's working fetch logic
  useEffect(() => {
    const fetchAnalysisData = async () => {
      if (!uploadId) {
        router.push('/questions');
        return;
      }

      try {
        const res = await fetch(`/api/get-analysis?id=${uploadId}`);
        if (res.ok) {
          const data = await res.json();
          console.log(data);
          setFulldata(data);

          // Improved JSON parsing from Code 2
          try {

            const cleaned = data.analysisResult
              .replace(/```json/gi, "")
              .replace(/```/gi, "")
              .replace(/^json\s*/i, '')    // Remove 'json' at the beginning
              .replace(/\n\s*json\s*/gi, '') // Remove 'json' on new lines
              .trim();

            const parsed = JSON.parse(cleaned);
            setAnalysisData(parsed);

            // Auto-fetch recommendations with delay
            // setTimeout(() => {
            //   getProductRecommendations(parsed);
            // }, 1000);

          } catch (parseError) {
            console.error('Error parsing analysis data:', parseError);
            setAnalysisData(data.analysisResult);
          }
        } else {
          throw new Error('Analysis not found');
        }
      } catch (error) {
        console.error('Error fetching analysis:', error);
        router.push('/questions');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysisData();
  }, [uploadId, router]);

  // Enhanced recommendation logic with retry mechanism
  const getProductRecommendations = useCallback(async (analysisDataToUse = analysisData, isRetry = false) => {
    if (!analysisDataToUse) {
      console.log('No analysis data available');
      return;
    }

    setRecommendationLoading(true);

    try {
      // Add delay between retries to avoid rate limiting
      if (isRetry && retryCount > 0) {
        await new Promise(resolve => setTimeout(resolve, 2000 * retryCount));
      }

      const res = await fetch('/api/recommend-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          analysis: analysisDataToUse.analysisResult || analysisDataToUse.analysis || JSON.stringify(analysisDataToUse),
          userGoals: fulldata?.userGoals || analysisDataToUse.userGoals || "general skin improvement",
          budget: fulldata?.budget || analysisDataToUse.budget || "medium",
          uploadId: uploadId, // ✅ ADDED: Pass uploadId to save products to database
        }),
      });

      if (!res.ok) {
        const errorData = await res.text();

        // Handle specific error cases
        if (res.status === 502) {
          throw new Error('AI service is temporarily unavailable. Please try again in a moment.');
        } else if (res.status === 429) {
          const errorObj = JSON.parse(errorData);
          throw new Error(errorObj.error || 'Too many requests. Please wait before trying again.');
        } else {
          throw new Error(`HTTP ${res.status}: ${errorData}`);
        }
      }

      const data = await res.json();

      // Improved JSON parsing from Code 2
      try {
        let parsedRecommendations;

        if (typeof data.recommendations === 'string') {
          const cleanedJson = data.recommendations
            .replace(/```json/gi, "")
            .replace(/```/gi, "")
            .trim();

          parsedRecommendations = JSON.parse(cleanedJson);
        } else {
          parsedRecommendations = data.recommendations;
        }

        setRecommendations(parsedRecommendations);
        console.log('Product recommendations:', parsedRecommendations);
        setActiveTab('recommendations'); // Auto-switch to recommendations tab
        setRetryCount(0); // Reset retry count on success
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        console.error('Raw recommendations:', data.recommendations);
        setRecommendations({
          error: 'Failed to parse recommendations. Please try again.'
        });
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
      setRecommendations({
        error: error.message || 'Failed to get product recommendations. Please try again later.'
      });
    } finally {
      setRecommendationLoading(false);
    }
  }, [analysisData, fulldata, retryCount, uploadId]); // ✅ ADDED: uploadId to dependency array

  // Enhanced retry function
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    getProductRecommendations(analysisData, true);
  };

  // Code 1's beautiful analysis grid design
  const analysisGrid = useMemo(() => {
    if (!analysisData?.analysis) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Object.entries(analysisData.analysis).map(([key, value]) => {
          const IconComponent = getIconForCategory(key);

          return (
            <div key={key} className="bg-white hover:bg-gradient-to-br hover:from-white hover:to-orange-50 border border-gray-200 hover:border-orange-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 group">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-xl group-hover:from-orange-200 group-hover:to-yellow-200 transition-colors">
                  <IconComponent className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 capitalize">
                  {key.replace(/_/g, ' ')}
                </h3>
              </div>

              <div className="space-y-3">
                {typeof value === 'object' && value !== null ? (
                  Object.entries(value).map(([subKey, subValue]) => (
                    <div key={subKey} className="flex justify-between  p-2 rounded-lg ">
                      <span className="font-medium text-gray-600 capitalize text-sm">
                        {subKey.replace(/_/g, ' ')}
                      </span>
                      <span className="text-gray-800 font-bold text-sm  px-3  ">
                        {subValue}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-800 font-semibold text-base p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border">
                    {value}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }, [analysisData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-orange-200 border-t-orange-500 mx-auto"></div>
            <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing Your Skin</h2>
          <p className="text-gray-600 font-medium">Our AI is processing your results...</p>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center bg-white p-10 rounded-3xl shadow-xl border border-orange-200 max-w-md">
          <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-6" />
          <h1 className={`text-2xl font-bold text-gray-800 mb-4 ${libreBaskerville.className}`}>
            Analysis Not Found
          </h1>
          <p className="text-gray-600 mb-8">We couldn't find your skin analysis results.</p>
          <button
            onClick={() => router.push('/questions')}
            className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-8 py-4 rounded-xl font-semibold shadow-lg transition-all duration-200 flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-5 h-5" />
            Start New Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 ${poppins.className} overflow-y-auto`}>
      {/* Fixed scrollable header */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-orange-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {fulldata?.imageUrl && (
                <img
                  src={fulldata.imageUrl}
                  alt="Analyzed skin"
                  className="w-12 h-12 rounded-full object-cover border-2 border-orange-300 shadow-md"
                  loading="eager"
                />
              )}
              <div>
                <h1 className={`text-xl font-bold text-gray-800 ${libreBaskerville.className}`}>
                  Skin Analysis Results
                </h1>
                <p className="text-sm text-orange-600 font-medium">
                  AI-powered personalized recommendations
                </p>
              </div>
            </div>

            {/* Tab Navigation */}
            
            <div className="flex bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setActiveTab('analysis')}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${activeTab === 'analysis'
                  ? 'bg-white text-orange-600 shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
                  }`}
              >
                Analysis
              </button>
              <button
                onClick={() => setActiveTab('recommendations')}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${activeTab === 'recommendations'
                  ? 'bg-white text-orange-600 shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
                  }`}
              >
                Products
              </button>
              <button
                onClick={() => router.push(`/routine?id=${uploadId}`)}
                className="px-4 py-2 rounded-lg font-semibold text-sm text-gray-600 hover:text-gray-800 transition-all"
              >
                Routine
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Scrollable content container */}
      <div className="max-w-7xl mx-auto px-4 py-8 overflow-y-auto">
        {/* Tab Content */}
        {activeTab === 'analysis' && (
          <div className="space-y-8">
            {/* Summary Card */}
            <div className=" bg-gradient-to-br from-white via-orange-50 to-orange-200 rounded-3xl p-8 shadow-xl">
              <div className="flex items-start gap-6">
                <div className="p-4 bg-white/20 rounded-2xl">
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold mb-3 ${libreBaskerville.className}`}>
                    Your Skin Analysis Summary
                  </h2>
                  <p className="text-lg opacity-90 leading-relaxed">
                    {analysisData.summary || "Complete analysis of your skin condition with tailored skincare recommendations based on advanced AI assessment."}
                  </p>
                </div>
              </div>
            </div>


            <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
              <h3 className={`text-2xl font-bold text-gray-800 mb-8 ${libreBaskerville.className}`}>
                Detailed Assessment
              </h3>
              {analysisGrid}
            </div>
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-8">
            {recommendationLoading ? (
              <div className="text-center py-16 bg-white rounded-3xl shadow-lg">
                <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-6" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Getting Your Recommendations</h3>
                <p className="text-gray-600">Our AI is selecting the best products for your skin...</p>
                {retryCount > 0 && (
                  <p className="text-sm text-gray-500 mt-2">Retry attempt {retryCount}</p>
                )}
              </div>
            ) : recommendations?.error ? (
              <div className="text-center py-16 bg-white rounded-3xl shadow-lg border border-red-200">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-red-600 mb-4">Unable to Load Recommendations</h3>
                <p className="text-red-600 mb-2">{recommendations.error}</p>
                {retryCount > 0 && (
                  <p className="text-sm text-gray-500 mb-6">Attempts made: {retryCount}</p>
                )}
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={handleRetry}
                    disabled={recommendationLoading}
                    className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-semibold flex items-center gap-2"
                  >
                    <RefreshCw className={`w-5 h-5 ${recommendationLoading ? 'animate-spin' : ''}`} />
                    Try Again
                  </button>
                  <button
                    onClick={() => {
                      setRecommendations(null);
                      setRetryCount(0);
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-3 rounded-xl font-semibold flex items-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                  </button>
                </div>
              </div>
            ) : recommendations ? (
              <div className="space-y-8">
                {/* Routine Tips */}
                {recommendations.routine_tips && recommendations.routine_tips.length > 0 && (
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-3xl p-8 shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                      <Sparkles className="w-8 h-8" />
                      <h3 className={`text-2xl font-bold ${libreBaskerville.className}`}>
                        Expert Skincare Tips
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendations.routine_tips.map((tip, index) => (
                        <div key={index} className="flex items-start gap-3 bg-white/10 rounded-xl p-4">
                          <Star className="w-5 h-5 mt-0.5 flex-shrink-0" />
                          <p className="text-sm font-medium">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Product Recommendations */}
                {recommendations.recommendations?.map((category, categoryIndex) => (
                  <div key={categoryIndex} className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-gradient-to-br from-orange-100 to-pink-100 rounded-xl">
                        <ShoppingCart className="w-6 h-6 text-orange-600" />
                      </div>
                      <h3 className={`text-2xl font-bold text-gray-800 capitalize ${libreBaskerville.className}`}>
                        {category.skin_issue} Solutions
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {category.products?.map((product, productIndex) => (
                        <ProductCard
                          key={`${categoryIndex}-${productIndex}`}
                          product={product}
                          index={productIndex}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl shadow-lg">
                <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-gray-800 mb-4">Ready for Product Recommendations?</h3>
                <p className="text-gray-600 mb-8">Get personalized skincare products based on your analysis</p>
                <button
                  onClick={() => getProductRecommendations()}
                  className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-8 py-4 rounded-xl font-semibold flex items-center gap-2 mx-auto shadow-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  Get My Recommendations
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mt-12 pb-8">
          <button
            onClick={() => router.push('/questions')}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-4 rounded-xl font-semibold shadow-lg transition-all duration-200 flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            New Analysis
          </button>

          {recommendations && !recommendations.error && (
            <button
              onClick={handleRetry}
              disabled={recommendationLoading}
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 disabled:opacity-50 text-white px-8 py-4 rounded-xl font-semibold shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <RefreshCw className={`w-5 h-5 ${recommendationLoading ? 'animate-spin' : ''}`} />
              Refresh Products
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-8 py-4 rounded-xl font-semibold shadow-lg transition-all duration-200 flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Save Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
