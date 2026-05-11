import "./StepNav.css";

export default function StepNav({ steps, activeStep, completedSteps, onNavigate }) {
  return (
    <nav className="mm-stepnav">
      {steps.map((step, idx) => {
        const isDone = completedSteps.has(step.key);
        const isActive = step.key === activeStep.key;

        let cls = "mm-stepnav-item";
        if (isActive) cls += " active";
        else if (isDone) cls += " done";

        return (
          <button
            key={step.key}
            className={cls}
            onClick={() => onNavigate(step)}
          >
            <span className="mm-stepnav-num">
              {isDone && !isActive ? "✓" : String(idx + 1).padStart(2, "0")}
            </span>
            <span className="mm-stepnav-label">{step.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
