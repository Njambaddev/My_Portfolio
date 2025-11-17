// src/pages/OpenStackPlans.jsx - WITH REAL API
import { useState, useEffect, useCallback, useRef } from "react";
import { Button, message } from "antd";
import { useNavigate } from "react-router-dom";
import settingsIcon from "../assets/Settings.svg";
import { ratingApi } from "../components/api";

// Cache key for plans
const PLANS_CACHE_KEY = 'pricing_plans_cache';
const CACHE_DURATION = 60000; // 1 minute

export default function OpenStackPlans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pricingRules, setPricingRules] = useState([]);
  const abortControllerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const cacheLoadedRef = useRef(false);

  const fetchPlans = useCallback(async (isInitialLoad = false) => {
    try {
      // Load from cache immediately on initial load
      if (isInitialLoad && !cacheLoadedRef.current) {
        const cached = localStorage.getItem(PLANS_CACHE_KEY);
        if (cached) {
          const { data: cachedData, timestamp } = JSON.parse(cached);
          const age = Date.now() - timestamp;
          
          if (age < CACHE_DURATION) {
            setPlans(cachedData.plans || cachedData);
            setPricingRules(cachedData.rules || []);
            setLoading(false);
            cacheLoadedRef.current = true;
          }
        }
      }
      
      // Cancel previous request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      abortControllerRef.current = new AbortController();
      
      // Only show loading if no cached data was loaded
      if (isInitialLoad && !cacheLoadedRef.current) {
        setLoading(true);
      }
      
      // Fetch both plans and pricing rules in parallel
      const [plansResponse, rulesResponse] = await Promise.all([
        ratingApi.get("/pricing/pricing-plans/", {
          signal: abortControllerRef.current.signal
        }),
        ratingApi.get("/pricing/plan-metric-rates/", {
          signal: abortControllerRef.current.signal
        })
      ]);
      
      // Handle both array and object responses
      const plansData = Array.isArray(plansResponse.data) 
        ? plansResponse.data 
        : plansResponse.data.results || plansResponse.data.plans || [];
      
      const rulesData = Array.isArray(rulesResponse.data)
        ? rulesResponse.data
        : rulesResponse.data.results || [];
      
      setPlans(plansData);
      setPricingRules(rulesData);
      
      // Cache the data
      localStorage.setItem(PLANS_CACHE_KEY, JSON.stringify({
        plans: plansData,
        rules: rulesData,
        timestamp: Date.now()
      }));
    } catch (error) {
      // Ignore abort errors
      if (error.name === 'AbortError' || error.name === 'CanceledError') {
        return;
      }
      
      if (isInitialLoad) {
        message.error("Failed to load pricing plans: " + (error.message || "Unknown error"));
      }
      setPlans([]);
      setPricingRules([]);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }, []);

  // Helper function to count pricing rules for a specific plan
  const getPricingRulesCount = useCallback((planId) => {
    return pricingRules.filter(rule => rule.pricing_plan === planId).length;
  }, [pricingRules]);

  useEffect(() => {
    // Initial fetch
    fetchPlans(true);
    
    // Set up polling every 15 seconds
    pollingIntervalRef.current = setInterval(() => {
      fetchPlans(false);
    }, 15000);
    
    // Cleanup
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [fetchPlans]);

  return (
    <div className="h-full overflow-hidden">
      {/* Main Content */}
      <div className="p-3 h-full">
        {/* White Card Container - Uniform rounded-2xl (16px) */}
        <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
          {/* Header with Icon and Add Button */}
          <div className="flex items-center justify-between px-8 py-2 border-b">
            <div className="flex items-center gap-3">
              <img src={settingsIcon} alt="Settings" className="w-6 h-6" />
              <h1 className="text-xl font-semibold text-primary">Pricing Plans</h1>
            </div>
            <Button
              type="primary"
              size="large"
              onClick={() => navigate("/rating/create")}
              className="bg-accent hover:bg-accent/90 border-accent text-white font-semibold h-8 px-10 rounded-[10px]"
            >
              Add
            </Button>
          </div>

          {/* Plans List */}
          <div className="p-3 min-h-[70vh] flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading pricing plans...</p>
                </div>
              </div>
            ) : plans.length === 0 ? (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-600">No pricing plans found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {plans.map((plan, index) => (
                  <div
                    key={plan.id || index}
                    className="bg-neutral-light rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition-shadow"
                  >
                    {/* Plan Name and Badge - Uniform heading size */}
                    <div className="flex items-center gap-4">
                      <h2 className="text-base font-semibold text-primary">
                        {plan.name || "Unnamed Plan"}
                      </h2>
                      {(plan.is_default || plan.isDefault) && (
                        <span className="px-4 py-1 rounded-full text-sm font-medium bg-neutral-medium text-white ml-28">
                          Default
                        </span>
                      )}
                    </div>

                    {/* Plan Stats */}
                    <div className="flex items-center gap-12">
                      <div className="text-sm">
                        <span className="text-neutral-dark">Services count: </span>
                        <span className="font-semibold text-primary">
                          {plan.services_count || plan.servicesCount || 0}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-neutral-dark">
                          Pricing rules count:{" "}
                        </span>
                        <span className="font-semibold text-primary">
                          {getPricingRulesCount(plan.id)}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-neutral-dark">Currency: </span>
                        <span className="font-semibold text-primary">
                          {plan.currency || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
