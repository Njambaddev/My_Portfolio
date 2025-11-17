import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback, useRef } from "react";
import viewIcon from "../assets/View.svg";
import api from "../components/api";
import { message } from "antd";

// Cache key for journals
const JOURNALS_CACHE_KEY = 'journals_cache';
const CACHE_DURATION = 60000; // 1 minute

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

// Helper function to map source/destination codes to readable names
const mapSourceDestination = (code) => {
  const mapping = {
    tr: "Transaction",
    iv: "Invoice",
    cc: "Client Credit",
    pg: "Payment Gateway",
    rf: "Refund",
  };
  return mapping[code] || code;
};

// Helper function to format client credit info
const formatClientCredit = (journal) => {
  if (journal.client_credit_left) {
    const amount = parseFloat(journal.client_credit_left);
    const sign = amount >= 0 ? "+" : "";
    return `${sign}${amount.toFixed(2)} ${journal.client_credit_left_currency}`;
  }
  return "N/A";
};

// Helper function to format transaction/invoice info
const formatTransaction = (journal) => {
  if (journal.invoice_id) {
    return `Invoice ${journal.invoice_id}`;
  } else if (journal.transaction_id) {
    return `Transaction ${journal.transaction_id}`;
  }
  return "N/A";
};

export default function Journals() {
  const navigate = useNavigate();
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const abortControllerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const cacheLoadedRef = useRef(false);

  const fetchJournals = useCallback(async (isInitialLoad = false) => {
    try {
      // Load from cache immediately on initial load
      if (isInitialLoad && !cacheLoadedRef.current) {
        const cached = localStorage.getItem(JOURNALS_CACHE_KEY);
        if (cached) {
          const { data: cachedData, timestamp } = JSON.parse(cached);
          const age = Date.now() - timestamp;
          
          if (age < CACHE_DURATION) {
            setJournals(cachedData);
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
      
      const response = await api.get("/billing/journals", {
        signal: abortControllerRef.current.signal
      });
      
      const journalsData = response.data || [];
      setJournals(journalsData);
      
      // Cache the data
      localStorage.setItem(JOURNALS_CACHE_KEY, JSON.stringify({
        data: journalsData,
        timestamp: Date.now()
      }));
    } catch (error) {
      // Ignore abort errors
      if (error.name === 'AbortError' || error.name === 'CanceledError') {
        return;
      }
      
      if (isInitialLoad) {
        message.error("Failed to load journals: " + (error.message || "Unknown error"));
      }
      setJournals([]); // Show empty state on error
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch journals from API
  useEffect(() => {
    // Initial fetch
    fetchJournals(true);
    
    // Set up polling every 15 seconds
    pollingIntervalRef.current = setInterval(() => {
      fetchJournals(false);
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
  }, [fetchJournals]);

  const handleView = (journalId) => {
    navigate(`/billing/journals/view/${journalId}`);
  };


  return (
    <div className="h-full overflow-hidden">
      <div className="p-3 h-full">
        {/* Main Card */}
        <div className="bg-white rounded-2xl overflow-hidden h-[70vh] flex flex-col shadow-lg">
          
          {/* Header */}
          <div className="px-8 py-3">
            <h1 className="text-xl font-semibold mb-2 text-primary">Journals</h1>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          {/* Table Content */}
          <div className="px-8 py-4 flex-1 overflow-y-scroll custom-scrollbar min-h-0">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading journals...</p>
                </div>
              </div>
            ) : journals.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-600">No journals found</p>
              </div>
            ) : (
            <table className="w-full">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr className="border-b-2 border-gray-200">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Client Credits</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Transactions</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Source</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-primary">Destination</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-primary w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {journals.map((journal) => (
                    <tr
                      key={journal.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {formatDate(journal.date_added)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                        {formatClientCredit(journal)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatTransaction(journal)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <span className="inline-flex items-center">
                          {mapSourceDestination(journal.source)}
                          {journal.partial && (
                            <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                              Partial
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {mapSourceDestination(journal.destination)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleView(journal.id)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View"
                          >
                            <img src={viewIcon} alt="View" className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

