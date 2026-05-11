import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import TopNav from "../TopNav/TopNav";
import StepNav from "../StepNav/StepNav";
import "./Layout.css";

// Step definitions — shared across TopNav breadcrumb + StepNav tabs
export const STEPS = [
  { id: 1, key: "status-quo",  label: "Status Quo",  path: "/"          },
  { id: 2, key: "regressor",   label: "Regressor",   path: "/regressor" },
  { id: 3, key: "diagnosis",   label: "Diagnosis",   path: "/diagnosis" },
  { id: 4, key: "adjustment",  label: "Adjustment",  path: "/adjustment"},
  { id: 5, key: "summary",     label: "Summary",     path: "/summary"   },
];

// Agent statuses — set by step pages via setAgentStatus
const DEFAULT_AGENT_STATUS = {
  regressor:  "idle",     // idle | active | done
  diagnosis:  "idle",
  adjustment: "idle",
};

export default function Layout() {
  const [filters, setFilters] = useState({
    SKU:         "ALL",
    Channel:     "ALL",
    Distributor: "ALL",
    City:        "ALL",
  });

  const [agentStatus, setAgentStatus] = useState(DEFAULT_AGENT_STATUS);
  const [completedSteps, setCompletedSteps] = useState(new Set());

  const navigate   = useNavigate();
  const location   = useLocation();

  // Derive active step from current path
  const activeStep = STEPS.find((s) => s.path === location.pathname) ?? STEPS[0];

  const handleFilters    = (f) => setFilters(f);
  const handleAgentStatus = (updates) =>
    setAgentStatus((prev) => ({ ...prev, ...updates }));

  const markStepDone = (stepKey) =>
    setCompletedSteps((prev) => new Set([...prev, stepKey]));

  const goToStep = (step) => navigate(step.path);

  return (
    <div className="mm-app">
      {/* ── Top navigation bar ───────────────────────────────── */}
      <TopNav
        steps={STEPS}
        activeStep={activeStep}
        completedSteps={completedSteps}
        agentStatus={agentStatus}
        filters={filters}
        onFilterChange={handleFilters}
        onNavigate={goToStep}
        onTrainClick={() => navigate("/train")}
      />

      {/* ── Page content (each step page fills this) ─────────── */}
      <div className="mm-content">
        <Outlet
          context={{
            filters,
            setFilters: handleFilters,
            agentStatus,
            setAgentStatus: handleAgentStatus,
            markStepDone,
            activeStep,
          }}
        />
      </div>

      {/* ── Bottom step navigator ────────────────────────────── */}
      <StepNav
        steps={STEPS}
        activeStep={activeStep}
        completedSteps={completedSteps}
        onNavigate={goToStep}
      />
    </div>
  );
}
