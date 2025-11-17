import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { App } from "antd";
import createIcon from "../assets/Create.svg";
import { ratingApi } from "../components/api";

export default function PricingRules() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [pricingRules, setPricingRules] = useState([]);
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch both APIs in parallel
      const [rulesResponse, resourcesResponse] = await Promise.all([
        ratingApi.get("/pricing/plan-metric-rates/"),
        ratingApi.get("/pricing/resources/")
      ]);

      // Handle both array and paginated object responses
      const rulesData = Array.isArray(rulesResponse.data) 
        ? rulesResponse.data 
        : rulesResponse.data?.results || [];
      
      const resourcesData = Array.isArray(resourcesResponse.data)
        ? resourcesResponse.data
        : resourcesResponse.data?.results || [];

      setResources(resourcesData);
      setPricingRules(rulesData);
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || "Failed to load pricing rules";
      setError(errorMessage);
      message.error("Failed to load pricing rules: " + errorMessage);
      // Set to empty arrays on error to prevent map errors
      setPricingRules([]);
      setResources([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get resource name by ID
  const getResourceName = (resourceId) => {
    const resource = resources.find(r => r.id === resourceId);
    return resource?.name || "Unknown";
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  // Helper function to format price
  const formatPrice = (ratePerUnit, unit) => {
    const rate = parseFloat(ratePerUnit);
    return `${rate.toFixed(8)} / ${unit}`;
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-hidden">
        <div className="p-3 h-full">
          <div className="bg-white rounded-2xl overflow-hidden h-[78vh] flex flex-col shadow-lg">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading pricing rules...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full overflow-hidden">
        <div className="p-3 h-full">
          <div className="bg-white rounded-2xl overflow-hidden h-[78vh] flex flex-col shadow-lg">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-red-600 bg-red-50 rounded-lg p-6">
                <p className="mb-4">{error}</p>
                <button
                  onClick={fetchData}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden">
      <div className="p-3 h-full">
        {/* Main Card - Uniform styling: rounded-2xl (16px) */}
        <div className="bg-white rounded-2xl overflow-hidden h-[78vh] flex flex-col shadow-lg">
          
          {/* Header - Uniform padding and heading size */}
          <div className="px-8 py-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h1 className="text-xl font-semibold text-primary">
                Pricing Rules
              </h1>
              <div className="flex items-center gap-3">
                <button 
                  className="bg-transparent hover:bg-gray-100 border-0 cursor-pointer p-1.5 rounded-lg transition-colors"
                  onClick={() => navigate("/rating/pricing-rules/create")}
                  title="Create new pricing rule"
                >
                  <img src={createIcon} alt="Create" className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Table Header */}
          <div className="px-14 py-2">
            <div className="grid grid-cols-[1.5fr_1.5fr_2fr_1fr_1fr] gap-0.1 px-6">
              <div className="font-semibold text-sm text-primary">Resource</div>
              <div className="font-semibold text-sm text-primary">Name</div>
              <div className="font-semibold text-sm text-primary">Price</div>
              <div className="font-semibold text-sm text-primary">Start date</div>
              <div className="font-semibold text-sm text-primary">End date</div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="px-12 pb-3 max-h-[400px] flex-1 overflow-y-scroll custom-scrollbar">
            {pricingRules.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No pricing rules found</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {pricingRules.map((rule) => (
                  <div 
                    key={rule.id} 
                    className="grid grid-cols-[1.5fr_1.5fr_2fr_1fr_1fr] gap-3.5 py-3 px-8 bg-[#eae8e8] hover:bg-[#e0dede] rounded-xl items-center transition-colors"
                  >
                    <div className="text-sm flex items-center">
                      <span className="text-neutral-dark">
                        {getResourceName(rule.resource)}
                      </span>
                    </div>
                    <div className="text-sm flex items-center">
                      <span className="font-semibold text-primary">
                        {rule.metric_name}
                      </span>
                    </div>
                    <div className="text-sm flex items-center">
                      <span className="text-neutral-dark font-mono">
                        {formatPrice(rule.rate_per_unit, rule.unit)}
                      </span>
                    </div>
                    <div className="text-sm flex items-center">
                      <span className="text-neutral-dark">{formatDate(rule.start_date)}</span>
                    </div>
                    <div className="text-sm flex items-center">
                      <span className="text-neutral-dark">{formatDate(rule.end_date)}</span>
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
