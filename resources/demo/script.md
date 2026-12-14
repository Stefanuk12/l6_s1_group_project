# Newcastle Clean Up: Demo script

## 1. Rohit, project manager: introduction

### Slide 01

Hello, I'm Rohit, project manager for Newcastle Clean Up: fair rostering for clean-up volunteers.

### Slide 02

Small organisations rely on memory for rostering. That results in a few people doing everything, sessions running short, and volunteers ultimately burning out and drifting away.

### Slide 03

Our solution is a bespoke, mobile-friendly web app for one clean-up charity. We roster around availability, skills, and limits while respecting pairing rules and breaks. Each suggestion comes with a reason, never a score, and the organiser decides. That knowledge is stored as data, not in someone's head.

---

## 2. Faris, designer: joining, home and invites

### Slide 04

Sign-up only takes two steps in the Figma prototype. First, create your account. Then pick interests, places and skills, so rostering gets its data from day one. A short first step stops people giving up.

### Slide 05

Home shows your next session, your impact, and various opportunities picked from your interests and availability, so no one has to search.

### Slide 06

Volunteers are suggested to organisers from their skills, availability, hours given, and pairs. Volunteers on a break, or over their limit, are left out. Every suggestion is given a reason, never a score, and there's a warning if two people asked not to be paired. However, the organiser still decides.

### Slide 07

Each invitation explains why you were picked, with the option to accept or decline. Any updates from organisers appear in the notification centre.

---

## 3. Tameem, designer: finding roles and organising

### Slide 08

Volunteers can filter opportunities by type, date, and time, so even with 2 free hours a week, you can find a fit.

### Slide 09

"Organise" shows organisers their sessions, and what needs attention, like a missing first aider. The session list is built in code.

### Slide 10

Posting a role is built in code, but the prototype also includes setting rostering rules: keeping pairs together, flagging burnout, and avoiding clashes. These are rules organisers usually keep in their heads.

### Slide 11

"Who's free" shows when volunteers are available, so organisers can invite people to fill the gaps. Volunteers can opt out of appearing here.

### Slide 12

Organisers can view attendance and send thanks after a session. Attendance powers fair suggestions, and thanks bring people back.

### Slide 13

Users can customise their notifications and manage their data in line with UK GDPR by downloading it, deleting it, and seeing who can view it.

---

## 4. Harry, designer: schedule, impact and profile

### Slide 14

If a volunteer can't make it, they can give a reason and ask others to cover, so the session still runs. Competitors we reviewed only allow cancellation. After user testing, we made the reasons and cover option selectable: they were static before.

### Slide 15

"Your impact" shows hours, milestones, and thanks from organisers, with a downloadable record, which brings volunteers back. Volunteers can set their monthly limit with a warning once they get close to it. No competitor we reviewed had a burnout safeguard like this.

### Slide 16

Rostering is powered by the preferences set on your profile: availability, time you can give, and a break at any time. You can also choose who you'd like to volunteer with, or not, and only organisers see that. This is built in code.

---

## 5. Stefan, developer: tools and agile

### Slide 17

We decided to take the design-led route: the entire app as a Figma prototype, with core screens built in code.

### Slide 18

Sign-up uses Supabase Auth's signUp method. The server checks the password rules, and any error it sends back shows inline.

### Slide 19

A Postgres function saves profile edits in a single transaction, so a failure changes nothing. Row-level security ensures you can only save your own.

### Slide 20

One insert via the Supabase client posts a role, and the database refuses it from anyone who isn't an organiser.

### Slide 21

Figma lets us quickly prototype before coding. TypeScript, React, and Tailwind are industry standard and familiar from another module. Supabase handles authentication and a database on a free tier, which suits a small charity.

### Slide 22

Row-level security enforces rules such as 'only organisers post roles' directly at the database layer, not just on the interface.

### Slide 23

Our GitHub Actions CI runs formatting, linting, tests and the build on every push, including database tests against a real Postgres.

### Slide 24

We worked in fortnightly sprints from user stories, each ending with a log task and a supervisor meeting. After the first, we swapped our custom backend for Supabase, so one developer could deliver it. Stories were only done when tests, accessibility checks and reviews passed.

---

## 6. Ravin, cyber security consultant: evaluation

### Slide 25

We tested three aspects: usability, technical, and security, because people, code and data fail differently.

### Slide 26

In total, our designers tested the Figma prototype with 9 people outside of the team. One person opened "Forgot password" and couldn't get back, so we added a back button, and they found it clearer.

### Slide 27

Our CI automatically ran type and lint checks, 74 unit and component tests with accessibility checks, and 26 database tests on the access rules.

### Slide 28

During testing, we found that the server accepted a weak password, since only the interface checked it: risk R01. We enforced the password rules on the server, and now every push retests it.

### Slide 29

We identified 19 risks, ranked by likelihood and impact, each with a mitigation and an owner, because we store personal data under UK GDPR.

### Slide 30

Our plan has 21 security tests, each linked to a risk. ST 02 tested for role-based access, and passed. Any upcoming features already have tests planned for when they're built.

### Slide 31

ST 06 checks unauthorised requests: a volunteer sending a request to an organiser-only endpoint. The backend returns 403 Forbidden, and nothing changes in the database. Therefore, bypassing the interface does not work.

---

## 7. Rohit, project manager: next steps

### Slide 32

Next we finish the build, starting with invites and cover. Version 2 adds 10 stories in 3 phases: turning up, taking part together, and recognition. QR check-in comes first since later features rely on the hours recorded. Lastly, we will do more testing before launch.

### Slide 33

Newcastle Clean Up: fair to all, easy to use, and worth coming back to. Thank you.
