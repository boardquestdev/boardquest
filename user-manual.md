# BoardQuest: Gamified AI-Assisted Board Reviewer
## Full User Manual Guide (Version 2.0)

| Document Details | Information |
| :--- | :--- |
| **Document Title** | BoardQuest Full User Manual |
| **Document Owner** | Southwestern University PHINMA — College of Medical Laboratory Science |
| **Program** | Medical Technologist Licensure Examination (MTLE) Review System |
| **Version & Date** | Version 2.0 — November 2026 |
| **Target Audience** | School Administrators, Deans, Subject Coordinators, Faculty Teachers, Review Center Staff, and Students |

---

## Table of Contents

- [I. Overview](#i-overview)
  - [A. End-to-End Process Flow](#a-end-to-end-process-flow)
  - [B. User Functions and Daily Responsibilities](#b-user-functions-and-daily-responsibilities)
- [II. Rationale](#ii-rationale)
- [III. Training Modality Selection](#iii-training-modality-selection)
  - [A. Recommended Five-Step Training Plan](#a-recommended-five-step-training-plan)
- [IV. System Setup and Navigation](#iv-system-setup-and-navigation)
  - [A. Sidebar Navigation and Layout](#a-sidebar-navigation-and-layout)
  - [B. User Account and Role Provisioning](#b-user-account-and-role-provisioning)
  - [C. Laboratory Subject Directory Setup](#c-laboratory-subject-directory-setup)
  - [D. Academic Calendar and Cohort Timelines](#d-academic-calendar-and-cohort-timelines)
  - [E. Viewing and Managing the Student Directory](#e-viewing-and-managing-the-student-directory)
  - [F. Viewing System Audit Logs as an Administrator](#f-viewing-system-audit-logs-as-an-administrator)
- [V. Content Creation and Editorial Review Pipeline](#v-content-creation-and-editorial-review-pipeline)
  - [A. Question Encoding Quotas & Faculty Tracker](#a-question-encoding-quotas--faculty-tracker)
  - [B. Authoring Practice Questions](#b-authoring-practice-questions)
  - [C. Excel / CSV Bulk Question Import](#c-excel--csv-bulk-question-import)
  - [D. Artificial Intelligence Question Paraphrasing](#d-artificial-intelligence-question-paraphrasing)
  - [E. Editorial Review and Approval Pipeline](#e-editorial-review-and-approval-pipeline)
  - [F. Shared Question Library & Printable Exam PDF Export](#f-shared-question-library--printable-exam-pdf-export)
  - [G. Student Guidance Hub](#g-student-guidance-hub)
- [VI. Examinee Learning and Gamified Arena](#vi-examinee-learning-and-gamified-arena)
  - [A. Dashboard](#a-dashboard)
  - [B. Study Subjects](#b-study-subjects)
  - [C. Quest Arena](#c-quest-arena)
  - [D. Leaderboards](#d-leaderboards)
  - [E. Performance Mastery](#e-performance-mastery)
  - [F. My Profile & Account Settings](#f-my-profile--account-settings)
- [VII. External Review Center Operations](#vii-external-review-center-operations)
  - [A. Candidate Roster Management and Batch Enrollment](#a-candidate-roster-management-and-batch-enrollment)
  - [B. Mock Exam Scheduling and Scorecard Dispatch](#b-mock-exam-scheduling-and-scorecard-dispatch)
- [VIII. Role and Permission Matrix](#viii-role-and-permission-matrix)
- [IX. Account Security and Verification](#ix-account-security-and-verification)
  - [A. Account Invitation and Initial Setup](#a-account-invitation-and-initial-setup)
  - [B. Self-Service Password Reset](#b-self-service-password-reset)
  - [C. Two-Step Verification for Administrative Users](#c-two-step-verification-for-administrative-users)
- [X. System Notifications](#x-system-notifications)
  - [A. In-App Notification Bell](#a-in-app-notification-bell)
  - [B. Desktop and Browser Alerts](#b-desktop-and-browser-alerts)
- [XI. Troubleshooting and Helpdesk Support](#xi-troubleshooting-and-helpdesk-support)
  - [A. Common Operational Issues and Diagnostic Solutions](#a-common-operational-issues-and-diagnostic-solutions)
  - [B. Frequently Asked Questions (FAQ)](#b-frequently-asked-questions-faq)
  - [C. Technical Support Escalation Pathway](#c-technical-support-escalation-pathway)
  - [D. Bug Reporting Protocol & Emergency Contact Information](#d-bug-reporting-protocol--emergency-contact-information)

---

## I. Overview

BoardQuest is a centralized online study and review platform created to help Southwestern University PHINMA students prepare for and pass the Medical Technologist Licensure Examination (MTLE). Traditional board review often relies on memorizing long answer keys and reading heavy stacks of printed notes. This old method leads to mental burnout, study fatigue, and high anxiety without building real hospital diagnostic skills. BoardQuest changes this experience by turning standard lesson materials into interactive, story-based quiz challenges, guided study schedules, and fun game battles.

The platform covers the six official Medical Technology laboratory subjects tested in the Philippine board exam:
1. **Clinical Chemistry** (20% of exam score)
2. **Microbiology & Parasitology** (20% of exam score)
3. **Hematology** (20% of exam score)
4. **Blood Banking / Immunohematology & Serology** (20% of exam score)
5. **Clinical Microscopy** (10% of exam score)
6. **Histopathology & Medical Technology Laws** (10% of exam score)

The system connects three main user portals: an **Administration Portal** for university leaders and teachers, a **Review Center Portal** for external partner review centers, and a **Student Web App** where reviewees study and take quizzes.

---

### A. End-to-End Process Flow

BoardQuest follows a simple, orderly sequence from initial school setup to final exam preparation. School administrators first set up the school identity and create the Dean's account. The Dean logs in to add teachers, map out subjects, and set question targets. Teachers write questions and submit them for review. Subject leads check each question for quality and approve them into the official question pool. Students then access these approved questions through fun study quests, while review centers run mock board exams and send out report cards. Finally, a technical support desk handles any software errors along the way.

```
[1. Superadmin]       --> Sets school branding & default color theme; creates Dean account.
       │
[2. Dean]             --> Logs in; adds Team Leads & Teachers; creates subjects & sets quotas.
       │
[3. Teacher]          --> Writes practice questions (single or spreadsheet); writes explanations.
       │
[4. Team Lead / Dean] --> Reviews questions in Review Queue (Approves or asks for revisions).
       │
[5. Master Library]   --> Approved questions go live for student games and printable paper tests.
       │
[6. Student]          --> Completes daily study quests, battles bosses, and checks predicted grades.
       │
[7. Review Center]    --> Enrolls candidate batches, schedules mock board exams, and emails grade slips.
       │
[8. Helpdesk Support] --> Assists users with questions, password resets, and software bug fixes.
```

*Figure 1.1: Complete BoardQuest Operational Process Flow*

---

### B. User Functions and Daily Responsibilities

Every user has clear duties to ensure review materials remain accurate, organized, and helpful:

- **Superadmin:** Sets up the website, enters the university name and logo, manages site colors, monitors system security logs, and creates the Academic Dean's account.
- **Dean:** Leads the academic board review program, creates teacher accounts, sets up the six subjects and lesson topics, assigns question quotas, enrolls student batches, and gives final approval on question banks.
- **Team Lead:** Acts as the subject coordinator and quality checker for an assigned subject, tracks teacher question quotas, reviews submitted questions for medical accuracy, and exports printable mock exams.
- **Teacher:** Writes original board exam practice questions, provides helpful explanations for every answer, uses spreadsheet bulk uploads, and advises students who need extra study help.
- **Review Center Coordinator:** Manages external review students grouped by school year, schedules diagnostic mock exams, and sends official grade slips to student emails.
- **Student (Aspirant):** Logs in daily to maintain study streaks, reads lecture materials, completes practice quests, plays boss battles, and reviews personal weak areas.

---

## II. Rationale

BoardQuest is designed to comply with Philippine educational and data privacy standards, including the **Data Privacy Act of 2012 (Republic Act 10173)** and the rules of the **Professional Regulation Commission (PRC)**. 

Because medical laboratory science directly affects patient care, practice questions cannot be published without strict quality control. BoardQuest uses a multi-step review process where questions must be checked and approved before students see them. This user manual gives everyone a single, clear guidebook to keep school procedures consistent, ensure student records remain private, and maintain high training standards across all departments.

---

## III. Training Modality Selection

To make sure everyone feels confident using BoardQuest, training is divided into two methods: **guided workshops** for school faculty and review center staff, and **interactive in-app tutorials** for students.

Guided workshops give teachers and coordinators real-time practice in writing questions, approving submissions, and managing student rosters. Meanwhile, students can explore the study quests, daily streak rewards, and game battles at their own pace from any computer, tablet, or phone.

### A. Recommended Five-Step Training Plan

1. **School Orientation (60 Minutes):** A virtual meeting introducing platform features, user roles, and student privacy guidelines.
2. **Role Walkthrough Sessions:** Practical demonstrations showing teachers how to author questions and showing coordinators how to review them.
3. **Hands-On Practice:** A practice session where faculty use sample test accounts to create questions, write notes, and approve test items.
4. **Student In-App Onboarding:** Simple on-screen tips that welcome students on their first login and guide them through starting their first quest.
5. **Ongoing Support:** Bi-weekly question-and-answer drop-in clinics and direct email support for any software concerns.

---

## IV. System Setup and Navigation

*This section guides school administrators on how to set up the website, move around the screens, add faculty members, configure the six Medical Technology subjects, schedule review dates, and keep student records organized.*

---

### A. Sidebar Navigation and Layout

The navigation sidebar is the main menu docked along the left side of the screen. It helps you quickly switch between dashboards, question tools, calendars, and student lists. To keep the screen clean and prevent confusion, the menu automatically adapts so you only see the buttons you are allowed to use. You can collapse the menu into small icons whenever you want more space on your screen.

```
+----------------------------------------------------------------------------------------------------+
|                                    NAVIGATION SIDEBAR BY USER ROLE                                 |
+-----------------------+-----------------------+-----------------------+----------------------------+
| SUPERADMIN            | DEAN                  | TEAM LEAD             | TEACHER                    |
+-----------------------+-----------------------+-----------------------+----------------------------+
| • Dashboard           | • Dashboard           | • Dashboard           | • Dashboard                |
| • Users               | • Users               | • Users               | • Subject                  |
| • Subject             | • Subject             | • Subject             | • Calendar                 |
| • Review Center       | • Review Center       | • Review Center       | • My Questions             |
| • Calendar            | • Calendar            | • Calendar            | • All Questions            |
| • Encoding Tracker    | • Encoding Tracker    | • Encoding Tracker    | • Students (View Only)     |
| • My Questions        | • My Questions        | • My Questions        | • Settings                 |
| • Review Questions    | • Review Questions    | • Review Questions    |                            |
| • All Questions       | • All Questions       | • All Questions       |                            |
| • Students            | • Students            | • Students            |                            |
| • Game Management     | • Game Management     | • Leaderboards        |                            |
| • Leaderboards        | • Leaderboards        | • Settings            |                            |
| • Logs Management     | • Logs Management     |                       |                            |
| • System Settings     | • System Settings     |                       |                            |
| • Settings            | • Settings            |                       |                            |
+-----------------------+-----------------------+-----------------------+----------------------------+
```

*Figure 4.1: Available Sidebar Navigation Items by User Role*

#### How to Use the Navigation Menu:
1. Open your web browser (Chrome, Edge, Firefox, or Safari) and go to the school web address: `https://admin.boardquest.swu.edu.ph`.
2. Sign in with your school email and password.
3. Locate the menu along the left edge of your screen.
4. Click the small **Arrow Toggle** at the top of the menu to switch between full text names and icon-only view.
5. Click any menu title to open that working screen.

---

### B. User Account and Role Provisioning

The User Account screen (`/faculty-management`) is where school administrators create and manage accounts for faculty members. Creating accounts in the proper order is essential: the Superadmin first creates the Dean's account, and then the Dean logs in to create accounts for Team Leads and Teachers. This structure makes sure every teacher is linked to the correct subject and given the right permissions.

```
+----------------------------------------------------------------------------------------------------+
|                                       ADD NEW USER WORKSPACE                                       |
+----------------------------------------------------------------------------------------------------+
|  Account Type:   (*) Internal Academic Staff         ( ) External Review Partner                   |
|                                                                                                    |
|  First Name:     [ Berndt Dennis            ]   Last Name:   [ Canaya                     ]        |
|  Email Address:  [ befa.canaya.swu@phinmaed.com                                           ]        |
|  Employee ID:    [ EMP-2026-0891            ]   Department:  [ Medical Laboratory Science ]        |
|                                                                                                    |
|  Assigned System Role:                                                                             |
|  [ DEAN / Academic Dean                                                                 v ]        |
|                                                                                                    |
|  Assigned Laboratory Subject Clusters:                                                            |
|  [X] Clinical Chemistry    [X] Microbiology    [X] Hematology    [X] Immunohematology & Serology   |
|                                                                                                    |
|  [ Cancel ]                                                            [ Save & Dispatch Invite ]  |
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.2: Adding a New Faculty User Account*

#### How to Add Users Step-by-Step:
1. **Superadmin Adds the Dean:**
   - On the sidebar, click **Users** under User Management (`/faculty-management`).
   - Click the red **+ Add User** button at the top right.
   - Enter the Dean's first name, last name, institutional email (`@phinmaed.com`), and employee ID number.
   - Under the Role dropdown, choose **DEAN**.
   - Click **Save & Dispatch Invite**. The system creates the account in **Active** status, generates a secure temporary password (e.g., `BQ-XXXXXX`), and sends an activation email with login instructions.
2. **Dean Adds Team Leads and Teachers:**
   - Once the Dean signs in with their temporary credentials and completes the first-time password setup, open **Users** from the sidebar.
   - Click **+ Add User** to add senior subject chairs and choose **TEAMLEAD**.
   - Click **+ Add User** to add question writers and choose **TEACHER**.
   - Select the laboratory subjects each teacher will handle and click **Save & Dispatch Invite**.

```
+-------------------+---------------------------------------------------------+---------------------------------------+
| ACCOUNT STATUS    | WHAT IT MEANS                                           | WHAT YOU CAN DO                       |
+-------------------+---------------------------------------------------------+---------------------------------------+
| Active            | Account is active; temporary password issued.           | User signs in & updates password.     |
| Deactivated       | Account temporarily suspended by school administrator.  | Click toggle to restore or edit info. |
+-------------------+---------------------------------------------------------+---------------------------------------+
```

*Table 4.1: User Account Status Guide (Active vs. Deactivated)*

> [!NOTE]
> Newly created accounts are immediately set to **Active** status with a generated temporary password. When the user logs in for the first time, the system prompts them to set their own permanent password before they can access any features.

---

### C. Laboratory Subject Directory Setup

The Subjects Directory & Modules Management screen (`/subject-management`) manages the six core Medical Technology subjects that exist in the system, along with their lesson modules, curriculum topics, and assigned faculty handlers. Reviewing and assigning faculty to these subjects is essential because all practice questions, reading modules, and student scores are organized directly under these existing subjects.

```
+----------------------------------------------------------------------------------------------------+
|                             SUBJECTS DIRECTORY & MODULES MANAGEMENT                                |
+----------------------------------------------------------------------------------------------------+
|  Search: [ Search subject or keywords...               ]   View: [ Card / Table Toggle ]  [+ Add Subject]
|                                                                                                    |
|  SUBJECT NAME                                 CATEGORY                   ACTIONS                   |
|  Clinical Chemistry                           Academic Major Category    [ View Details ] [Edit] [Del]
|  Microbiology                                 Academic Major Category    [ View Details ] [Edit] [Del]
|  Hematology                                   Academic Major Category    [ View Details ] [Edit] [Del]
|  Clinical Microscopy & Parasitology           Academic Major Category    [ View Details ] [Edit] [Del]
|  Immunology & Serology and Immunohematology   Academic Major Category    [ View Details ] [Edit] [Del]
|  Histopathology and Medtech Laws              Academic Major Category    [ View Details ] [Edit] [Del]
|                                                                                                    |
|  Showing 1 to 6 of 6 subjects                                              [ Items per page: 6 v ] |
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.3: Subjects Directory & Modules Management Screen*

```
+----------------------------------------------------------------------------------------------------+
|                                      CREATE SUBJECT DIALOG                                         |
+----------------------------------------------------------------------------------------------------+
|  (+) Create Subject                                                                                |
|  Add a new evaluation subject to the curriculum library.                                           |
|                                                                                                    |
|  Subject Name *                                                                                    |
|  [ e.g. Clinical Chemistry                                                                       ] |
|                                                                                                    |
|  Select Subject Icon                                                                               |
|  [ Flask ]  [ Spark ]  [ Drop ]  [ Microscope ]  [ Shield ]  [ Book ]  [ Pill ]  [ Stethoscope ]   |
|  [ Heart ]  [ DNA ]    [ Puzzle] [ Pen ]         [ Pulse ]   [ Sheet]  [ Cap ]   [ Open Book   ]   |
|                                                                                                    |
|  [ Cancel ]                                                                       [ Save Subject ] |
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.4: Create Subject Dialog Interface*

#### The Core Subjects in the System:
The platform includes the six official Medical Technology licensure subjects:
1. **Clinical Chemistry**
2. **Microbiology**
3. **Hematology**
4. **Clinical Microscopy & Parasitology**
5. **Immunology & Serology and Immunohematology**
6. **Histopathology and Medtech Laws**

#### How to Manage Subjects and Assign Handlers Step-by-Step:
1. **Navigating the Subject Directory:**
   - On the sidebar, click **Subject** under Learning Management (`/subject-management`).
   - Use the **Search Bar** to find specific subjects or use the toggle icon to switch between **Table View** and **Card Grid View**.
2. **Adding a New Subject (If Needed):**
   - Click the teal **+ Add Subject** button.
   - In the **Create Subject** window, type the **Subject Name** (e.g., *Clinical Chemistry*).
   - Select an icon from the **Select Subject Icon** grid.
   - Click **Save Subject**.
3. **Viewing Subject Details & Assigning Faculty Handlers:**
   - On any subject row or card, click **View Details** (eye icon) to open `/subject-management/:categoryId`.
   - On the **Overview** tab, review summary cards: *Evaluation Questions*, *Learning Modules*, and *Faculty Handlers*.
   - In the **Assigned Handlers** section, click **Assign Users to Subject** (or `+ Assign Users`) to select which Team Leads and Teachers are assigned to this subject.
4. **Managing Learning Modules (Lecture Notes):**
   - In the Subject Details view, click the **Learning Modules** tab.
   - Upload reading handouts or lecture PDFs that students can study before taking quizzes.
5. **Adding Curriculum Topics:**
   - From the Subject Details screen, click the **Topics** button in the header (or navigate to `/subject-management/:categoryId/topics`).
   - Click the **+ Add Topic** button to open the **Create Curriculum Topic** window.
   - Enter the **Topic Name** (e.g., *Carbohydrate Metabolism*, *Clinical Enzymology*, *Hemostasis*).
   - Click **Create Topic**. The topic appears in the curriculum list, ready for teachers to select when authoring questions.

---

### D. Academic Calendar and Cohort Timelines

The Calendar screen (`/calendar-management`) is a shared schedule that helps teachers, coordinators, and students keep track of important review milestones. It lets you post upcoming mock board exams, special review lectures, and official registration deadlines so students know what to prepare for and when.

```
+----------------------------------------------------------------------------------------------------+
|                                   ACADEMIC CALENDAR MANAGEMENT                                     |
+----------------------------------------------------------------------------------------------------+
|  [ Scheduled Review Periods & Mock Board Deadlines ]                   [ + Create Review Period ]  |
|                                                                                                    |
|  Title:          [ Comprehensive MTLE Final Mock Exam Series 1                            ]        |
|  Category:       [ Pre-board Mock Examination                                           v ]        |
|  Start Date:     [ 11/10/2026               ]   End Date:            [ 11/15/2026          ]        |
|  Target Cohort:  [ Graduating Class of 2027 - Batch Alpha                               v ]        |
|  Description:    [ Formal timed simulation covering all 6 board disciplines. Passmark 75%.]        |
|                                                                                                    |
|  Show on These Portals:                                                                            |
|  [X] Student App            [X] Admin Portal            [X] External Review Center Portal      |
|                                                                                                    |
|  [ Dismiss ]                                                                [ Publish to Calendar ]|
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.4: Scheduling a Review Period or Mock Exam*

#### How to Add an Event to the Calendar:
1. Click **Calendar** on the sidebar.
2. Click the red **+ Create Review Period** button at the top right.
3. Type the event title (such as *Pre-Board Mock Exam 1*).
4. Choose the category (*Mock Exam*, *Intensive Review*, or *Deadline*).
5. Pick the start and end dates from the date calendar.
6. Type guidelines or instructions for students in the description box.
7. Check the boxes for the portals where this event should appear (Student App, Admin Portal, Review Center).
8. Click **Publish to Calendar**. The schedule immediately appears on student and coordinator screens.

---

### E. Viewing and Managing the Student Directory

The Student Directory screen (`/student-management`) gives teachers and administrators a clear list of all enrolled reviewees. You can see each student's name, ID number, graduating batch, active study status, and overall test performance. You can also print out certified class lists whenever needed for school records.

```
+----------------------------------------------------------------------------------------------------+
|                                      STUDENT DIRECTORY DESK                                        |
+----------------------------------------------------------------------------------------------------+
|  Search: [ Search by name, email, or Student ID...     ]   Status: [ All Active v ]   [ + Enroll ] |
|                                                                                                    |
|  STUDENT NAME          STUDENT ID      COHORT / YEAR      EXAM STATUS           ACTIONS            |
|  Ethan Gabriel Rolloque 2023-0102       Batch 2027 (4th)   Passed (84.5% Score)  [ Profile ] [ PDF ]|
|  Lance Keith Canaya    2023-0105       Batch 2027 (4th)   Needs Review (72.0%)  [ Profile ] [ PDF ]|
|  Maria Clara Santos    2023-0188       Batch 2027 (4th)   At-Risk (64.2% Score) [ Profile ] [ PDF ]|
|                                                                                                    |
|  Showing 1-3 of 248 Enrolled Students                              [ Export Student List (PDF) ]   |
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.5: Student Directory Overview*

#### How to Enroll and Manage Students:
1. On the sidebar, click **Students** under Student Management.
2. **To Add One Student Manually:**
   - Click the red **+ Add Student** button.
   - Enter the student's full name, school email, permanent student ID, and school year.
   - Click **Register Student**. The system creates their account and emails login instructions.
3. **To Add Many Students via Spreadsheet:**
   - Click **Import Students (CSV)**.
   - Upload your student spreadsheet containing columns: `studentId, firstName, lastName, email, cohortYear, section`.
   - Click **Confirm Batch Enrollment**.
4. **To Print or Save a Class List:**
   - Click **Export Student List (PDF)** to download an official class roster.

---

### F. Viewing System Audit Logs as an Administrator

The Activity Logs screen (`/logs-management`) gives administrators and university leadership a real-time, live activity record of everything happening across the system. It tracks sign-in events, first-time password setups, data privacy agreements, and security alerts. This tool helps ensure system security, detects suspicious login attempts, and provides verifiable activity proof during official school audits.

```
+----------------------------------------------------------------------------------------------------+
|                                           ACTIVITY LOGS                                            |
+----------------------------------------------------------------------------------------------------+
|  Monitor system events and user activity trail: • INFO • WARN • ERROR • FATAL                      |
|                                                     [ Refresh ]   [ Export CSV ]   [ Clear Logs ]  |
|                                                                                                    |
|  [ TOTAL VOLUME ]     [ INFO LOGS ]     [ WARN LOGS ]     [ ERROR LOGS ]    [ FATAL LOGS ]         |
|  206                  148               58                0                 0                      |
|  Recorded log streams Operational events Rate & warnings  Handled errors    Critical outages       |
|                                                                                                    |
|  Filter by Log Level:                                                                              |
|  ( ALL )  ( INFO )  ( WARN )  ( ERROR )  ( FATAL )      Search: [ Search log messages, users...  ] |
|                                                                                                    |
|  >_ LIVE AUDIT STREAM (1-20 OF 206 ENTRIES)                                   Auto-refresh active (5s)
|                                                                                                    |
|  LEVEL  ACTION / EVENT          SERVICE        DATE & TIME          DESCRIPTION           USER / IP
|  INFO   USER_LOGIN_SUCCESS      AuthService    Oct 28, 2026 02:46   Superadmin logged in  user@swu  
|  WARN   RC_AUTH_LOGIN_FAILED    RCAuthService  Oct 27, 2026 04:15   Invalid RC password   rep@mail  
|  INFO   USER_FIRST_LOGIN_SETUP  AuthService    Oct 27, 2026 04:54   Completed setup & DSA lead@swu  
|  INFO   USER_TERMS_ACCEPTED     AuthService    Oct 27, 2026 04:53   Accepted terms & RA   lead@swu  
+----------------------------------------------------------------------------------------------------+
```

*Figure 4.6: Activity Logs & Live Audit Stream Interface*

#### Summary Cards Across the Top:
1. **Total Volume:** Total number of recorded events in the log history.
2. **INFO Logs:** Routine operational events (successful logins, first-time onboarding, accepted terms).
3. **WARN Logs:** Warnings and security alerts (such as failed sign-ins or incorrect passwords).
4. **ERROR Logs:** Handled system errors or request exceptions.
5. **FATAL Logs:** Severe disruptions or critical system issues.

#### How to Inspect and Filter Activity Logs Step-by-Step:
1. **Navigate to the Screen:**
   - On the sidebar, click **Logs Management** under System & User (`/logs-management`).
2. **Filter by Log Severity Level:**
   - Click **ALL** to view every recorded event.
   - Click **INFO** to review normal daily activities like successful faculty and coordinator sign-ins.
   - Click **WARN** to quickly inspect security warnings, such as repeated failed login attempts.
   - Click **ERROR** or **FATAL** to check for any software failures.
3. **Search Specific Users or Actions:**
   - Use the **Search Bar** on the right side of the filter bar.
   - Type an email address (e.g., `boardquest.swu@gmail.com`), an IP address, or an action name (e.g., `USER_LOGIN_SUCCESS`).
4. **Inspect Detailed Event Metadata:**
   - Click the small **Chevron Down Arrow** on the far right of any log row to expand the entry and inspect the full computer and connection details.
5. **Exporting or Clearing History:**
   - Click **Export CSV** to download a spreadsheet copy for official institutional compliance records.
   - Click **Clear Logs** if you need to safely purge old log history (restricted to Superadmin).

---

## V. Content Creation and Editorial Review Pipeline

*This section explains how teachers write practice questions, how the system tracks authoring targets, how Team Leads review submissions for accuracy, and how approved questions are compiled into official mock tests.*

---

### A. Question Encoding Quotas & Faculty Tracker

The Encoding Tracker (`/question-bank/encoding-tracker`) is a progress dashboard that helps the Dean and Team Leads assign and monitor question writing goals for each teacher. It keeps track of how many questions have been written, how many are approved, and makes sure questions are well-balanced between simple memory recall and real-life clinical problem solving.

```
+----------------------------------------------------------------------------------------------------+
|                                     FACULTY ENCODING TRACKER                                       |
+----------------------------------------------------------------------------------------------------+
|  Academic Term: [ 1st Term SY 2026-2027 v ]       Target per Teacher: [ 50 Questions / Term ]      |
|                                                                                                    |
|  TEACHER NAME        SUBJECT               PROGRESS         RECALL (60%)   CASE SCENARIOS (40%)    |
|  Prof. Maria Santos  Clinical Chemistry    48 / 50 (96%)    30 Questions   18 Questions            |
|  Prof. Lance Canaya  Microbiology          22 / 50 (44%)    18 Questions    4 Questions (Behind)   |
|  Prof. Ethan Rolloque Hematology           50 / 50 (100%)   30 Questions   20 Questions (Complete) |
|                                                                                                    |
|  Recommended Target Ratio: [ 60% Basic Recall Questions ]  /  [ 40% Situational Case Questions ]   |
+----------------------------------------------------------------------------------------------------+
```

*Figure 5.1: Question Writing Progress Tracker*

#### How to Use the Encoding Tracker:
1. On the sidebar, click **Encoding Tracker** under Question Bank.
2. Check the progress bars for each teacher and subject area.
3. Look at the balance of questions:
   - **Basic Recall (Target: 60%):** Tests memory of lab normal values, formulas, and terminology.
   - **Situational Cases (Target: 40%):** Presents patient symptoms and lab results to test diagnosis skills.
4. Identify any subjects that are running behind schedule and remind assigned teachers to submit their drafts.

---

### B. Authoring Practice Questions

The My Questions screen (`/question-bank/my-questions`) is where teachers create practice test questions. A good board review question needs a clear question stem, four plausible choices, one indisputably correct answer, and an in-depth clinical explanation. The explanation is especially important because students read it during their study quests to understand why an answer is right or wrong.

```
+----------------------------------------------------------------------------------------------------+
|                                    WRITE A PRACTICE QUESTION                                       |
+----------------------------------------------------------------------------------------------------+
|  Subject: [ Clinical Chemistry v ]   Topic: [ Carbohydrate Metabolism v ]                          |
|  Difficulty: [ Medium v ]            Type:  (*) Patient Case Scenario   ( ) Basic Recall           |
|                                                                                                    |
|  Question Text:                                                                                    |
|  [ A 45-year-old male with increased thirst and urination has a fasting plasma glucose of         ]
|  [ 142 mg/dL. A repeat test the next day shows 138 mg/dL. What is the clinical diagnosis?         ]
|                                                                                                    |
|  Answer Choices:                                                                                   |
|  ( ) Option A: [ Impaired Fasting Glucose                                            ]             |
|  (*) Option B: [ Diabetes Mellitus                                                   ] [ CORRECT ] |
|  ( ) Option C: [ Normal Blood Sugar                                                  ]             |
|  ( ) Option D: [ Temporary Stress Glycosuria                                         ]             |
|                                                                                                    |
|  Helpful Clinical Explanation:                                                                     |
|  [ Under ADA criteria, fasting blood sugar of 126 mg/dL or higher confirmed on two separate days   ]
|  [ confirms Diabetes Mellitus. Impaired fasting glucose is only between 100 to 125 mg/dL.          ]
|                                                                                                    |
|  Picture Attachment: [ Choose File ] (Smear image, microscope photo, or graph - Max 5MB)           |
|                                                                                                    |
|  [ Save as Private Draft ]                                            [ Submit for Peer Review ]   |
+----------------------------------------------------------------------------------------------------+
```

*Figure 5.2: Writing a New Practice Question*

#### How to Write a Question Step-by-Step:
1. Open **My Questions** on the sidebar and click **+ Add Question**.
2. Select the **Subject** and specific **Topic** from the dropdown lists.
3. Choose the **Difficulty** (*Easy*, *Medium*, or *Hard*).
4. Select the question type: **Basic Recall** (definitions/values) or **Patient Case Scenario** (clinical story).
5. Type your question clearly into the main text box.
6. Enter the text for choices **A, B, C, and D**.
7. Click the small circular radio button next to the single correct choice.
8. In the **Explanation** box, explain clearly why the correct answer is right and why the other choices are incorrect.
9. *(Optional)* Click **Upload Picture** if your question references a blood smear or microscope slide.
10. Click **Submit for Peer Review**. The question is saved and sent to your Team Lead for inspection.

---

### C. Excel / CSV Bulk Question Import

The Bulk Import tool lets teachers upload dozens of questions at once using a simple spreadsheet template. This saves time during initial setup when transferring large existing question banks into BoardQuest.

```
+----------------------------------------------------------------------------------------------------+
|                                    SPREADSHEET QUESTION UPLOADER                                   |
+----------------------------------------------------------------------------------------------------+
|  Step 1: Download Standard Template:               [ Download Sample Template (.CSV) ]             |
|                                                                                                    |
|  Step 2: Choose Subject:                           [ Hematology                               v ]  |
|                                                                                                    |
|  Step 3: Upload Spreadsheet:                       [ Drag & Drop your file here ]                  |
|                                                    [ Choose Spreadsheet File (CSV) ]               |
|                                                                                                    |
|  Check Results:                                                                                    |
|  [ Checked OK ] 50 Questions Found  •  [ Checked OK ] Column Headers Match  •  [ Checked OK ] Keys |
|                                                                                                    |
|  [ Cancel ]                                                              [ Confirm & Save Drafts ] |
+----------------------------------------------------------------------------------------------------+
```

*Figure 5.3: Bulk Question Upload Tool*

#### Spreadsheet Column Layout:
Your spreadsheet columns must be named in this exact order:
```csv
question,optionA,optionB,optionC,optionD,correctAnswer,explanation,difficulty,cognitiveLevel,topic
```

```
+-------------------+-----------------------------------+--------------------------------------------+
| COLUMN NAME       | ACCEPTED VALUES                   | WHAT TO REMEMBER                           |
+-------------------+-----------------------------------+--------------------------------------------+
| question          | Plain text                        | Write complete question sentence.          |
| optionA           | Plain text                        | First answer choice.                       |
| optionB           | Plain text                        | Second answer choice.                      |
| optionC           | Plain text                        | Third answer choice.                       |
| optionD           | Plain text                        | Fourth answer choice.                      |
| correctAnswer     | A, B, C, or D                     | Must be a single capital letter.           |
| explanation       | Plain text                        | Provide clinical reason for the answer.    |
| difficulty        | EASY, MEDIUM, or HARD             | Write in CAPITAL letters.                  |
| cognitiveLevel    | LOTS or HOTS                      | LOTS = Recall; HOTS = Case Scenario.       |
| topic             | Existing topic name               | Must match topic name spelled in system.   |
+-------------------+-----------------------------------+--------------------------------------------+
```

*Table 5.1: Spreadsheet Format Guidelines*

#### How to Upload Questions in Bulk:
1. In **My Questions**, click the **Bulk Import** tab.
2. Click **Download Sample Template**.
3. Open the file in Excel or Google Sheets, type your questions, and save as `.csv`.
4. Choose the destination **Subject** from the dropdown.
5. Click **Choose Spreadsheet File** and select your file.
6. The system checks every line for errors. If an error is found, a red note will show you which row and column need fixing.
7. Once verified, click **Confirm & Save Drafts**.

---

### D. Artificial Intelligence Question Paraphrasing

The AI Question Paraphrasing tool helps teachers transform simple memory questions into rich patient case studies. By generating realistic clinical stories based on the same medical concept, this tool prevents students from simply memorizing fixed question wording.

#### How to Use the AI Paraphrasing Tool:
1. Find any draft question in your list and click **Synthesize with AI**.
2. The AI assistant reads the core concept and creates a real-world patient vignette with revised choices.
3. Compare the original question on the left with the AI-generated scenario on the right.
4. Verify that the medical information, lab values, and explanation are accurate.
5. Choose your saving option:
   - **Apply Synthesis:** Replaces your draft with the new scenario.
   - **Save Both:** Keeps your original recall question and adds the new case study as a separate question.

---

### E. Editorial Review and Approval Pipeline

The Review Questions screen (`/question-bank/review-questions`) is a quality control checkpoint where Team Leads and the Dean inspect questions before they go live. This review ensures that questions are medically accurate, have plausible choices, and do not contain confusing wording.

```
+----------------------------------------------------------------------------------------------------+
|                                    QUESTION REVIEW WORKSPACE                                       |
+----------------------------------------------------------------------------------------------------+
|  Subject: [ Hematology v ]      Type: [ Case Scenario v ]      Author: [ Prof. Rolloque v ]        |
|                                                                                                    |
|  Question 5 of 20 Pending Review                                           Status: PENDING REVIEW  |
|  Question Stem: "A patient's blood smear reveals microcytic red blood cells, marked target cells,  |
|                  and basophilic stippling. Serum ferritin is elevated. What is the diagnosis?"     |
|                                                                                                    |
|  Choices:  (A) Iron Deficiency Anemia  (*) (B) Thalassemia Major  (C) Lead Poisoning  (D) Anemia   |
|  Explanation: "Thalassemia presents with normal or high ferritin, unlike iron deficiency..."        |
|                                                                                                    |
|  Reviewer Notes / Suggestions:                                                                     |
|  [ Option D is too vague. Please write 'Sideroblastic Anemia' instead of just 'Anemia'.           ]
|                                                                                                    |
|  [ Request Changes from Teacher ]                                     [ Approve & Publish Question]|
+----------------------------------------------------------------------------------------------------+
```

*Figure 5.4: Question Peer Review Workspace*

#### How to Review Questions:
1. Click **Review Questions** on the sidebar.
2. Filter the list by Subject or Author to locate pending submissions.
3. Click a question to open the review card.
4. Read the stem, verify the answer key, and check the explanation.
5. **If the question is accurate and ready:** Click **Approve & Publish Question**. The item is marked `APPROVED` and immediately becomes available for students to practice.
6. **If the question needs improvement:** Type clear guidance in the **Reviewer Notes** box and click **Request Changes from Teacher**. The question returns to the author's list marked `PENDING_REVISION`.

---

### F. Shared Question Library & Printable Exam PDF Export

The Shared Library screen (`/question-bank/shared-library`) is a master repository containing all approved questions. From here, faculty can search through questions across all subjects and generate printed mock board exams with answer keys for classroom use.

#### How to Export a Paper Exam:
1. On the sidebar, click **All Questions** under Question Bank.
2. Use the search bar or filters to select questions by subject, difficulty, or topic.
3. Check the boxes next to the questions you want, or click **Select All Filtered**.
4. Click the red **Export Exam to PDF** button.
5. In the export window:
   - Enter your exam title (e.g., *Clinical Chemistry Pre-Board Exam 1*).
   - Choose your format: *Questions Only*, *Questions with Answer Key*, or *Questions with Full Explanations*.
   - Check **Include Topic Summary Table** to show the distribution of topics.
6. Click **Download PDF**. The system produces a formatted document ready for printing.

---

### G. Student Guidance Hub

The Guidance Hub screen allows academic leaders and faculty advisers to identify students who are struggling with specific subjects and assign them direct coaching help.

#### How to Setup Student Guidance:
1. Open **Students** from the sidebar and click the **Guidance Desk** tab.
2. Check the list of students flagged with low accuracy scores in specific subjects.
3. Click **Assign Mentor** and choose a faculty teacher to advise them.
4. Set the status to *Pending*, *In Progress*, or *Resolved*.
5. Record notes summarizing the advising session, recommended study topics, and follow-up dates.
6. Click **Save Advisory Record**.

---

## VI. Examinee Learning and Gamified Arena

*This section explains how students use BoardQuest to study lesson materials, plan their study schedules, answer practice questions in fun game modes, and track their board exam readiness.*

---

### A. Dashboard

The Student Dashboard is the home screen for reviewees. It provides an immediate overview of their exam countdown, attendance streaks, daily question goals, and today's study focus.

#### What Students Do on the Dashboard:
1. **Claim Daily Reward:** On your first login each day, click **Claim Reward** in the pop-up window to record attendance, maintain your study streak, and earn bonus experience points (XP).
2. **Check Exam Countdown:** Look at the top countdown banner showing days remaining until your board exam. Click the pencil icon to change your target exam date.
3. **Continue Study:** Click **Resume Learning** to jump back into lecture notes, or click **Enter Quest Arena** to start practicing questions.

---

### B. Study Subjects

The Study Subjects portal divides exam preparation into two helpful sections: reading lecture notes and planning a personalized study calendar.

```
+----------------------------------------------------------------------------------------------------+
|                                 STUDY BLOCK SCHEDULING WIZARD                                      |
+----------------------------------------------------------------------------------------------------+
|  Subject:       [ Hematology (20% of Board Exam)                                              v ]  |
|  Dates:         [ 11/01/2026               ] to [ 11/15/2026               ]  (14-Day Preset)       |
|  Priority:      (*) High Priority          ( ) Normal Priority       ( ) Review Only               |
|  Daily Goal:    [ 50 Questions per Day     ]    Target Score:        [ 85% Passing Accuracy        ]
|  Personal Note: [ Focus on Coagulation Tests, Smear Identification, and Anemias                    ]
|                                                                                                    |
|  [ Cancel ]                                                                [ Save Study Plan ]     |
+----------------------------------------------------------------------------------------------------+
```

*Figure 6.1: Student Study Plan Scheduler*

#### 1. Reading Lecture Modules:
- On the **Syllabus Curriculum** tab, click any subject card (e.g., *Hematology*).
- Click any lesson module to open the online PDF reader.
- Read notes, diagrams, and summary slides. Click **Mark as Completed** when finished.

#### 2. Setting Up a Study Schedule:
- Switch to the **Study Schedule & Timeline** tab.
- Click **+ Schedule Subject Block**.
- Choose your target subject, review dates (or click presets like `+7 Days`, `+14 Days`), and priority level.
- Enter your daily question goal (e.g., 50 questions per day) and accuracy target.
- Click **Save Study Plan**. Color-coded study bars will appear on your calendar.

---

### C. Quest Arena

The Quest Arena is the gaming center of BoardQuest, where answering board review questions unlocks stages, levels up your character, and defeats animated subject bosses.

#### 1. Character & Audio Settings:
- Click the **Settings Gear** at the top right of the arena screen.
- **Character:** Enter your in-game nickname and choose your avatar: **Male Knight** or **Female Warrior**.
- **Audio:** Adjust sound effects and background music volume sliders.

#### 2. Three Game Modes:
Choose a subject island and click **Enter Arena**:
- **Learning Mode (Guided Practice):** Questions advance through three waves (Wave 1: Easy, Wave 2: Medium, Wave 3: Hard). You get immediate green (correct) or red (wrong) feedback after each answer. Click **Ask AI** under any question for a step-by-step clinical explanation.
- **Test Mode (Timed Simulation):** Replicates real board exam conditions. Questions are timed, and answer explanations are hidden until you finish the entire test. Review missed items in the **Battle Log**.
- **Boss-Battle Mode (Turn-Based Combat):** You fight an animated departmental boss. Correct answers damage the boss; incorrect answers damage you:
  - **Heavy Attack:** Hard question. Deals big damage and breaks boss shields, but deals heavy damage to you if you answer incorrectly.
  - **Normal Attack:** Medium question. Standard damage (blocked when the boss is shielded).
  - **Defend / Heal:** Easy question. Heals your health points (HP) and cures poison; deals no damage to the boss.
  - *Boss Tactics:* The boss enters **Aggressive Phase** at 60% health (deals double damage) and **Enraged Phase** below 20% health (heals 5% health each turn). A **Boss Shield** appears every 4 turns and can only be broken by a correct Heavy Attack. Missing an answer carries a 25% chance of **Poison**, which drains health until you use Defend/Heal.

---

### D. Leaderboards

The Leaderboard (Global Hall of Fame) shows top student scores, rank titles, accumulated points, and daily streaks. It creates healthy motivation among graduating classmates. Click **View Rank Tiers** to see point requirements for each tier (*Novice Aspirant* $\rightarrow$ *Medical Intern* $\rightarrow$ *Board Qualifier* $\rightarrow$ *Topnotcher*).

---

### E. Performance Mastery

Performance Mastery is your diagnostic scorecard screen:
1. Click **View MTLE Scorecard** to see your predicted General Weighted Average (GWA) and board pass estimate (*Passed*, *Conditional*, or *At-Risk*).
2. Read your **AI Diagnostic Prescription**, which highlights specific topics where you made mistakes.
3. Click **Drill Deficient Topic** to immediately launch a focused practice session featuring questions exclusively from your weakest area.

---

### F. My Profile & Account Settings

1. Open **My Profile** to review character combat stats (Health, Defense, Attack Power), badges, and study streaks.
2. Click **Achievements** to see earned reward badges (such as *Hematology Virtuoso* or *Streak Master*).
3. Click the **Settings Gear** to update your daily question goals, dark/light theme, or password.
4. Click **Log Out** when finished.

---

## VII. External Review Center Operations

*This section explains how partner review centers access their dedicated portal (`apps/review-center`) to manage their enrolled candidates by school year, set mock exam schedules, record assessment scores, and issue authenticated grade slips.*

---

### A. Candidate Roster Management and Batch Enrollment

Review Center Coordinators use a dedicated, private web portal that allows them to manage external reviewees without viewing internal university files. Review candidates are organized by official School Year batches (such as *S.Y. 2027–2028*).

```
+----------------------------------------------------------------------------------------------------+
|                                    CANDIDATE ROSTER DIRECTORY                                      |
+----------------------------------------------------------------------------------------------------+
|  Active School Year: [ S.Y. 2027-2028 v ]   [ + New School Year ]                 [ + Add Student ]|
|  Search: [ Search student name, email, or student ID...              ]   Status: [ All Statuses v ]|
|                                                                                                    |
|  CANDIDATE NAME         STUDENT ID     ENROLLED DATE     EXAMS TAKEN        STATUS     ACTIONS     |
|  Juan Dela Cruz         2027-0102      09/12/2026        3 Assessments      Enrolled   [View] [Edit|
|  Maria Clara Santos     2027-0181      09/14/2026        3 Assessments      Enrolled   [View] [Edit|
|                                                                                                    |
|  Showing 1-2 of 180 Candidates in S.Y. 2027-2028                   [ Download Roster Template ]   |
+----------------------------------------------------------------------------------------------------+
```

*Figure 7.1: Review Center Candidate Directory by School Year*

#### How to Add and Manage Reviewee Cohorts:
1. **Accessing the Portal:**
   - Open the Review Center web address: `https://review.boardquest.swu.edu.ph`.
   - Sign in with the coordinator email and temporary password issued by the university Superadmin.
   - Accept the online **Data Sharing Agreement (DSA)** and update your password on your first sign-in.
2. **Selecting or Creating a School Year:**
   - On the sidebar, click **Enrolled Students** under Student Management (`/candidates`).
   - The system displays the active school year. To create a new review batch, click **+ New School Year**, enter the term (e.g., `2027-2028`), and confirm.
3. **Adding Candidates (Individual Form or Bulk CSV):**
   - Click the red **+ Add Student** button (`/candidates/:schoolYear/add`).
   - **Individual Tab:** Enter the student's legal first name, last name, email address, permanent student ID, and target school year, then click **Register Student**.
   - **Bulk Import Tab:** Click **Download Sample CSV**, fill out the spreadsheet columns (`studentId, firstName, lastName, email, schoolYear`), upload the file, and click **Validate and Enroll**. The system generates candidate accounts and automatically emails welcome links.

---

### B. Mock Exam Scheduling and Scorecard Dispatch

Review centers can schedule mock board examinations, enter or bulk-upload candidate test scores, and dispatch official grade slips with comparative cohort rankings.

```
+----------------------------------------------------------------------------------------------------+
|                                   ASSESSMENT SCORES & GRADE SLIPS                                  |
+----------------------------------------------------------------------------------------------------+
|  Assessment: [ Diagnostic Mock Exam 3 - Clinical Chemistry       ]   Pass Cutoff: [ 75.0% Minimum ]|
|  Enrolled: 180 Candidates   •   Submissions: 175 Recorded   •   Class Average: 160.0 / 200 (80.0%) |
|                                                                                                    |
|  [ Upload Scores (CSV) ]           [ Download Score Template ]           [ Email Slips to All ]    |
|                                                                                                    |
|  STUDENT NAME        STUDENT ID    RAW SCORE      PERCENTAGE     STATUS     GRADE SLIP ACTIONS     |
|  Juan Dela Cruz      2027-0102     151 / 200      75.5%          PASSED     [ Grade Slip PDF ]     |
|  Maria Clara Santos  2027-0181     182 / 200      91.0%          PASSED     [ Grade Slip PDF ]     |
|  Pedro Penduko       2027-0195     134 / 200      67.0%          AT-RISK    [ Grade Slip PDF ]     |
+----------------------------------------------------------------------------------------------------+
```

*Figure 7.2: Review Center Assessment Scores & Grade Slip Dispatch*

```
+----------------------------------------------------------------------------------------------------+
|                                    OFFICIAL GRADE SLIP PREVIEW                                     |
+----------------------------------------------------------------------------------------------------+
|  SWU PHINMA PARTNER REVIEW CENTER                                      OFFICIAL GRADE SLIP        |
|  Candidate Assessment & Licensure Readiness Summary                                                |
|                                                                                                    |
|  Candidate: Juan Dela Cruz (ID: 2027-0102)                School Year: 2027-2028                   |
|  Assessment: Diagnostic Mock Exam 3                       Discipline: Clinical Chemistry           |
|                                                                                                    |
|  ASSESSMENT SCORE: 151 / 200 (75.5%)                                      STATUS: PASSED           |
|                                                                                                    |
|  COHORT COMPARATIVE METRICS:                                                                       |
|  Class Average: 160.0    Class Median: 160.0       Class Mode: Uniform     Percentile Rank: 25.0th |
|                                                                                                    |
|  [ Print / Save PDF ]                                                           [ Email to Student]|
+----------------------------------------------------------------------------------------------------+
```

*Figure 7.3: Review Center Official Candidate Grade Slip Preview*

#### Step-by-Step Scheduling and Score Reporting Guide:
1. **Scheduling a Mock Examination:**
   - Open **Calendar** on the sidebar (`/calendar`).
   - Toggle between Month, Week, or Day views and click on the target test date.
   - In the event drawer, enter the exam title, select the laboratory subject, set start/end times, and choose a color label.
   - Click **Save Event** to broadcast the mock exam date on candidate schedules.
2. **Navigating the Scores Dashboard:**
   - On the sidebar, click **Scores & Grades** (`/scores`).
   - Review high-level statistics: *Total Candidates*, *Active Assessments*, *Average Score*, and *Overall Pass Rate*.
   - Under the **MTLE Subjects Directory**, click any subject (e.g., *Clinical Chemistry*) to open its assessment list (`/scores/subject/:subjectSlug`).
3. **Recording Scores and Uploading CSV Data:**
   - Click on the completed assessment to open the **Assessment Scores Table** (`/scores/assessment/:assessmentId`).
   - To upload scores in bulk, click **Download Score Template**, enter candidate raw scores, click **Upload Scores (CSV)**, and confirm.
   - To adjust an individual score, click on the student's score cell to enter values manually.
4. **Dispatching Official Grade Slips:**
   - **Single Grade Slip:** Click **Grade Slip PDF** on any student's row. A modal displays the official report card showing their raw score, passing status (75% cutoff), and class comparison metrics (Mean, Median, Mode, and Percentile Rank). Click **Print / Save PDF** or click **Email to Student**.
   - **Batch Email Dispatch:** Click the red **Email Slips to All** button at the top right of the scores table. The system automatically sends individualized grade slip PDFs to all candidate email inboxes.

---

## VIII. Role and Permission Matrix

This table shows what each user role is permitted to do across the platform:

```
+------------------------------------+------------+--------+-----------+---------+---------------+---------+
| SYSTEM FEATURE / CAPABILITY        | SUPERADMIN |  DEAN  | TEAM LEAD | TEACHER | REVIEW CENTER | STUDENT |
+------------------------------------+------------+--------+-----------+---------+---------------+---------+
| Website Branding, Colors & Theme   |    YES     |  YES   |    NO     |   NO    |      NO       |   NO    |
| Create Dean Account                |    YES     |   NO   |    NO     |   NO    |      NO       |   NO    |
| Add Teachers & Team Leads          |    YES     |  YES   |    YES    |   NO    |      NO       |   NO    |
| Setup Subjects & Topics            |    YES     |  YES   |    YES    |   NO    |      NO       |   NO    |
| Set Question Encoding Quotas       |    YES     |  YES   |    YES    |   NO    |      NO       |   NO    |
| Author Practice Questions          |    YES     |  YES   |    YES    |   YES   |      NO       |   NO    |
| Review & Approve Questions         |    YES     |  YES   |    YES    |   NO    |      NO       |   NO    |
| Print Mock Exam Questionnaires     |    YES     |  YES   |    YES    |   YES   |      NO       |   NO    |
| Configure Game Rules & Bosses      |    YES     |  YES   |    NO     |   NO    |      NO       |   NO    |
| Enroll University Students         |    YES     |  YES   |    YES    |   YES   |      NO       |   NO    |
| Manage Academic Calendar           |    YES     |  YES   |    YES    |   YES   |      NO       |   NO    |
| Register Partner Review Centers    |    YES     |  YES   |    YES    |   NO    |      NO       |   NO    |
| Manage Review Center Rosters       |    NO      |   NO   |    NO     |   NO    |     YES       |   NO    |
| Schedule Review Center Mock Exams  |    NO      |   NO   |    NO     |   NO    |     YES       |   NO    |
| Email Grade Slips to Candidates    |    NO      |   NO   |    NO     |   NO    |     YES       |   NO    |
| Play Quests & Boss Battles         |  OPTIONAL  |OPTIONAL| OPTIONAL  |OPTIONAL |      NO       |  YES    |
| View System Security Audit Logs    |    YES     |  YES   |    NO     |   NO    |      NO       |   NO    |
+------------------------------------+------------+--------+-----------+---------+---------------+---------+
```

*Table 8.1: Platform Role and Permission Access Matrix*

---

## IX. Account Security and Verification

*This section explains how accounts are protected, how to complete your first sign-in, and how to safely recover a forgotten password.*

---

### A. Account Invitation and Initial Setup

When an administrator creates your account, you will receive an invitation email containing a secure activation link:
1. Open your school email and look for the subject: **Welcome to BoardQuest - Account Activation**.
2. Click **Set Password and Activate Account**.
3. Choose a strong password containing:
   - At least 10 characters.
   - At least one uppercase letter and one lowercase letter.
   - At least one number and one special symbol (`!@#$%^&*`).
4. Retype your password to confirm and click **Complete Registration**.

---

### B. Self-Service Password Reset

If you forget your password, you can reset it quickly without waiting for administrator assistance:
1. On the login screen, click **Forgot Password?**.
2. Enter your registered email address and click **Send Recovery Link**.
3. Open the email message and click **Reset Password**.
   > [!NOTE]
   > For safety, the reset link expires in **5 minutes**. Please click it as soon as you receive the email.
4. Enter and confirm your new password, then click **Update Password**. For your protection, all active logins on other computers or phones will be logged out immediately.

---

### C. Two-Step Verification for Administrative Users

Administrative accounts (Superadmin and Dean) require a six-digit verification code when performing sensitive security actions:
1. Enter your registered email and password.
2. Check your phone authenticator app or email for the six-digit code.
3. Type the code into the prompt and click **Verify Session** to complete login.

---

## X. System Notifications

*This section describes how BoardQuest keeps you informed of pending tasks, exam dates, and student needs.*

---

### A. In-App Notification Bell

The **Notification Bell** is located at the top-right corner of every screen. A small red number shows how many unread alerts you have. Clicking an alert takes you directly to the relevant question, student profile, or calendar event.

### B. Desktop and Browser Alerts

When you sign in for the first time, your web browser may ask: *"Allow BoardQuest to show notifications?"*. Click **Allow**. This enables instant pop-up notifications on your computer screen whenever a teacher submits a question or a mock exam deadline approaches, even if you are working in another browser tab.

---

## XI. Troubleshooting, Bug Reporting and Helpdesk Support

*This section provides simple answers for common issues, outlines who to call for help, and explains how to report a technical bug to the development team.*

---

### A. Common Operational Issues and Diagnostic Solutions

| Problem Encountered | Likely Cause | Simple Solution |
| :--- | :--- | :--- |
| **A menu button does not appear on my sidebar** | Your account does not have permission for that feature. | Ask your Dean or Administrator to check your assigned role. |
| **Spreadsheet upload fails during question import** | Column headers are misspelled, answer keys are lowercase, or topics don't match. | Download a fresh sample template. Make sure answer keys are capital letters (`A`, `B`, `C`, or `D`) and topic names match the subject topic list. |
| **Password reset link says "Expired"** | The link was clicked after more than 5 minutes. | Go back to the login page, click **Forgot Password?** again, and click the new link right away. |
| **Microscope image fails to upload** | File is too large or wrong format. | Save the photo as a PNG or JPEG file under 5 megabytes. |
| **Student did not receive their grade slip email** | Email address was misspelled or routed to junk mail. | Check the student's email spelling in the roster; ask the student to check their Spam/Junk folder and add `boardquest.swu@gmail.com` to safe senders. |

---

### B. Frequently Asked Questions (FAQ)

- **Q: Why can't students see my newly written questions in their study quests?**  
  *A:* Questions remain hidden until an authorized Team Lead or Dean reviews and clicks **Approve & Publish Question**.
- **Q: Can a teacher edit a question after it has been approved?**  
  *A:* Yes. If you edit an approved question, it will return to the review queue so your Team Lead can re-verify the changes before it goes live again.
- **Q: What should I do if a student is locked out of their account?**  
  *A:* A teacher or coordinator can click **Reset Access** in the Student Directory, or the student can click **Forgot Password?** on the sign-in screen.

---

### C. Technical Support Escalation Pathway

If you need help, follow this two-tier support guide:

```
+----------------------------------------------------------------------------------------------------+
|                                    WHO TO CALL FOR HELP                                            |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [ TIER 1: SCHOOL ACADEMIC & STUDENT ASSISTANCE ]                                                  |
|  Who to Contact: Your College Dean or Subject Team Lead                                            |
|  What They Help With: Student onboarding, account unlocking, subject topics, and question quotas. |
|                                                                                                    |
|                                       │ (If there is a software error or bug)                       |
|                                       ▼                                                            |
|                                                                                                    |
|  [ TIER 2: TECHNICAL SYSTEM SUPPORT & BUG REPORTING ]                                              |
|  Who to Contact: BoardQuest Technical Development Team                                             |
|  Support Email:  boardquest.swu@gmail.com                                                          |
|  What They Help With: Website errors, system bugs, database issues, or server downtime.            |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

*Figure 11.1: Technical Support Contact Hierarchy*

---

### D. Bug Reporting Protocol & Emergency Contact Information

If you encounter a software bug, error screen, or website crash, email the development team directly:

- **Official Support Email:** `boardquest.swu@gmail.com`
- **Response Time:** Within 2 hours during scheduled mock exams; within 24 hours for regular tickets.

#### Copy-and-Paste Incident Report Template:
When sending an email to `boardquest.swu@gmail.com`, copy and fill out this simple form:

```
======================================================================
                   BOARDQUEST INCIDENT / BUG REPORT
======================================================================
1. YOUR INFORMATION:
   - Full Name: _____________________________________________________
   - School Email Address: ___________________________________________
   - Your Role: [ ] Dean  [ ] Team Lead  [ ] Teacher  
                [ ] Review Center Coordinator  [ ] Student

2. WHERE AND WHEN DID IT HAPPEN:
   - Which Screen or Page: (e.g., Question Bank > Encoding Tracker)
   - Web Address (URL): _____________________________________________
   - Date and Time: _________________________________________________
   - Browser & Device: (e.g., Chrome on Windows laptop, or Safari on iPhone)

3. WHAT WENT WRONG:
   (Describe what happened, what button you clicked, or any error message on the screen)
   ___________________________________________________________________
   ___________________________________________________________________

4. STEPS TO SEE THE ERROR AGAIN:
   Step 1: ___________________________________________________________
   Step 2: ___________________________________________________________
   Step 3: ___________________________________________________________

5. WHAT SHOULD HAVE HAPPENED:
   ___________________________________________________________________

6. SCREENSHOT ATTACHMENT:
   - Please take a screenshot or photo of the error message and attach it to your email.
   - [IMPORTANT] Please cover or blur any private student passwords or personal grades.
======================================================================
```
