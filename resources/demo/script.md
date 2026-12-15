# Newcastle Clean Up: Demo script

## 1. Rohit, project manager: introduction (0:00 to 0:33)

### Slide 01 (0:00 to 0:05.5, 5.5s)

Hello, I'm Rohit, project manager for Newcastle Clean Up: fair rostering for clean-up volunteers.

### Slide 02 (0:05.5 to 0:15.5, 10s)

Small organisations rely on memory for rostering. That results in a few people doing everything, sessions running short, and volunteers ultimately burning out and drifting away.

### Slide 03 (0:15.5 to 0:33, 17.5s)

Our solution is a bespoke, mobile-friendly web app for one clean-up charity. We roster around availability, skills, and limits while respecting pairing rules and breaks. Each suggestion comes with a reason, never a score, and the organiser decides. That knowledge is stored as data, not in someone's head.

---

## 2. Faris, designer: joining, home and invites (0:33 to 1:21.5)

### Slide 04 (0:33 to 0:46, 13s)

Sign-up only takes two steps in the Figma prototype. First, create your account. Then pick interests, places and skills, so rostering gets its data from day one. A short first step stops people giving up.

### Slide 05 (0:46 to 0:54.5, 8.5s)

Home shows your next session, your impact, and various opportunities picked from your interests and availability, so no one has to search.

### Slide 06 (0:54.5 to 1:13, 18.5s)

Volunteers are suggested to organisers from their skills, availability, hours given, and pairs. Volunteers on a break, or over their limit, are left out. Every suggestion is given a reason, never a score, and there's a warning if two people asked not to be paired. However, the organiser still decides.

### Slide 07 (1:13 to 1:21.5, 8.5s)

Each invitation explains why you were picked, with the option to accept or decline. Any updates from organisers appear in the notification centre.

---

## 3. Tameem, designer: finding roles and organising (1:21.5 to 2:15.5)

### Slide 08 (1:21.5 to 1:30, 8.5s)

Volunteers can filter opportunities by type, date, and time, so even with 2 free hours a week, you can find a fit.

### Slide 09 (1:30 to 1:38, 8s)

"Organise" shows organisers their sessions, and what needs attention, like a missing first aider. The session list is built in code.

### Slide 10 (1:38 to 1:50, 12s)

Posting a role is built in code, but the prototype also includes setting rostering rules: keeping pairs together, flagging burnout, and avoiding clashes. These are rules organisers usually keep in their heads.

### Slide 11 (1:50 to 1:58.5, 8.5s)

"Who's free" shows when volunteers are available, so organisers can invite people to fill the gaps. Volunteers can opt out of appearing here.

### Slide 12 (1:58.5 to 2:06, 7.5s)

Organisers can view attendance and send thanks after a session. Attendance powers fair suggestions, and thanks bring people back.

### Slide 13 (2:06 to 2:15.5, 9.5s)

Users can customise their notifications and manage their data in line with UK GDPR by downloading it, deleting it, and seeing who can view it.

---

## 4. Harry, designer: schedule, impact and profile (2:15.5 to 3:02.5)

### Slide 14 (2:15.5 to 2:31, 15.5s)

If a volunteer can't make it, they can give a reason and ask others to cover, so the session still runs. Competitors we reviewed only allow cancellation. After user testing, we made the reasons and cover option selectable: they were static before.

### Slide 15 (2:31 to 2:46.5, 15.5s)

"Your impact" shows hours, milestones, and thanks from organisers, with a downloadable record, which brings volunteers back. Volunteers can set their monthly limit with a warning once they get close to it. No competitor we reviewed had a burnout safeguard like this.

### Slide 16 (2:46.5 to 3:02.5, 16s)

Rostering is powered by the preferences set on your profile: availability, time you can give, and a break at any time. You can also choose who you'd like to volunteer with, or not, and only organisers see that. This is built in code.

---

## 5. Stefan, developer: tools and agile (3:02.5 to 4:18.5)

### Slide 17 (3:02.5 to 3:10, 7.5s)

We decided to take the design-led route: the entire app as a Figma prototype, with core screens built in code.

### Slide 18 (3:10 to 3:17.5, 7.5s)

Sign-up uses the `signUp` method from Supabase Auth. The server checks the password rules, and any error it sends back shows inline.

### Slide 19 (3:17.5 to 3:26.5, 9s)

A Postgres function saves profile edits in a single transaction, so a failure changes nothing. Row-level security ensures you can only save your own.

### Slide 20 (3:26.5 to 3:34, 7.5s)

One insert via the Supabase client posts a role, and the database refuses it from anyone who isn't an organiser.

### Slide 21 (3:34 to 3:46.5, 12.5s)

Figma lets us quickly prototype before coding. TypeScript, React, and Tailwind are industry standard and familiar from another module. Supabase handles authentication and a database on a free tier, which suits a small charity.

### Slide 22 (3:46.5 to 3:54, 7.5s)

Row-level security enforces rules such as 'only organisers post roles' directly at the database layer, not just on the interface.

### Slide 23 (3:54 to 4:02, 8s)

Our GitHub Actions CI runs formatting, linting, tests and the build on every push, including database tests against a real Postgres.

### Slide 24 (4:02 to 4:18.5, 16.5s)

We worked in fortnightly sprints from user stories, each ending with a log task and a supervisor meeting. After the first, we swapped our custom backend for Supabase, so one developer could deliver it. Stories were only done when tests, accessibility checks and reviews passed.

---

## 6. Ravin, cyber security consultant: evaluation (4:18.5 to 5:31)

### Slide 25 (4:18.5 to 4:24.5, 6s)

We tested three aspects: usability, technical, and security, because people, code and data fail differently.

### Slide 26 (4:24.5 to 4:37.5, 13s)

In total, our designers tested the Figma prototype with 9 people outside of the team. One person opened "Forgot password" and couldn't get back, so we added a back button, and they found it clearer.

### Slide 27 (4:37.5 to 4:46.5, 9s)

Our CI automatically ran type and lint checks, 74 unit and component tests with accessibility checks, and 26 database tests on the access rules.

### Slide 28 (4:46.5 to 4:59, 12.5s)

During testing, we found that the server accepted a weak password, since only the interface checked it: risk R01. We enforced the password rules on the server, and now every push retests it.

### Slide 29 (4:59 to 5:08, 9s)

We identified 19 risks, ranked by likelihood and impact, each with a mitigation and an owner, because we store personal data under UK GDPR.

### Slide 30 (5:08 to 5:19, 11s)

Our plan has 21 security tests, each linked to a risk. ST 02 tested for role-based access, and passed. Any upcoming features already have tests planned for when they're built.

### Slide 31 (5:19 to 5:31, 12s)

ST 06 checks unauthorised requests: a volunteer sending a request to an organiser-only endpoint. The backend returns 403 Forbidden, and nothing changes in the database. Therefore, bypassing the interface does not work.

---

## 7. Rohit, project manager: next steps (5:31 to 5:53.5)

### Slide 32 (5:31 to 5:47.5, 16.5s)

Next we finish the build, starting with invites and cover. Version 2 adds 10 stories in 3 phases: turning up, taking part together, and recognition. QR check-in comes first since later features rely on the hours recorded. Lastly, we will do more testing before launch.

### Slide 33 (5:47.5 to 5:53.5, 6s)

Newcastle Clean Up: fair to all, easy to use, and worth coming back to. Thank you.
