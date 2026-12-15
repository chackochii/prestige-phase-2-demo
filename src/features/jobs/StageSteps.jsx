// The work of one stage, and the way on to the next once every step is done.

import { ArrowRight } from "lucide-react";
import Alert from "@/components/Alert";
import { stageLabel } from "@/constants/stages";
import StepFlow from "@/features/jobs/StepFlow";
import { currentStep, stepsFor } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";

export default function StageSteps({ job, stage, onAdvanced }) {
  const { advanceStage } = useJobs();
  const isCurrentStage = job.stage === stage.id;
  const proceed = () => {
    advanceStage(job);
    onAdvanced();
    window.scrollTo(0, 0);
  };
  return (
    <>
      {isCurrentStage && !currentStep(stepsFor(job, stage.key)) ? (
        <Alert tone="success" className="notice-bar">
          <div><strong>{stage.label} is complete.</strong>Everything in this stage is done.</div>
          <button type="button" className="btn btn-primary" onClick={proceed}>Proceed to {stageLabel(stage.id + 1)} <ArrowRight size={16} /></button>
        </Alert>
      ) : null}
      <StepFlow job={job} scope={stage.key} label={stage.label} canEdit={isCurrentStage} />
    </>
  );
}
