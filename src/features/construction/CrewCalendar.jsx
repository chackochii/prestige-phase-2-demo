// The coming working days for a set of crews or technicians. Shows the hardcoded busy days
// and every booking already made on another job.

import { formatDay } from "@/helpers/dates";
import { crewBusy } from "@/helpers/flow";

export default function CrewCalendar({ heading = "Crew", crews, days, jobs, jobId }) {
  return (
    <div className="table-wrap">
      <table className="calendar">
        <thead>
          <tr>
            <th>{heading}</th>
            {days.map((day) => <th key={day}>{formatDay(day, { weekday: "short" })}<br />{formatDay(day, { day: "numeric", month: "short" })}</th>)}
          </tr>
        </thead>
        <tbody>
          {crews.map((crew) => (
            <tr key={crew.id}>
              <th scope="row">{crew.name}</th>
              {days.map((day) => {
                const busy = crewBusy(jobs, crew.id, day, days, jobId);
                return <td key={day} className={busy ? "is-busy" : ""} title={busy ?? "Free"}>{busy ? (busy === "Busy" ? "Busy" : "Booked") : "Free"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
