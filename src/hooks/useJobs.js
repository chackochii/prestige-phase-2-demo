import { createContext, useContext } from "react";

export const JobsContext = createContext(null);

/** The jobs, the notifications and everything that changes them. See JobsProvider. */
export const useJobs = () => useContext(JobsContext);
