import { createContext, useContext } from "react";

export const StepContext = createContext(null);

/**
 * For a step's screen: { stepKey, job, answers, data, readOnly, save, complete, block, updateJob }.
 * `answers` holds every step of the same stage or complaint, `data` this one.
 *
 * save(patch, effects)     - keep answers without finishing the step
 * complete(patch, effects) - finish the step and open the next one
 * block(block, effects)    - stop here and notify: { text, to, priority, reason }.
 *                            An empty `to` waits without notifying anyone
 *
 * effects: { log: "history line" | [...], notify: { to, priority, text }, toast }
 */
export const useStep = () => useContext(StepContext);
