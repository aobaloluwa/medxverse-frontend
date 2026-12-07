# MHMS Master Implementation Plan

The objective is to implement the complete 109-page Hospital Management System (MHMS) for Cambridge Medical Center as detailed in `MHMS Complete HMS Specification.md`.
The system consists of **44 modules across 10 distinct hospital areas**.

Based on the existing project repositories, the architecture is:
- **Frontend:** Next.js (TypeScript, Tailwind CSS, Lucide React)
- **Backend:** Express.js + MongoDB + Mongoose (TypeScript)

This Master Plan breaks the work down into 10 logical Phases corresponding to the 10 departments of the hospital. Because of the enormous scale of this project, we will tackle one Phase at a time, ensuring every feature, UI route, API endpoint, and database model is perfectly built and tested before moving to the next.

## User Review Required

> [!IMPORTANT]
> The specification recommends `NestJS or Django` with `PostgreSQL`. However, the current backend repository is using **Express.js with MongoDB and Mongoose**. I have planned the implementation to continue using Express and MongoDB to respect the existing codebase. Please confirm this is acceptable!

> [!TIP]
> Because this is a massive project (44 modules), I will create a detailed `task.artifact.md` (a checklist) for each individual Phase as we start it. This will prevent the checklist from becoming overwhelmingly large and allow us to track granular progress.

## Proposed Phased Approach

### Phase 1: System & Foundations (Area 10)
We will start here to set up the authentication, roles, users, and core configuration that all other modules will rely on.
- **Module 42: Settings** (Organisation, Users, Roles, Catalogues, Templates, Security)
- **Module 43: Integration Hub** (API Gateways, Webhooks, Message Monitor)
- **Module 44: Notifications & Communication Hub** (SMS, Email, Campaigns, Paging)

### Phase 2: Patient Access (Area 2)
The entry point for patients into the hospital.
- **Module 03: Front Desk & Access** (Registration, Queue Control, Kiosk, Visitors)
- **Module 04: Appointments** (Booking, Calendars, Waitlists)
- **Module 05: Patients EMR** (The central Electronic Medical Record, Timeline, Notes)
- **Module 06: Patient Portal & App** (Patient-facing web app for bookings, results)
- **Module 07: Telemedicine & Virtual Care** (Video consults, Remote readings)
- **Module 08: Referrals & Care Coordination** (Inbound/Outbound referrals, Care plans)

### Phase 3: Command & Insight (Area 1)
The hospital dashboards and reporting.
- **Module 01: Hospital Overview** (Live bed capacity, alerts, wall mode)
- **Module 02: Reports & System** (Report library, scheduled reports, system health)

### Phase 4: Emergency & Critical Care (Area 3)
High-stakes emergency modules.
- **Module 09: Emergency Department** (Triage, ED tracking board, Resuscitation)
- **Module 10: MedXRescue Nexus** (Ambulance dispatch, Paramedic tablet, Live map)
- **Module 11: Intensive Care Unit** (ICU boards, Vitals charts, Tele-ICU)

### Phase 5: Clinical Care (Area 4)
The core clinical workflows.
- **Module 12: Outpatient Clinic** (Consultation, e-prescribing, medical certificates)
- **Module 13: Clinical Specialties** (Dental, Ophthalmology, Oncology, etc.)
- **Module 14: Obstetrics & Gynecology** (Antenatal, Labour board, Partograph)
- **Module 15: Maternal & Child Health** (Immunisation, Growth monitoring)
- **Module 16: Surgery & OT** (Theatre board, WHO checklist, Anaesthesia)
- **Module 17: Nursing & Inpatient Care** (Ward board, eMAR, Vitals)
- **Module 18: Bed & Ward Management** (Hospital bed map, Transfers, Discharges)
- **Module 19: Dialysis & Renal** (Session schedules, Vascular access)
- **Module 20: Physiotherapy & Rehabilitation** (Therapy sessions, Outcomes)
- **Module 21: Dietetics & Kitchen** (Diet orders, Kitchen production)

### Phase 6: Diagnostics & Support (Area 5)
Labs and Pharmacy.
- **Module 22: Diagnostics & Support** (Orders hub, Turnaround dashboard)
- **Module 23: Laboratory** (LIS, Specimen collection, Quality control)
- **Module 24: Radiology** (RIS, PACS viewer, Reports)
- **Module 25: Pharmacy** (Verification queue, Dispensing, Controlled drugs)
- **Module 26: Blood Bank** (Donors, Inventory, Cross-match)
- **Module 27: CSSD / Sterile Services** (Tray tracking, Sterilisation cycles)

### Phase 7: Finance & Revenue (Area 7)
Billing and money flow.
- **Module 32: Billing & Invoices** (Patient bills, Cashier, Price lists)
- **Module 33: Insurance & HMO Claims** (Pre-auth, Claims pipeline, Remittance)
- **Module 34: Finance & Accounting** (General ledger, Payroll integration)

### Phase 8: Operations & Facilities (Area 6)
Running the physical hospital.
- **Module 28: Supply Chain & Facilities** (Stores, Requisitions, Purchase Orders)
- **Module 29: Assets & Biomedical Engineering** (Asset register, Work orders)
- **Module 30: Facility Services** (Housekeeping, Laundry, Porters)
- **Module 31: Mortuary** (Register, Cabinets, Release)

### Phase 9: People (Area 8)
Human Resources.
- **Module 35: Human Resources** (Staff directory, Onboarding, Payroll)
- **Module 36: Staff Management** (Team views, Assignments, Attendance)
- **Module 37: Staff Rostering** (Calendar, Shift swaps, Rules)

### Phase 10: Quality & Governance (Area 9)
Audits and safety.
- **Module 38: Quality & Compliance** (Incidents, Audits, Policies)
- **Module 39: Infection Prevention & Control** (Surveillance, Isolation, Outbreaks)
- **Module 40: Medical Records / HIM** (Coding, Requests, Scanning)
- **Module 41: Audit & Security** (Access logs, Privacy alerts, Consents)

## Verification Plan

### Automated Checks
- After completing each Module, we will verify the MongoDB schemas match the data models in the spec.
- We will verify that API routes successfully respond to Next.js data fetching.

### Manual Verification
- We will rely on you to visually confirm the UI layouts conform to the "Design System" and "App Shell" rules defined in Chapters 5 & 6 of the document.
- We will test the routes to ensure standard error, loading, and empty states are present.