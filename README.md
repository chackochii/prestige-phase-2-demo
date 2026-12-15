# Prestige job stages demo

Front-end demo of the job stages after approvals, from the Sydpro process chart:

**5 Procurement → 6 Construction → 7 Invoicing → 8 Warranty → 9 Referrals & Feedback → 10 DLP / O&M**

React 19 + Vite, using the design of `prestige-renewable-FE` (its tokens, component styles and shared components are copied in). There is no backend: the data is hardcoded and kept in `useState`, so refreshing the page resets it. Notifications, SMS and email are recorded on screen only.

```bash
npm install
npm run dev      # http://localhost:3001
npm run build
npm run lint
```

## Where things are

```
src/
├── constants/stages.js       the stages and the steps in each one
├── constants/checklists.js   construction sign-offs, and what each "No" does
├── constants/reference.js    people, crews, suburbs, BOQ templates, extras
├── data/seedJobs.js          the demo jobs
├── hooks/JobsProvider.jsx    all the state, and every change to it
├── helpers/flow.js           which step a job is on, complaints, crew calendar, nearby jobs
├── helpers/money.js          price variation, invoices, balance, complaint costs, margins
├── features/                 one screen per step, by stage
└── pages/                    jobs board, stage lists, job, notifications
```

DLP / O&M works differently from the other stages: a job can have any number of complaints, and each one goes through its own steps (`STEPS.complaint`). Their answers are kept in `job.steps["complaint:C1"]`, and so on. Complaints can be registered from Referrals onwards.

To add a step: add it to `constants/stages.js`, write its screen in `features/`, and list it in `features/jobs/stepScreens.js`. A screen uses `useStep()` to save, finish or block the step.
