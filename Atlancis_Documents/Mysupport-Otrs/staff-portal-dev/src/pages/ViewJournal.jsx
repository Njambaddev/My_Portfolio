import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { StyledInput, StyledSelect, Option } from "../components/StyledFormComponents";
import { Checkbox, message } from "antd";
import api from "../components/api";

// Helper to map source/destination codes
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

export default function ViewJournal() {
  const navigate = useNavigate();
  const { journalId } = useParams();
  const [loading, setLoading] = useState(true);

  // Form data state
  const [formData, setFormData] = useState({
    dateAdded: "",
    time: "",
    clientCredit: "",
    invoice: "",
    transaction: "",
    source: "",
    destination: "",
    sourceAmount: "",
    sourceCurrency: "",
    destinationAmount: "",
    destinationCurrency: "",
    partial: false,
    exchangeRate: "",
    user: "",
    notes: "",
    clientCreditLeft: "",
    clientCreditLeftCurrency: "",
    sendCreditExpiry: false,
    unusedCreditAmount: "",
    secondsUntilCreditExpires: "",
  });

  // Fetch journal data on mount
  useEffect(() => {
    const fetchJournal = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/billing/journals/${journalId}`);
        const journal = response.data;

        // Parse date and time from date_added
        const dateObj = new Date(journal.date_added);
        const date = dateObj.toISOString().split("T")[0];
        const time = dateObj.toTimeString().split(" ")[0];

        // Map API response to form data
        setFormData({
          dateAdded: date,
          time: time,
          clientCredit: journal.client_credit || "",
          invoice: journal.invoice_id ? `Invoice ${journal.invoice_id}` : "",
          transaction: journal.transaction_id ? `Transaction ${journal.transaction_id}` : "",
          source: mapSourceDestination(journal.source),
          destination: mapSourceDestination(journal.destination),
          sourceAmount: journal.source_amount || "0.00",
          sourceCurrency: journal.source_currency_id || "",
          destinationAmount: journal.destination_amount || "0.00",
          destinationCurrency: journal.destination_currency_id || "",
          partial: journal.partial || false,
          exchangeRate: journal.exchange_rate || "1.00000",
          user: journal.user || "",
          notes: journal.notes || "",
          clientCreditLeft: journal.client_credit_left || "0.00",
          clientCreditLeftCurrency: journal.client_credit_left_currency_id || "",
          sendCreditExpiry: journal.initial_credit_expiry_checked || false,
          unusedCreditAmount: journal.unused_credit_amount || "0.00",
          secondsUntilCreditExpires: journal.seconds_until_credit_expires?.toString() || "0",
        });
      } catch (err) {
        message.error("Failed to load journal details");
      } finally {
        setLoading(false);
      }
    };

    if (journalId) {
      fetchJournal();
    }
  }, [journalId]);

  const handleBack = () => {
    navigate("/billing/journals");
  };

  // Show loading spinner while fetching
  if (loading) {
    return (
      <div className="h-full overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading journal details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden">
      <div className="p-12 h-full">
        {/* Main Card */}
        <div className="bg-white rounded-2xl overflow-hidden flex flex-col shadow-lg h-[76vh]">
          
          {/* Header */}
          <div className="px-8 py-3">
            <h1 className="text-xl font-semibold mb-2 text-primary">
              View Journal
            </h1>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          {/* Form Content - Scrollable */}
          <div className="px-8 py-2 overflow-hidden flex-1 flex flex-col">
            <div className="max-w-7xl flex-1 flex flex-col">
              
              {/* Scrollable Content */}
              <div className="overflow-y-scroll custom-scrollbar max-h-[calc(100vh-300px)] pr-2">
                
                {/* Date Added and Time Row */}
                <div className="flex gap-7 mb-7">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date added:</label>
                    <StyledInput
                      size="large"
                      value={formData.dateAdded}
                      readOnly
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time:</label>
                    <StyledInput
                      size="large"
                      value={formData.time}
                      readOnly
                    />
                  </div>
                </div>

                {/* Client Credit (Full Width) */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client credit:</label>
                  <StyledInput
                    size="large"
                    value={formData.clientCredit}
                    readOnly
                  />
                </div>

                {/* Invoice */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Invoice:</label>
                  <StyledInput
                    size="large"
                    value={formData.invoice}
                    readOnly
                  />
                </div>

                {/* Transaction */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Transaction:</label>
                  <StyledInput
                    size="large"
                    value={formData.transaction}
                    placeholder="Select transaction"
                    readOnly
                  />
                </div>

                {/* Source and Destination Row */}
                <div className="flex gap-7 mb-7">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Source:</label>
                    <StyledInput
                      size="large"
                      value={formData.source}
                      readOnly
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Destination:</label>
                    <StyledInput
                      size="large"
                      value={formData.destination}
                      readOnly
                    />
                  </div>
                </div>

                {/* Source Amount and Source Currency Row */}
                <div className="flex gap-7 mb-7">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Source amount:</label>
                    <StyledInput
                      size="large"
                      type="number"
                      value={formData.sourceAmount}
                      readOnly
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Source currency:</label>
                    <StyledInput
                      size="large"
                      value={formData.sourceCurrency}
                      readOnly
                    />
                  </div>
                </div>

                {/* Destination Amount and Destination Currency Row */}
                <div className="flex gap-7 mb-7">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Destination amount:</label>
                    <StyledInput
                      size="large"
                      type="number"
                      value={formData.destinationAmount}
                      readOnly
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Destination currency:</label>
                    <StyledInput
                      size="large"
                      value={formData.destinationCurrency}
                      readOnly
                    />
                  </div>
                </div>

                {/* Partial Checkbox */}
                <div className="mb-7">
                  <Checkbox
                    checked={formData.partial}
                    disabled
                  >
                    <span className="text-sm font-medium text-gray-700">Partial</span>
                  </Checkbox>
                  <p className="text-xs text-gray-500 mt-1 ml-6">Transaction has multiple journal entries</p>
                </div>

                {/* Exchange Rate */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Exchange rate:</label>
                  <StyledInput
                    size="large"
                    type="number"
                    value={formData.exchangeRate}
                    readOnly
                  />
                </div>

                {/* User */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">User:</label>
                  <StyledInput
                    size="large"
                    value={formData.user}
                    placeholder="Select user"
                    readOnly
                  />
                </div>

                {/* Notes */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes:</label>
                  <textarea
                    rows={4}
                    className="w-full rounded-2xl border-none bg-[#f5f5f5] p-4 text-sm"
                    placeholder="Add notes..."
                    value={formData.notes}
                    readOnly
                  />
                </div>

                {/* Client Credit Left and Currency Row */}
                <div className="flex gap-7 mb-7">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Client credit left:</label>
                    <StyledInput
                      size="large"
                      type="number"
                      value={formData.clientCreditLeft}
                      readOnly
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Client credit left currency:</label>
                    <StyledInput
                      size="large"
                      value={formData.clientCreditLeftCurrency}
                      readOnly
                    />
                  </div>
                </div>

                {/* Send Credit Expiry Checked */}
                <div className="mb-7">
                  <Checkbox
                    checked={formData.sendCreditExpiry}
                    disabled
                  >
                    <span className="text-sm font-medium text-gray-700">Send credit expiry checked</span>
                  </Checkbox>
                </div>

                {/* Unused Credit Amount */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unused credit amount:</label>
                  <StyledInput
                    size="large"
                    type="number"
                    value={formData.unusedCreditAmount}
                    readOnly
                  />
                </div>

                {/* Seconds Until Credit Expires */}
                <div className="w-full mb-7">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Seconds until credit expires:</label>
                  <StyledInput
                    size="large"
                    type="number"
                    value={formData.secondsUntilCreditExpires}
                    readOnly
                  />
                </div>

              </div>

              {/* Action Buttons - Pushed to bottom */}
              <div className="flex justify-start gap-4 mt-auto pt-4">
                <button
                  onClick={handleBack}
                  className="bg-[#FBAB04] hover:bg-[#292563] text-white font-normal px-10 py-2 rounded-[10px] transition-colors"
                >
                  Back
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

