import { Input, Select, DatePicker, Button, Checkbox } from "antd";
import { forwardRef } from "react";

const { Option } = Select;

// Re-export Option for use in components
export { Option };

/* ===========================================
   STYLED ANT DESIGN COMPONENTS - UNIFORM
   - Same border radius (16px) for all inputs
   - Same font size (15px) for all inputs
   - Same padding for all inputs
   - Same button styling (10px radius)
   - Same card radius (16px)
   =========================================== */

/* ========== STYLED INPUT ========== */
export const StyledInput = forwardRef((props, ref) => {
  const { className = "", ...rest } = props;
  return (
    <Input
      ref={ref}
      {...rest}
      className={`w-full ${className}`}
      styles={{
        input: {
          backgroundColor: '#f5f5f5 !important',
          border: 'none !important',
          borderRadius: '16px !important',
          padding: '16px 24px !important',
          fontSize: '15px !important',
          color: '#041C2D !important',
        },
        ...rest.styles
      }}
    />
  );
});
StyledInput.displayName = "StyledInput";

/* ========== STYLED SELECT ========== */
export const StyledSelect = forwardRef((props, ref) => {
  const { className = "", children, ...rest } = props;
  
  // Custom dropdown arrow
  const dropdownIcon = (
    <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
      <path d="M1 1L7 7L13 1" stroke="#041C2D" strokeWidth="2" 
            strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
  
  return (
    <Select
      ref={ref}
      suffixIcon={dropdownIcon}
      {...rest}
      className={className}
      popupClassName="styled-select-dropdown"
      style={{
        width: '100%',
      }}
      styles={{
        selector: {
          backgroundColor: '#f5f5f5 !important',
          border: 'none !important',
          borderRadius: '16px !important',
          padding: '12px 24px !important',
          minHeight: '56px !important',
        }
      }}
    >
      {children}
    </Select>
  );
});
StyledSelect.displayName = "StyledSelect";

/* ========== STYLED DATE PICKER ========== */
export const StyledDatePicker = forwardRef((props, ref) => {
  const { className = "", ...rest } = props;
  return (
    <DatePicker
      ref={ref}
      {...rest}
      className={className}
      style={{ width: '100%' }}
      styles={{
        input: {
          backgroundColor: '#f5f5f5',
          border: 'none',
          borderRadius: '16px',
          padding: '16px 24px',
          fontSize: '15px',
        }
      }}
      popupStyle={{
        transform: 'scale(0.8)',
        transformOrigin: 'top left'
      }}
    />
  );
});
StyledDatePicker.displayName = "StyledDatePicker";

/* ========== STYLED CHECKBOX ========== */
export const StyledCheckbox = forwardRef((props, ref) => {
  const { children, className = "", ...rest } = props;
  return (
    <Checkbox
      ref={ref}
      {...rest}
      className={className}
      style={{
        '& .ant-checkbox-inner': {
          borderRadius: '4px',
          width: '20px',
          height: '20px',
        },
        '& .ant-checkbox-checked .ant-checkbox-inner': {
          backgroundColor: '#FBAB04',
          borderColor: '#FBAB04',
        }
      }}
    >
      {children}
    </Checkbox>
  );
});
StyledCheckbox.displayName = "StyledCheckbox";

/* ========== BUTTONS ========== */

// Cancel Button - White with hover
export const CancelButton = forwardRef((props, ref) => {
  const { children, className = "", ...rest } = props;
  return (
    <Button
      ref={ref}
      {...rest}
      className={`
        border-none
        rounded-[10px]
        px-6 py-2
        h-auto
        text-[13px]
        font-semibold
        uppercase
        bg-white
        text-primary
        hover:bg-gray-50
        min-w-[100px]
        ${className}
      `}
    >
      {children}
    </Button>
  );
});
CancelButton.displayName = "CancelButton";

// Create Button - Yellow accent
export const CreateButton = forwardRef((props, ref) => {
  const { children, className = "", ...rest } = props;
  return (
    <Button
      ref={ref}
      type="primary"
      {...rest}
      className={`
        border-none
        rounded-[10px]
        px-6 py-2
        h-auto
        text-[13px]
        font-semibold
        bg-accent
        text-white
        hover:bg-accent-hover
        shadow-none
        min-w-[100px]
        ${className}
      `}
    >
      {children}
    </Button>
  );
});
CreateButton.displayName = "CreateButton";

/* ========== FORM LAYOUT COMPONENTS ========== */

// Form Card Container
export const FormCard = ({ children, className = "" }) => (
  <div className="h-full overflow-hidden">
    <div className="p-6 h-full">
      <div className={`bg-white rounded-2xl overflow-hidden h-full flex flex-col shadow-lg ${className}`}>
        {children}
      </div>
    </div>
  </div>
);

// Form Header
export const FormHeader = ({ title, className = "" }) => (
  <div className={`px-8 py-3 ${className}`}>
    <h1 className="text-xl font-semibold mb-2 text-primary">
      {title}
    </h1>
    <div className="w-full h-px bg-gray-300"></div>
  </div>
);

// Form Content Wrapper
export const FormContent = ({ children, className = "" }) => (
  <div className={`px-8 py-2 flex-1 ${className}`}>
    <div className="max-w-4xl">
      {children}
    </div>
  </div>
);

// Form Row (for side-by-side fields)
export const FormRow = ({ children, className = "" }) => (
  <div className={`flex gap-6 mb-6 ${className}`}>
    {children}
  </div>
);

// Form Field Wrapper
export const FormField = ({ children, className = "", width = "w-[480px]" }) => (
  <div className={`${width} ${className}`}>
    {children}
  </div>
);

// Action Buttons Row
export const FormActions = ({ children, className = "" }) => (
  <div className={`flex justify-end gap-4 ${className}`}>
    {children}
  </div>
);

