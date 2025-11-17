import { useState, useEffect } from "react";
import { Switch, App } from "antd";
import { useNavigate } from "react-router-dom";
import api from "../components/api";
import ipayLogo from "../assets/Ipay.svg";

export default function PaymentGateway() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [gateways, setGateways] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGateways();
  }, []);

  const fetchGateways = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get("/payment/gateways/");
      setGateways(response.data || []);
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || "Failed to load payment gateways";
      setError(errorMessage);
      message.error("Failed to load payment gateways: " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle function commented out - toggle is visual only, doesn't update backend
  // const handleToggleEnabled = async (gatewayId, currentStatus) => {
  //   try {
  //     const newStatus = !currentStatus;
  //     
  //     // Find the full gateway object
  //     const gateway = gateways.find(g => g.id === gatewayId);
  //     if (!gateway) {
  //       throw new Error("Gateway not found");
  //     }
  //     
  //     // Optimistic update
  //     setGateways(prev => prev.map(g => 
  //       g.id === gatewayId ? { ...g, enabled: newStatus } : g
  //     ));
  //     
  //     // API call to update - send all fields with updated enabled status
  //     const payload = {
  //       name: gateway.name,
  //       enabled: newStatus,
  //       recurring_payments_enabled: gateway.recurring_payments_enabled,
  //       visible_to_user: gateway.visible_to_user,
  //       instructions: gateway.instructions,
  //       fixed_fee: gateway.fixed_fee,
  //       percent_fee: gateway.percent_fee,
  //       module_path: gateway.module_path,
  //       module_settings: gateway.module_settings,
  //       display_name: gateway.display_name,
  //       enable_subscriptions: gateway.enable_subscriptions
  //     };
  //     
  //     await api.patch(`/payment/gateways/${gatewayId}/`, payload);
  //     
  //     message.success(`Gateway ${newStatus ? 'enabled' : 'disabled'} successfully`);
  //   } catch (err) {
  //     const errorMsg = err.response?.data?.detail || err.response?.data?.message || err.message || "Failed to update gateway status";
  //     message.error(errorMsg);
  //     
  //     // Revert on error
  //     fetchGateways();
  //   }
  // };

  const formatCurrency = (amount, currency = "KES") => {
    return `${currency} ${parseFloat(amount || 0).toFixed(2)}`;
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-hidden">
        <div className="p-3 h-full">
          <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
            <div className="flex items-center justify-between px-8 py-4 border-b border-gray-200">
              <h1 className="text-xl font-semibold text-primary">Payment Gateway</h1>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading payment gateways...</p>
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
          <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
            <div className="flex items-center justify-between px-8 py-4 border-b border-gray-200">
              <h1 className="text-xl font-semibold text-primary">Payment Gateway</h1>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-red-600 bg-red-50 rounded-lg p-6">
                <p className="mb-4">{error}</p>
                <button
                  onClick={fetchGateways}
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
        {/* White Card Container - Uniform rounded-2xl (16px) */}
        <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-4 border-b border-gray-200">
            <h1 className="text-xl font-semibold text-primary">
              Payment Gateway
            </h1>
          </div>

          {/* Gateway List */}
          <div className="p-3 min-h-[30vh] flex-1">
            {gateways.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No payment gateways configured</p>
              </div>
            ) : (
              <div className="space-y-2">
                {gateways.map((gateway) => (
                  <div
                    key={gateway.id}
                    onClick={() => navigate(`/billing/payment-gateway/edit/${gateway.id}`)}
                    className="bg-neutral-light rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:bg-gray-200 transition-colors"
                  >
                    {/* Left side - Logo and Name */}
                    <div className="flex items-center gap-6">
                      <img 
                        src={ipayLogo}
                        alt={gateway.display_name || gateway.name}
                        className="h-12 w-20"
                      />
                      <h2 className="text-xl font-semibold text-primary">
                        {gateway.display_name || gateway.name}
                      </h2>
                    </div>

                    {/* Right side - Gateway Details */}
                    <div className="flex items-center gap-12">
                      <div 
                        className="flex items-center gap-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-sm text-neutral-dark">Enabled:</span>
                        {/* Toggle is visual only - not connected to any functionality */}
                        <Switch 
                          checked={gateway.enabled}
                          onChange={() => {
                            // Visual toggle only - no backend update
                            setGateways(prev => prev.map(g => 
                              g.id === gateway.id ? { ...g, enabled: !g.enabled } : g
                            ));
                          }}
                        />
                      </div>
                      
                      <div className="text-sm">
                        <span className="text-neutral-dark">Show to user: </span>
                        <span className="font-semibold text-primary">
                          {gateway.visible_to_user ? "Yes" : "No"}
                        </span>
                      </div>
                      
                      <div className="text-sm">
                        <span className="text-neutral-dark">Fixed fee: </span>
                        <span className="font-semibold text-primary">
                          {formatCurrency(gateway.fixed_fee, "KES")}
                        </span>
                      </div>
                      
                      <div className="text-sm">
                        <span className="text-neutral-dark">Percent fee: </span>
                        <span className="font-semibold text-primary">
                          {gateway.percent_fee || "0.00"}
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

