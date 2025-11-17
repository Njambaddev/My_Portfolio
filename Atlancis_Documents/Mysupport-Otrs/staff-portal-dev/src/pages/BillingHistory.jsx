import { useState, useEffect, useCallback, useMemo, memo, useRef } from "react";
import { Input, message } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { ratingApi } from "../components/api";

// Cache key for billing data
const BILLING_CACHE_KEY = 'billing_history_cache';
const CACHE_DURATION = 60000; // 1 minute

// Custom hook for auto-refreshing API data with smart polling and caching
const useBillingData = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const cacheLoadedRef = useRef(false);

  const fetchBillingData = useCallback(async (isInitialLoad = false) => {
    try {
      // Load from cache immediately on initial load for instant display
      if (isInitialLoad && !cacheLoadedRef.current) {
        const cached = localStorage.getItem(BILLING_CACHE_KEY);
        if (cached) {
          const { data: cachedData, timestamp } = JSON.parse(cached);
          const age = Date.now() - timestamp;
          
          // Use cached data if less than cache duration old
          if (age < CACHE_DURATION) {
            setData(cachedData);
            setIsLoading(false);
            cacheLoadedRef.current = true;
            // Continue to fetch fresh data in background
          }
        }
      }
      
      // Cancel previous request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Create new abort controller
      abortControllerRef.current = new AbortController();
      
      // Only show loading if no cached data was loaded
      if (isInitialLoad && !cacheLoadedRef.current) {
        setIsLoading(true);
      }
      setError(null);
      
      const response = await ratingApi.get("/billing-overview/all/", {
        signal: abortControllerRef.current.signal
      });
      
      // Handle different API response structures
      let rawData = [];
      
      // New structure: Array of projects, each with resources array
      if (Array.isArray(response.data) && response.data.length > 0 && response.data[0].resources) {
        // Flatten all resources from all projects into a single array
        // Attach the project's user info to each resource
        rawData = response.data.flatMap(project => 
          (project.resources || []).map(resource => ({
            ...resource,
            user: project.user // Attach user from project to each resource
          }))
        );
      }
      // Old structure: response.data.resources or response.data.summaries
      else if (response.data.resources) {
        rawData = response.data.resources;
      } else if (response.data.summaries) {
        rawData = response.data.summaries;
      } else if (Array.isArray(response.data)) {
        rawData = response.data;
      }
      
      if (Array.isArray(rawData)) {
        const grouped = groupBillingData(rawData);
        const transformedData = {
          ...grouped,
          period_start: response.data.period_start,
          period_end: response.data.period_end,
          total_cost: response.data.total_cost,
          project_total_cost: response.data.project_total_cost
        };
        
        setData(transformedData);
        
        // Cache the data for next visit
        localStorage.setItem(BILLING_CACHE_KEY, JSON.stringify({
          data: transformedData,
          timestamp: Date.now()
        }));
      } else {
        setData(rawData);
        
        // Cache the data for next visit
        localStorage.setItem(BILLING_CACHE_KEY, JSON.stringify({
          data: rawData,
          timestamp: Date.now()
        }));
      }
    } catch (err) {
      // Ignore abort errors
      if (err.name === 'AbortError' || err.name === 'CanceledError') {
        return;
      }
      
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
      // Only show error message on initial load
      if (isInitialLoad) {
        message.error("Failed to load billing history: " + errorMessage);
      }
    } finally {
      if (isInitialLoad) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    // Initial fetch
    fetchBillingData(true);
    
    // Set up polling every 15 seconds for real-time updates
    pollingIntervalRef.current = setInterval(() => {
      fetchBillingData(false);
    }, 15000);
    
    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [fetchBillingData]);

  return { data, isLoading, error };
};
const groupBillingData = (rawData) => {
  const grouped = {
    instances: [],
    images: [],
    snapshots: [],
    volumes: [],
    backups: []
  };
  
  rawData.forEach(item => {
    const resourceType = item.resource_type?.toLowerCase();
    
    // Extract username from nested user object, with fallbacks
    let username = "N/A";
    if (item.user && typeof item.user === 'object') {
      // New nested structure
      username = item.user.username || item.user.email || "N/A";
    } else if (item.username) {
      // Old flat structure (backward compatibility)
      username = item.username;
    } else if (item.user && typeof item.user === 'string') {
      // If user is just a string
      username = item.user;
    }
    
    // Transform metrics to normalize field names
    const normalizedMetrics = (item.metrics || []).map(metric => ({
      name: metric.metric_name || metric.name,
      cost: metric.total_cost || metric.cost || 0
    }));
    
    const transformedItem = {
      id: item.id || item.volume_id || item.instance_id || item.image_id,
      name: item.resource_name || item.name || "N/A",
      username: username,
      region: item.region || item.availability_zone,
      billing_from: item.billing_from || item.start_time || item.start_date,
      billing_to: item.billing_to || item.last_updated || item.end_date,
      total_cost: item.total_cost || item.totalCost || 0,
      metrics: normalizedMetrics,
      project_id: item.project_id
    };
    
    const typeMap = {
      'instance': 'instances',
      'image': 'images',
      'snapshot': 'snapshots',
      'volume': 'volumes',
      'backup': 'backups'
    };
    
    if (typeMap[resourceType]) {
      grouped[typeMap[resourceType]].push(transformedItem);
    }
  });
  
  return grouped;
};

const extractErrorMessage = (err) => {
  if (err.response?.data) {
    const errorData = err.response.data;
    if (typeof errorData === 'string') return errorData;
    if (errorData.detail) return errorData.detail;
    if (errorData.message) return errorData.message;
    if (errorData.error) return errorData.error;
  }
  return err.message || "Failed to load billing history";
};

  const formatCurrency = (amount) => {
    return `KES ${parseFloat(amount || 0).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return dateString;
    }
  };

// Filter function for search
const filterItems = (items, searchTerm) => {
  if (!searchTerm) return items;
  
  const lowerSearch = searchTerm.toLowerCase();
  return items.filter(item => {
    const name = (item.name || "").toLowerCase();
    const username = (item.username || "").toLowerCase();
    const projectId = (item.project_id || "").toLowerCase();
    
    return name.includes(lowerSearch) || 
           username.includes(lowerSearch) || 
           projectId.includes(lowerSearch);
  });
};
const BillingTableRow = memo(({ 
  item, 
  isExpanded, 
  onToggle 
}) => {
              const itemId = item.id || item.name;
              
              return (
                <>
                  <tr
        onClick={onToggle}
                    className={`cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      isExpanded ? "bg-gray-50" : ""
                    }`}
                  >
        <td className="px-4 py-3 text-sm text-gray-600">{item.username}</td>
        <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">Total</td>
        <td className="px-4 py-3 text-sm text-gray-600">NBO</td>
        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.billing_from)}</td>
        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.billing_to)}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
          {formatCurrency(item.total_cost)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block text-gray-400 text-xs transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      >
                        ▼
                      </span>
                    </td>
                  </tr>
      {isExpanded && item.metrics?.length > 0 && item.metrics.map((metric, idx) => (
                      <tr key={`${itemId}-metric-${idx}`} className="bg-gray-50 border-b border-gray-100">
          <td className="px-4 py-2 text-sm text-gray-600">{item.username}</td>
                        <td className="px-4 py-2"></td>
          <td className="px-4 py-2 text-sm text-gray-600">{metric.name}</td>
                        <td className="px-4 py-2"></td>
                        <td className="px-4 py-2"></td>
                        <td className="px-4 py-2"></td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right font-medium">
            {formatCurrency(metric.cost)}
                        </td>
                        <td className="px-4 py-2"></td>
                      </tr>
                    ))}
                </>
  );
});

BillingTableRow.displayName = "BillingTableRow";

// Loading state component
const LoadingState = memo(({ name }) => (
  <div className="p-8 text-center text-gray-600">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
    Loading {name.toLowerCase()}...
  </div>
));

LoadingState.displayName = "LoadingState";

// Error state component
const ErrorState = memo(({ error }) => (
  <div className="p-8 text-center text-red-600 bg-red-50 rounded-lg">
    {error}
  </div>
));

ErrorState.displayName = "ErrorState";

// Empty state component
const EmptyState = memo(({ name }) => (
  <div className="p-8 text-center text-gray-600">
    <p className="mb-2">No {name.toLowerCase()} found.</p>
  </div>
));

EmptyState.displayName = "EmptyState";

// Billing table component
const BillingTable = memo(({ 
  data, 
  isLoading, 
  error, 
  name,
  expandedItems,
  onToggleItem 
}) => {
  if (isLoading) return <LoadingState name={name} />;
  if (error) return <ErrorState error={error} />;
  if (!data || data.length === 0) return <EmptyState name={name} />;
  return (
    <div className="overflow-x-auto overflow-y-scroll custom-scrollbar max-h-[400px] border border-gray-200 rounded-lg">
      <table className="w-full min-w-[1000px]">
        <thead className="bg-gray-50 sticky top-0 z-10">
          <tr className="border-b-2 border-gray-200">
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Customer</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Name</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Metrics</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Region</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Billing From</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-[#262563]">Billing To</th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-[#262563]">Price</th>
            <th className="px-4 py-3 text-center w-10"></th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const itemId = item.id || item.name;
            return (
              <BillingTableRow
                key={itemId}
                item={item}
                isExpanded={expandedItems[itemId]}
                onToggle={() => onToggleItem(itemId)}
              />
              );
            })}
          </tbody>
        </table>
      </div>
    );
});

BillingTable.displayName = "BillingTable";

// Section header component
const SectionHeader = memo(({ 
  name, 
  count,
  isExpanded, 
  onToggle 
}) => (
  <div
    onClick={onToggle}
    className={`flex items-center justify-between px-6 py-3 bg-gray-100 rounded-xl cursor-pointer hover:bg-gray-150 transition-colors ${
      isExpanded ? "bg-gray-200 rounded-b-none" : ""
    }`}
  >
    <span className="font-semibold text-sm text-gray-700">
      {name} {count > 0 && <span className="text-gray-500 font-normal">({count})</span>}
    </span>
    <span
      className={`text-gray-400 text-xs transition-transform ${
        isExpanded ? "rotate-180" : ""
      }`}
    >
      ▼
    </span>
  </div>
));

SectionHeader.displayName = "SectionHeader";

export default function BillingHistory() {
  const [expandedSection, setExpandedSection] = useState(null);
  const [expandedItems, setExpandedItems] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch billing data
  const { data: apiData, isLoading, error } = useBillingData();

  // Memoize sections with filtering
  const sections = useMemo(() => {
    if (!apiData) return [];
    
    return [
      { 
        id: "instance", 
        name: "INSTANCE", 
        data: filterItems(apiData.instances || [], searchTerm),
        rawData: apiData.instances || [],
        isLoading,
        error
      },
      { 
        id: "image", 
        name: "IMAGE", 
        data: filterItems(apiData.images || [], searchTerm),
        rawData: apiData.images || [],
        isLoading,
        error
      },
      { 
        id: "snapshot", 
        name: "VOLUME SNAPSHOT", 
        data: filterItems(apiData.snapshots || [], searchTerm),
        rawData: apiData.snapshots || [],
        isLoading,
        error
      },
      { 
        id: "volume", 
        name: "VOLUME", 
        data: filterItems(apiData.volumes || [], searchTerm),
        rawData: apiData.volumes || [],
        isLoading,
        error
      },
      { 
        id: "backup", 
        name: "VOLUME BACKUP", 
        data: filterItems(apiData.backups || [], searchTerm),
        rawData: apiData.backups || [],
        isLoading,
        error
      },
    ];
  }, [apiData, searchTerm, isLoading, error]);

  // Toggle callbacks
  const toggleSection = useCallback((sectionId) => {
    setExpandedSection((current) => (current === sectionId ? null : sectionId));
  }, []);

  const toggleItem = useCallback((itemId) => {
    setExpandedItems((current) => ({
      ...current,
      [itemId]: !current[itemId],
    }));
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  return (
    <div className="h-full overflow-hidden">
      <div className="p-3 h-full">
        <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
          {/* Header */}
          <div className="px-8 py-3">
            <h1 className="text-xl font-semibold mb-2 text-primary">Billing History</h1>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          {/* Content - Scrollable */}
          <div className="flex-1 overflow-y-scroll custom-scrollbar min-h-0 max-h-[calc(100vh-200px)]">
            {/* Search Bar */}
            <div className="mx-8 mt-4 mb-4 flex justify-end items-center gap-4 bg-gray-50 p-4 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-700">Search:</span>
                <Input
                  placeholder="Filter by name, username, or project ID..."
                  prefix={<SearchOutlined className="text-gray-400" />}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  allowClear
                  className="w-[350px]"
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    padding: '4px 12px'
                  }}
                />
              </div>
            </div>

            {/* Collapsible Sections */}
            <div className="mx-8 mb-8 space-y-3 pb-4">
              {sections.map((section) => (
                <div key={section.id}>
                  <SectionHeader
                    name={section.name}
                    count={section.data.length}
                    isExpanded={expandedSection === section.id}
                    onToggle={() => toggleSection(section.id)}
                  />

                  {expandedSection === section.id && (
                    <div className="bg-white overflow-hidden">
                      <BillingTable
                        data={section.data}
                        isLoading={section.isLoading}
                        error={section.error}
                        name={section.name}
                        expandedItems={expandedItems}
                        onToggleItem={toggleItem}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
