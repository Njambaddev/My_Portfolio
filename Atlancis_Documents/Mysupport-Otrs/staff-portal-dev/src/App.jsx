import { Route, Routes, Navigate } from "react-router-dom";
import { PrivateRoute } from "./components/PrivateRoute.jsx";
import MainLayout from "./layout/MainLayout.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";
import Home from "./pages/Home.jsx";
import OpenStackPlans from "./pages/OpenStackPlans.jsx";
import PricingRules from "./pages/PricingRules.jsx";
import CreatePricingPlan from "./pages/CreatePricingPlan.jsx";
import CreatePricingRule from "./pages/CreatePricingRule.jsx";
import PaymentGateway from "./pages/PaymentGateway.jsx";
import EditPaymentGateway from "./pages/EditPaymentGateway.jsx";
import BillingHistory from "./pages/BillingHistory.jsx";
import Journals from "./pages/Journals.jsx";
import ViewJournal from "./pages/ViewJournal.jsx";

import Tickets from "./pages/Tickets.jsx";
import TicketsSupervisor from "./pages/TicketsSupervisor.jsx";
import { myTicketsRoles, supervisorRoles } from "./utils/roles.js";
import SupervisorTickets from "./pages/SupervisorTickets.jsx";
import AgentTickets from "./pages/AgentTickets.jsx";


// Wrapper component to reduce duplication
const ProtectedPage = ({ children, allowedRoles }) => (
  <PrivateRoute allowedRoles={allowedRoles}>
    <MainLayout>{children}</MainLayout>
  </PrivateRoute>
);

export default function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Home */}
      <Route path="/" element={<ProtectedPage><Home /></ProtectedPage>} />

      {/* Rating Routes */}
      <Route path="/rating" element={<Navigate to="/rating/openstack-plans" replace />} />
      <Route path="/rating/openstack-plans" element={<ProtectedPage><OpenStackPlans /></ProtectedPage>} />
      <Route path="/rating/pricing-rules" element={<ProtectedPage><PricingRules /></ProtectedPage>} />
      <Route path="/rating/create" element={<ProtectedPage><CreatePricingPlan /></ProtectedPage>} />
      <Route path="/rating/pricing-rules/create" element={<ProtectedPage><CreatePricingRule /></ProtectedPage>} />

      {/* Billing Routes */}
      <Route path="/billing" element={<Navigate to="/billing/payment-gateway" replace />} />
      <Route path="/billing/payment-gateway" element={<ProtectedPage><PaymentGateway /></ProtectedPage>} />
      <Route path="/billing/payment-gateway/edit/:gatewayId" element={<ProtectedPage><EditPaymentGateway /></ProtectedPage>} />
      <Route path="/billing/history" element={<ProtectedPage><BillingHistory /></ProtectedPage>} />
      <Route path="/billing/journals" element={<ProtectedPage><Journals /></ProtectedPage>} />
      <Route path="/billing/journals/view/:journalId" element={<ProtectedPage><ViewJournal /></ProtectedPage>} />

      {/* Mysupport Tickets Routes  */}
  
        <Route path="/mysupport/agenttickets" element={<ProtectedPage><AgentTickets /></ProtectedPage>} />
        <Route path="/mysupport/supervisor" element={<ProtectedPage><SupervisorTickets /></ProtectedPage>} />
              
      { 404}

     

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
