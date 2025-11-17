import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input, Checkbox, Button, App } from "antd";
import { StyledInput } from "../components/StyledFormComponents";
import api from "../components/api";

const { TextArea } = Input;

export default function EditPaymentGateway() {
  const navigate = useNavigate();
  const { gatewayId } = useParams();
  const { message } = App.useApp();

  const [formData, setFormData] = useState({
    name: "",
    enabled: false,
    recurring_payments_enabled: false,
    visible_to_user: false,
    instructions: "",
    fixed_fee: "0.00",
    percent_fee: "0.00",
    module_path: "",
    module_settings: "",
    display_name: "",
    enable_subscriptions: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (gatewayId) {
      fetchGatewayDetails();
    }
  }, [gatewayId]);

  const fetchGatewayDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get(`/payment/gateways/${gatewayId}/`);
      
      // Map API response to form data
      const gateway = response.data;
      setFormData({
        name: gateway.name || "",
        enabled: gateway.enabled === true,
        recurring_payments_enabled: gateway.recurring_payments_enabled === true,
        visible_to_user: gateway.visible_to_user === true,
        instructions: gateway.instructions || "",
        fixed_fee: gateway.fixed_fee || "0.00",
        percent_fee: gateway.percent_fee || "0.00",
        module_path: gateway.module_path || "",
        module_settings: gateway.module_settings || "",
        display_name: gateway.display_name || "",
        enable_subscriptions: gateway.enable_subscriptions === true,
      });
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || "Failed to load gateway details";
      setError(errorMessage);
      message.error("Failed to load gateway details: " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };


  if (isLoading) {
    return (
      <div className="h-full overflow-hidden">
        <div className="p-3 h-full">
          <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading gateway details...</p>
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
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-red-600 bg-red-50 rounded-lg p-6">
                <p className="mb-4">{error}</p>
                <button
                  onClick={() => navigate("/billing/payment-gateway")}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Back to Payment Gateways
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
        {/* Main Card */}
        <div className="bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg">
          
          {/* Header */}
          <div className="px-8 py-3">
            <h1 className="text-xl font-semibold text-primary mb-2">
              View Gateway
            </h1>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          {/* Form Content */}
          <div className="px-8 py-6 flex-1 overflow-y-scroll custom-scrollbar max-h-[calc(100vh-250px)]">
            <div className="max-w-4xl space-y-6 pb-4">
              
              {/* Gateway Name Title */}
              <div>
                <h2 className="text-lg font-semibold text-primary mb-4">
                  {formData.display_name || formData.name}
                </h2>
              </div>

              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name:
                </label>
                <StyledInput
                  value={formData.name}
                  placeholder="Gateway name"
                  readOnly
                />
                <p className="text-xs text-gray-500 mt-1">Gateway name</p>
              </div>

              {/* Enabled Checkbox */}
              <div>
                <Checkbox
                  checked={formData.enabled}
                  disabled
                >
                  <span className="text-sm font-medium text-gray-700">Enabled</span>
                </Checkbox>
              </div>

              {/* Recurring Payments Checkbox */}
              <div>
                <Checkbox
                  checked={formData.recurring_payments_enabled}
                  disabled
                >
                  <span className="text-sm font-medium text-gray-700">Recurring payments enabled</span>
                </Checkbox>
              </div>

              {/* Visible to User Checkbox */}
              <div>
                <Checkbox
                  checked={formData.visible_to_user}
                  disabled
                >
                  <span className="text-sm font-medium text-gray-700">Visible to user</span>
                </Checkbox>
              </div>

              {/* Instructions Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instructions:
                </label>
                <TextArea
                  value={formData.instructions}
                  rows={4}
                  className="w-full rounded-2xl border-none bg-[#f5f5f5] p-4"
                  placeholder="Payment instructions"
                  readOnly
                />
              </div>

              {/* Fixed Fee Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fixed fee:
                </label>
                <StyledInput
                  value={formData.fixed_fee}
                  placeholder="0.00"
                  readOnly
                />
              </div>

              {/* Percent Fee Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Percent fee:
                </label>
                <StyledInput
                  value={formData.percent_fee}
                  placeholder="0.00"
                  readOnly
                />
              </div>

              {/* Module Path Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Module path:
                </label>
                <StyledInput
                  value={formData.module_path}
                  placeholder="Module path"
                  readOnly
                />
              </div>

              {/* Module Settings Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Module settings:
                </label>
                <TextArea
                  value={formData.module_settings}
                  rows={6}
                  className="w-full rounded-1xl border-none bg-[#f5f5f5] p-4 font-mono text-sm"
                  placeholder="Module settings (JSON)"
                  readOnly
                />
              </div>

              {/* Display Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display name:
                </label>
                <StyledInput
                  value={formData.display_name}
                  placeholder="Display name"
                  readOnly
                />
              </div>

              {/* Enable Subscriptions Checkbox */}
              <div>
                <Checkbox
                  checked={formData.enable_subscriptions}
                  disabled
                >
                  <span className="text-sm font-medium text-gray-700">Enable subscriptions</span>
                </Checkbox>
              </div>

            </div>
          </div>

          {/* Action Buttons */}
          <div className="px-8 py-4">
            <Button
              size="large"
              onClick={() => navigate("/billing/payment-gateway")}
              className="bg-[#FBAB04] hover:bg-[#292563] border-none text-white font-normal px-8 rounded-[10px]"
            >
              Back
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}

