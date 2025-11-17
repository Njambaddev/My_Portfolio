import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { App } from "antd";
import { 
  StyledInput, 
  StyledSelect, 
  StyledDatePicker,
  CancelButton,
  CreateButton,
  Option
} from "../components/StyledFormComponents";
import { ratingApi } from "../components/api";

// Constants - moved outside component for better performance

const ATTRIBUTE_OPTIONS = [
  { value: "vcpus", label: "vcpus" },
  { value: "ram", label: "ram" },
  { value: "disk", label: "disk" },
  { value: "size", label: "size" },
];

const ATTRIBUTE_UNIT_OPTIONS = [
  { value: "count", label: "count" },
  { value: "GB", label: "GB" },
  { value: "MB", label: "MB" },
  { value: "TB", label: "TB" },
];

const TIME_UNIT_OPTIONS = [
  { value: "hour", label: "hour" },
  { value: "day", label: "day" },
  { value: "month", label: "month" },
  { value: "year", label: "year" },
];

// Initial form state
const INITIAL_FORM_STATE = {
  resourceType: "",
  name: "",
  startDate: null,
  endDate: null,
  attribute: "",
  attributeUnit: "",
  timeUnit: "",
  price: "",
};

export default function CreatePricingRule() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [resources, setResources] = useState([]);
  const [isLoadingResources, setIsLoadingResources] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setIsLoadingResources(true);
      const response = await ratingApi.get("/pricing/resources/");
      
      // Handle both array and paginated object responses
      const resourcesData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      
      setResources(resourcesData);
    } catch (err) {
      message.error("Failed to load resources: " + (err.response?.data?.detail || err.message));
      setResources([]);
    } finally {
      setIsLoadingResources(false);
    }
  };

  // Get metrics for the selected resource
  const selectedResource = resources.find(r => r.name === formData.resourceType);
  const availableMetrics = selectedResource?.metrics || [];
  
  // Get the unit for the selected attribute/metric
  const selectedMetric = availableMetrics.find(m => m.name === formData.attribute);
  const selectedMetricUnit = selectedMetric?.unit;

  const handleSubmit = () => {
    navigate("/rating/pricing-rules");
  };

  const handleCancel = () => {
    navigate("/rating/pricing-rules");
  };

  return (
    <div className="h-full overflow-hidden">
      <div className="p-12 h-full">
        {/* Main Card - Dynamic height: h-[35vh] → h-[76vh] when expanded */}
        <div className={`bg-white rounded-2xl overflow-hidden flex flex-col shadow-lg transition-all duration-300 ${
          formData.resourceType ? 'h-[76vh] -mt-8' : 'h-[35vh]'
        }`}>
          {/* Header - Uniform with FormHeader */}
          <div className="px-8 py-3">
            <h1 className="text-xl font-semibold mb-2 text-primary">
              Create pricing rule
            </h1>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          {/* Form Content - Uniform padding, flex layout for button positioning */}
          <div className="px-8 py-2 overflow-hidden flex-1 flex flex-col">
            <div className="max-w-7xl flex-1 flex flex-col">
              {/* Resource Type - Edit width: w-full */}
              <div className="w-full mb-6">
                <StyledSelect
                  placeholder="Resource type*"
                  size="large"
                  value={formData.resourceType || undefined}
                  onChange={(value) =>
                    setFormData({ ...formData, resourceType: value })
                  }
                  loading={isLoadingResources}
                  notFoundContent={isLoadingResources ? "Loading resources..." : "No resources available"}
                >
                  {resources.map((resource) => (
                    <Option key={resource.id} value={resource.name}>
                      {resource.name}
                    </Option>
                  ))}
                </StyledSelect>
              </div>

              {/* Show additional fields only if resource type is selected */}
              {formData.resourceType && (
                <>
                  {/* Name - Edit width: w-full */}
                  <div className="w-full mb-7">
                    <StyledInput
                      placeholder="Name*"
                      size="large"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  {/* Start Date and End Date Row - Edit: gap-7 mb-7 */}
                  <div className="flex gap-7 mb-7">
                    <div className="flex-1 relative">
                      <StyledDatePicker
                        placeholder="Start date"
                        size="large"
                        value={formData.startDate}
                        onChange={(date) =>
                          setFormData({ ...formData, startDate: date })
                        }
                        format="YYYY-MM-DD"
                        placement="bottomLeft"
                        getPopupContainer={(trigger) => trigger.parentElement}
                      />
                    </div>
                    <div className="flex-1 relative">
                      <StyledDatePicker
                        placeholder="End date"
                        size="large"
                        value={formData.endDate}
                        onChange={(date) =>
                          setFormData({ ...formData, endDate: date })
                        }
                        format="YYYY-MM-DD"
                        placement="bottomLeft"
                        getPopupContainer={(trigger) => trigger.parentElement}
                      />
                    </div>
                  </div>

                  {/* Attribute, Attribute Unit, Time Unit Row - Edit: gap-7 mb-7 */}
                  <div className="flex gap-7 mb-7">
                    <div className="flex-1">
                      <StyledSelect
                        placeholder="Attribute*"
                        size="large"
                        value={formData.attribute || undefined}
                        onChange={(value) => {
                          // Auto-fill attribute unit when metric is selected
                          const selectedMetric = availableMetrics.find(m => m.name === value);
                          setFormData({ 
                            ...formData, 
                            attribute: value,
                            attributeUnit: selectedMetric?.unit || formData.attributeUnit
                          });
                        }}
                        notFoundContent={availableMetrics.length === 0 ? "No metrics available for this resource" : "Select a metric"}
                      >
                        {availableMetrics.map((metric) => (
                          <Option key={metric.id} value={metric.name}>
                            {metric.name}
                          </Option>
                        ))}
                      </StyledSelect>
                    </div>
                    <div className="flex-1">
                      <StyledInput
                        placeholder="Attribute unit*"
                        size="large"
                        value={formData.attributeUnit || ""}
                        disabled={true}
                        style={{ 
                          backgroundColor: '#f5f5f5',
                          cursor: 'not-allowed',
                          color: '#000'
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <StyledSelect
                        placeholder="Time unit*"
                        size="large"
                        value={formData.timeUnit || undefined}
                        onChange={(value) =>
                          setFormData({ ...formData, timeUnit: value })
                        }
                      >
                        {TIME_UNIT_OPTIONS.map((time) => (
                          <Option key={time.value} value={time.value}>
                            {time.label}
                          </Option>
                        ))}
                      </StyledSelect>
                    </div>
                  </div>

                  {/* Price (KES) - Edit width: w-1/3 */}
                  <div className="w-1/3 mb-8">
                    <StyledInput
                      placeholder="Price (KES)*"
                      size="large"
                      type="number"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                    />
                  </div>
                </>
              )}

              {/* Action Buttons - Pushed to bottom with mt-auto */}
              <div className="flex justify-end gap-4 mt-auto pt-4">
                <CancelButton onClick={handleCancel}>
                  CANCEL
                </CancelButton>
                <CreateButton onClick={handleSubmit}>
                  CREATE
                </CreateButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

