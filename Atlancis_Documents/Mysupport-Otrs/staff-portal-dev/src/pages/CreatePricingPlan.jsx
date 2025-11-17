import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { App } from "antd";
import { 
  StyledInput, 
  StyledSelect, 
  StyledCheckbox,
  CancelButton,
  CreateButton,
  FormCard,
  FormHeader,
  FormContent,
  FormRow,
  FormField,
  FormActions,
  Option
} from "../components/StyledFormComponents";
import { ratingApi } from "../components/api";

// Initial form state
const INITIAL_FORM_STATE = {
  name: "",
  currency: "",
  isDefault: false,
};

export default function CreatePricingPlan() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [loading, setLoading] = useState(false);
  const [currencies, setCurrencies] = useState([]);
  const [isLoadingCurrencies, setIsLoadingCurrencies] = useState(true);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      setIsLoadingCurrencies(true);
      const response = await ratingApi.get("/pricing/currency/");
      
      // Handle both array and paginated object responses
      const currenciesData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      
      setCurrencies(currenciesData);
    } catch (err) {
      message.error("Failed to load currencies: " + (err.response?.data?.detail || err.message));
      setCurrencies([]);
    } finally {
      setIsLoadingCurrencies(false);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      message.error("Please enter a plan name");
      return;
    }
    if (!formData.currency) {
      message.error("Please select a currency");
      return;
    }

    try {
      setLoading(true);
      
      // Prepare payload - match API expectations
      const payload = {
        name: formData.name.trim(),
        currency: formData.currency,
        is_default: formData.isDefault,
      };
      
      const response = await ratingApi.post("/pricing/pricing-plans/create/", payload);
      
      message.success("Pricing plan created successfully!");
      
      // Navigate back to plans list
      navigate("/rating/openstack-plans");
    } catch (error) {
      // Extract error message from API response
      let errorMessage = "Failed to create pricing plan";
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Handle different error response formats
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else {
          // Handle field-specific errors
          const fieldErrors = Object.entries(errorData)
            .map(([field, errors]) => {
              if (Array.isArray(errors)) {
                return `${field}: ${errors.join(', ')}`;
              }
              return `${field}: ${errors}`;
            })
            .join('; ');
          
          if (fieldErrors) {
            errorMessage = fieldErrors;
          }
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/rating/openstack-plans");
  };

  return (
    <FormCard>
      <FormHeader title="Create Pricing Plan" />

      <FormContent>
        <FormRow>
          <FormField>
            <StyledInput
              placeholder="Name*"
              size="large"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              disabled={loading}
            />
          </FormField>

          <FormField>
            <StyledSelect
              placeholder="Currency*"
              size="large"
              value={formData.currency || undefined}
              onChange={(value) =>
                setFormData({ ...formData, currency: value })
              }
              disabled={loading || isLoadingCurrencies}
              loading={isLoadingCurrencies}
              notFoundContent={isLoadingCurrencies ? "Loading currencies..." : "No currencies available"}
            >
              {currencies.map((currency) => (
                <Option key={currency.id} value={currency.code}>
                  {currency.code} - {currency.name} ({currency.symbol})
                </Option>
              ))}
            </StyledSelect>
          </FormField>
        </FormRow>

        <div className="mb-2">
          <StyledCheckbox
            checked={formData.isDefault}
            onChange={(e) =>
              setFormData({ ...formData, isDefault: e.target.checked })
            }
            disabled={loading}
          >
            <span className="text-primary font-medium text-xs">Is Default</span>
          </StyledCheckbox>
        </div>

        <FormActions>
          <CancelButton onClick={handleCancel} disabled={loading}>
            CANCEL
          </CancelButton>
          <CreateButton onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </CreateButton>
        </FormActions>
      </FormContent>
    </FormCard>
  );
}
