

###### MHMS 

H O S P I T A L M A N A G E M E N T S Y S T E M 

D E V E LO P E R S P E C I F I C AT I O N · V E R S I O N 1 . 0 

# The Complete Hospital Management System 

UI designs, features, workflows, data models and APIs for every department. Ready for web developers to build. 

44 26 modules specified fromrom current 

fromrom current build 

18 10 new modules added areas of the hospital 

Dr Timilehin Seyi Ogunsakin CEO, MedxVerse Telemedicine & Virtual Care Ltd 

Cambridge Medical Center platform December 2026 · Confidential 

### Contents 

###### Part A Foundations 

-  How to use this document 

-  Product scope 

-  Information architecture & navigation 

-  Roles & permissions 

-  Design system 

-  App shell & layout 

-  Technical architecture 

###### Part B Modules 44 

26 modules from the current build plus 18 new modules, grouped into 10 areas. Each has a UI design, features, workflow, data model, APIs and KPIs. 

###### Part C Delivery 

   -  Cross-cutting requirements 

   -  Build plan & definition of done 

-  Data & API conventions 

###### Command & Insight 

01 Hospital Overview 02 Reports & System Patient Access 03 Front Desk & Access 04 Appointments 05 Patients EMR 06 Patient Portal & App NEW 07 Telemedicine & Virtual Care NEW 08 Referrals & Care Coordination NEW Emergency & Critical Care 

09 Emergency Department 10 MedXRescue Nexus 11 Intensive Care Unit 

###### Clinical Care 

|12|Outpatient Clinic|
|---|---|
|13|Clinical Specialties|
|14|Obstetrics & Gynecology|
|15|Maternal & Child Health|
|16|Surgery & OT|
|17|Nursing & Inpatient Care|
|18|Bed & Ward Management|
|19|Dialysis & Renal<br>NEW|
|20|Physiotherapy & Rehabilitation<br>NEW|
|21|Dietetics & Kitchen<br>NEW|



###### Diagnostics & Support 

22 Diagnostics & Support 

23 Laboratory 24 Radiology 25 Pharmacy 26 Blood Bank NEW 27 CSSD Sterile Services) NEW Operations & Facilities 

28 Supply Chain & Facilities 29 Assets & Biomedical Engineering NEW 30 Facility Services NEW 31 Mortuary NEW 

###### Finance & Revenue 

32 Billing & Invoices 33 Insurance & HMO Claims NEW 34 Finance & Accounting NEW 

###### People 

35 Human Resources 36 Staff Management 37 Staff Rostering 

###### Quality & Governance 

38 Quality & Compliance 39 Infection Prevention & Control NEW 40 Medical Records HIM NEW 41 Audit & Security NEW 

###### System 

42 Settings 43 Integration Hub NEW 44 Notifications & Communication Hub NEW 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 1 of 108 

#### How to use this document 1 

For front-end, back-end and QA engineers, designers and the product team 

This is the build specification for MHMS, the Hospital Management System behind Cambridge Medical Center. It turns the 26 menu items in the current build into complete module specs and adds 18 modules a full hospital needs. 

Front-end developers 

Use Part A chapters 5 and 6 (design system and app shell) once, then each module's UI design and screens list. Every screen uses the same components. 

Back-end developers Use chapter 8 (data and API conventions), then each module's data model and endpoints. Clinical data follows HL7 FHIR R4. 

QA and product Use each module's workflow and KPIs as acceptance scenarios, and chapter 10's definition of done for sign-off. 

###### How a module page is arranged 

|Block|What it contains|
|---|---|
|Header|Area, module name, badge (<br>IN CURRENT BUILD or<br>NEW MODULE ) and purpose in one sentence|
|Users and screens|Who uses the module, and every screen (route) to build|
|UI design|High-fidelity mock-up of the main screen inside the real app shell, with sample data|
|Features|Core features (must-have) and advanced features to add (next level)|
|Workflow|The main end-to-end process, step by step|
|Data model|Main entities and key fields (add audit fields to all, see chapter 8|
|API endpoints and KPIs|Main endpoints to implement and the metrics to show in reports|



###### Conventions 

- All names, figures and patients in mock-ups are sample data, not real people. 

- Currency is Naira ₦ by default; the system must support multiple currencies. 

- "Must" means required for go-live; "advanced" features may be phased (see chapter 10. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 2 of 108 



<!-- Start of picture text -->
2 Product scope<br>What MHMS must do<br><!-- End of picture text -->

### 44 

modules in 10 areas 

### 26 

from the current build, upgraded 

### 18 

### 10 

new modules added user roles with scoped access 

###### Goals 

- One lifetime record per patient, shared by every department 

- Registration in under 3 minutes; any patient action in 3 taps or fewer 

- Every clinical action creates its charge and stock movement automatically 

- Live view of the whole hospital for management 

- Works offline on wards; deployable in any country 

###### Platforms 

- Responsive web app (desktop, tablet for ward rounds, 

- phone) 

- Patient app (iOS, Android, web) and USSD/WhatsApp channels 

- Wall displays for ED, ICU, theatre and the command centre 

- Kiosks for self check-in 

- Paramedic tablet for MedXRescue Nexus 

###### Users and their main jobs 

|User|Main jobs in MHMS|Home screen|
|---|---|---|
|Doctor|See patients, write notes, order tests, prescribe, sign results, refer|My patients|
|Nurse / midwife|Vitals, medicines, assessments, care plans, handover, labour care|Ward board|
|Front desk|Register, verify identity, book, queue, visitors|Arrivals board|
|Lab / radiology|Collect, process, report and verify results and images|Worklist|
|Pharmacist|Verify, dispense, manage stock and controlled drugs|Verification queue|
|Cashier / claims|Collect payments, deposits, invoices, HMO claims|Cashier|
|Management|Monitor capacity, quality, finance; approve; plan|Hospital Overview|
|Patient / carer|Book, pay, see results, video consults, trackers|Patient app home|



###### Assumptions 

- Internet is unreliable; power cuts happen 

- Many patients use basic phones SMS, USSD 

- Mixed payers: self-pay, HMO, NHIA, company 

- Staff skill with computers varies: UI must be simple 

###### Out of scope (version 1 

- Building medical devices or analyser firmware 

- Full ERP beyond hospital finance (use export) 

- Research data warehouse (phase 4 option) 

- Hardware procurement 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 3 of 108 

#### 3 Information architecture & navigation 

Sidebar structure, routes and navigation rules 

The current flat menu of 26 items becomes 10 collapsible groups. Only the active group is expanded, so the sidebar always fits one screen. Each module has a route shown under its name. 

Command & Insight Patient Access Emergency & Critical Clinical Care Diagnostics & Support Care Hospital Overview Front Desk & Access Outpatient Clinic Diagnostics & Support `/overview /frontdesk` Emergency Department `/opd /diagnostics /ed` Reports & System Appointments Clinical Specialties Laboratory `/reports /appointments` MedXRescue Nexus `/specialties /lab` Patients EMR `/rescue` Obstetrics & Gynecology Radiology `/emr` Intensive Care Unit `/obgyn /radiology /icu` Patient Portal & App Maternal & Child Health Pharmacy NEW `/mch /pharmacy /portal` Surgery & OT Blood Bank NEW Telemedicine & Virtual `/surgery /bloodbank` Care NEW Nursing & Inpatient Care CSSD Sterile Services) `/tele /nursing` NEW Referrals & Care Bed & Ward `/cssd` Coordination NEW Management `/referrals /beds` Dialysis & Renal NEW `/dialysis` Physiotherapy & Rehabilitation NEW `/physio` Dietetics & Kitchen NEW `/diet` 

Operations & Facilities Finance & Revenue People Quality & Governance System Supply Chain & Facilities Billing & Invoices Human Resources Quality & Compliance Settings `/supply /billing /hr /quality /settings` Assets & Biomedical Insurance & HMO Claims Staff Management Infection Prevention & Integration Hub NEW Engineering NEW NEW `/staffmgmt` Control NEW `/integration /assets /insurance` Staff Rostering `/ipc` Notifications & Facility Services NEW Finance & Accounting `/roster` Medical Records HIM Communication Hub `/facility` NEW NEW NEW Mortuary NEW `/finance /him /comms /mortuary` Audituditditt & Securityecurityurityityty NEWEWW 

- Audituditditt & Securityecurityurityityty NEWEWW `/audit` 

###### Navigation rules 

- Role-based home: after login each role lands on its own dashboard (doctor: My patients; nurse: Ward board; cashier: Cashier; CEO Hospital Overview). 

- Favourites: users pin up to 6 modules above the groups. 

- Command palette Ctrl/Cmd  K search patients, MRN, orders, drugs, pages and actions ("admit", "order CBC"). 

   - Patient context: opening a patient pins a patient banner; 

   - department tabs then act on that patient. 

   - Routes: `/{module}/{screen}` , patient-scoped 

   - `/patients/{mrn}/{module}` , details in drawers via `?id=` . 

   - Deep links from notifications open the exact record. 

   - Breadcrumbs: Area / Module / Screen in the top bar. 

- Permissions hide, not disable: modules a role cannot use are not shown. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 4 of 108 

#### 4 Roles & permissions 

Role-based access control RBAC with department scoping 

Access is granted by role and narrowed by department. The matrix shows the default access per area; administrators can fine-tune per module, screen and action. 

|Area|CEO / Admin|Doctor|Nurse|Front desk|Lab / Radiology|Pharmacist|Cashier / Billing|HR|Quality|Patient|
|---|---|---|---|---|---|---|---|---|---|---|
|Command & Insight|Full|View|View|View|View|View|View|View|View|View|
|Patient Access|Full|Edit|Edit|Edit|View|View|View|View|-|Own|
|Emergency & Critical Care|Full|Edit|Edit|View|View|View|View|-|View|-|
|Clinical Care|Full|Edit|Edit|View|View|View|View|-|View|-|
|Diagnostics & Support|Full|Edit|View|View|Edit|Edit|View|-|View|-|
|Operations & Facilities|Full|View|Edit|View|Edit|Edit|View|-|View|-|
|Finance & Revenue|Full|View|-|View|View|-|Edit|View|View|Own|
|People|Full|View|View|View|-|-|-|Edit|View|-|
|Quality & Governance|Full|Edit|Edit|View|View|View|View|View|Full|-|
|System|Full|-|-|-|-|-|-|-|-|-|



Full create, edit, approve, configure Edit create and edit within own department View read only Own patient sees own data only - no access 

###### Permission model 

- Permission = `module:resource:action` , e.g. `pharmacy:dispense:create` 

- Roles bundle permissions; users can hold several roles 

- Scope by facility and department 

- Sensitive records (mental health, HIV, VIP, staff) need an extra flag 

###### Special rules 

- Break-the-glass: emergency access with a reason; audited and reviewed 

- Four-eyes: controlled drugs, refunds, waivers and 

- record merges need a second approver 

- Signing: only licensed clinicians sign notes, orders and results 

- Expired licence blocks clinical signing and rostering 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 5 of 108 

#### 5 Design system 

Tokens and components every screen must use 

The look stays true to the current build: white cards, rounded corners and deep MHMS green. Implement these as design tokens CSS variables / Tailwind theme) so every module looks the same. 

###### Colour tokens 

primary-700 primary-500 primary-50imary-50mary-50ary-50ry-50-50 ink-900nk-900k-900-900 #0F5C4A · actions, active menu #22A57A · highlights, focus #E7F5EFE7F5EF7F5EFF5EF5EFEF · tintedintednteded backgroundsackgroundsckgroundsroundsdss #0F172AF172A172AA · text,ext,xt,, darkarkrkk surffaces critical warning success info #DC2626 / bg #FEE2E2 · act #D97706 / bg #FEF3C7 · review #16A34A / bg #DCFCE7 · normal, #2563EB / bg #DBEAFE · now today done information 

primary-50imary-50mary-50ary-50ry-50-50 ink-900nk-900k-900-900 #E7F5EFE7F5EF7F5EFF5EF5EFEF · tintedintednteded backgroundsackgroundsckgroundsroundsdss #0F172AF172A172AA · text,ext,xt,, darkarkrkk surffaces 

Area colours (used for group headers and module accents): Command #0F5C4A, Access #0891B2, Emergency #DC2626, Clinical #0D9488, Diagnostics #2563EB, Operations #EA580C, Finance #7C3AED, People #4F46E5, Governance #BE123C, System #334155. Status is never shown by colour alone: always add a word or icon. 

###### Typography Inter) 

###### Spacing, radius, elevation 

|Token|Size / weight|Use|Token|Value|
|---|---|---|---|---|
|display|28 px / 800|Wall-mode numbers|space|4, 8, 12, 16, 24, 32, 48 px 8-point grid)|
|h1|22 px / 700|Page title|radius|sm 6, md 10, lg 16, pill 999 px|
|h2|18 px / 600|Section, drawer title|shadow-card|0 1px 2px rgba(15,23,42,.06|
|body|14 px / 400|Default text, tables|shadow-pop|0 12px 32px rgba(15,23,42,.16|
|small|12 px / 500|Labels, captions|focus ring|2 px primary-500, 2 px offset|
|kpi|26 px / 700, tabular|KPI tiles, vitals|motion|150200 ms ease-out; respect reduced motion|



###### Core components 



<!-- Start of picture text -->
B U T TO N S<br>Primary Secondary<br>Danger Ghost<br><!-- End of picture text -->

Height 36 px 44 px on touch). One primary button per view. 



<!-- Start of picture text -->
A L E R T S<br><!-- End of picture text -->



<!-- Start of picture text -->
NEWS2 7 review within 30 min<br>Licence expires in 21 days<br>Result released<br><!-- End of picture text -->

I N P U T S NIN 12345678901 Phone (required) 

Label above, helper or error below, inline validation. 



<!-- Start of picture text -->
K P I T I L E<br><!-- End of picture text -->



<!-- Start of picture text -->
Bed occupancy<br>87%<br><!-- End of picture text -->



<!-- Start of picture text -->
S TAT U S C H I P S<br>Critical Pending Done<br>In progress Draft<br>One shared status vocabulary per entity.<br><!-- End of picture text -->



<!-- Start of picture text -->
OT H E R S<br>Data table (sort, filter, column picker,<br>export)<br>Drawer 480 px) and modal 560 px)<br>Tabs, stepper, date-time picker<br>Patient banner, timeline, kanban<br>board<br>Toast, empty, loading (skeleton) and<br>error states<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 6 of 108 



<!-- Start of picture text -->
6 App shell & layout<br>Thehe framerameamemee everyveryeryry moduleduleulele sitsitsts inn<br><!-- End of picture text -->

Thehe framerameamemee everyveryeryry moduleduleulele sitsitsts inn 



<!-- Start of picture text -->
Top bar 56 px: breadcrumbs · search · notifications · facility switcher · user<br>Sidebar<br>248 px Content area Detail drawer<br>max width 1440 px · 24 px padding · 12-column grid, 24 px gutters 480 px<br>collapses to 72 px<br>Page header  KPI row → tabs → table / board opens over content<br><!-- End of picture text -->

###### Breakpoints 

###### Standard screen patterns 

|Name|Width|Behaviour|Pattern|Used for|
|---|---|---|---|---|
|Phone|640 px|Bottom tab bar, cards instead of tables,|List + drawer|Most registers (invoices, orders, staff)|
|||full-screen drawers|Board (kanban)|ED, labour, claims, theatre, front desk|
|Tablet|6401024<br>px|Sidebar collapsed to icons; touch<br>targets 44 px|Floor plan / map|Beds, MedXRescue, assets|
|Desktop|10241600|Full layout|Patient workspace|EMR and all clinical modules|
||px||Wizard|Registration, admission, discharge|
|Wall|1600 px|No sidebar, large type, auto-refresh,<br>dark theme|Calendar / timeline|Appointments, roster, theatre|



###### Screen states to design for every screen 

###### Loading 

Skeleton rows; never a blank page. Target first content under 1 s. 

###### Empty 

Friendly message and the primary action ("No patients yet. Register a patient"). 

###### Error 

Plain words, what to do next, retry button, error code for support. 

###### Offline 

Amber banner "Working offline: changes will sync"; queued items marked. 

###### Patient banner (shown on every clinical screen) 

Folake Adeyemi · F · 29 y · MRN CMC100212 · O · HMO A FA Ward 3, bed 312 · Dr. Bello · Admitted 2 Dec 



<!-- Start of picture text -->
Allergy: Penicillin Falls risk 32 w pregnant<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 7 of 108 

#### Technical architecture 7 

Recommended stack, layers and non-functional requirements 

###### Clients 

Web app, patient app, paramedic tablet, kiosks, wall displays 

```
React / Next.js, React Native
```

###### API gateway 

```
REST + FHIR R4 + WS
```

Auth, rate limits, routing, WebSockets 

Domain services 

Patient, clinical, orders, diagnostics, pharmacy, billing, HR, ops 

```
NestJS or Django (modular)
```

###### AI services 

Scribe, copilot, early warning, forecasting, coding assist 

```
Python, model gateway
```

Data & infrastructure Database, cache, files, images, events, search, backups 

```
PostgreSQL, Redis, S3/MinIO, Orthanc
```

###### Recommended stack 

|Layer|Choice|Why|
|---|---|---|
|Front end|Next.jsTypeScript, Tailwind CSS, shadcn/ui, TanStack<br>Query, Zustand|Fast, typed, component-based; matches the<br>design tokens|
|Mobile|React Native Expo)|Shares code and types with the web app|
|Back end|NestJS Node) or Django, modular monolith first, split later|Simple to start, clear module boundaries|
|Database|PostgreSQL 16 (row-level security per facility), Redis cache|Reliable, JSONB for flexible clinical forms|
|Interoperability|HAPI FHIR server, Mirth/Open-source HL7 engine, Orthanc<br>DICOM|Standards for labs, devices, imaging, government|
|Identity|Keycloak OIDC, MFA, SSO|Roles, sessions, federation|
|Events & jobs|NATS or RabbitMQ; BullMQ / Celery workers|Live boards, reminders, integrations|
|Offline|Service workerIndexedDB; local edge server per site|Wards work through outages|
|Hosting|Docker, Kubernetes; cloud plus on-site edge node|Scales from one hospital to a group|



###### Non-functional requirements 

|Area|Requirement|
|---|---|
|Performance|Page interactive under 2 s on 4G; API p95 under 300 ms; search under 500 ms|
|Availability|99.9%uptime; daily backups; recovery point under 15 min, recovery time under 4 h|
|Scale|2,000 concurrent users and 10 facilities per tenant without redesign|
|Security|TLS 1.2, AES256 at rest, MFA, OWASP ASVS L2, yearly penetration test|
|Privacy|Nigeria Data Protection Act 2023; GDPR and HIPAA-ready controls; consent register|
|Accessibility|WCAG 2.2 AA; keyboard use; screen-reader labels; colour-blind-safe status|
|Localisation|English, Yoruba, Hausa, Igbo, French, Arabic RTL; multi-currency; time zones|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 8 of 108 



<!-- Start of picture text -->
Data & API conventions<br>8<br>Rulesulesless everyveryeryry module'sdule'sule'sle's'ss dataatataa andndd endpointsndpointsdpointspointsintsnts follollllow<br><!-- End of picture text -->

Rulesulesless everyveryeryry module'sdule'sule'sle's'ss dataatataa andndd endpointsndpointsdpointspointsintsnts follollllow 

###### Core entities and relationships 

|Entity|Relates to|
|---|---|
|Patient|has many Visits, Encounters, Orders, Invoices,<br>Documents|
|Visit|one episode OPD, ED, admission); has Encounters<br>and Charges|
|Encounter|a clinical contact; has Notes, Orders, Vitals|
|Order|lab, imaging, medicine, procedure; produces<br>Results and Charges|
|Charge|belongs to Visit and Payer; rolls up into Invoice /<br>Claim|
|Location|facility → department → ward → room → bed|
|Staff /<br>User|has Roles, Licences, Shifts; signs records|



###### Rules for every table 

- Primary key `id` UUID v7; human codes MRN, invoice no.) separate 

- Audit fields: `created_at, created_by, updated_at, updated_by, version` 

- `facility_id` on every row (multi-facility, row-level security) Soft delete ( `deleted_at` ); clinical records are amended, never deleted 

- Times stored in UTC, shown in the facility time zone 

- Coded values: ICD11, SNOMED CT, LOINC, ATC; units in UCUM 

###### REST conventions 

- Base path `/api/v1` ; clinical resources also at `/fhir` 

- Auth: OAuth 2.0 / OIDC bearer tokens; scopes per permission Pagination: `?page=1&size=25` , cursor for large lists Filtering: `?status=open&from=2026-12-01` ; sorting `?sort=created_at` 

- Idempotency key header on POST for payments and orders 

- Optimistic locking with `If-Match: version` 

- Real-time updates over WebSocket channels per board 

- Webhooks for partners (claims, payments, results) with HMAC signature 

- OpenAPI 3.1 spec generated and published for every service 

- Rate limits: 600 requests/min per user, 60/min for public endpoints 

- Domain events: `patient.registered, order.placed, result.released, result.critical, admission.created, bed.status_changed, charge.created, payment.received, alert.raised, ambulance.prealert` 

###### Example request 

###### Standard error 

```
POST /api/v1/visits
Authorization: Bearer <token>
{
  "patient_id": "0193b1e2-...",
  "type": "OPD",
  "clinic_id": "cardiology",
  "payer": { "type": "HMO", "id": "hmo-a" }
}
```

```
HTTP/1.1 422 Unprocessable Entity
{
  "error": {
    "code": "PATIENT_DUPLICATE",
    "message": "A patient with this NIN exists.",
    "trace_id": "a91f..."
  }
}
```

###### FHIR R4 resource mapping 

|MHMS|FHIR|MHMS|FHIR|MHMS|FHIR|
|---|---|---|---|---|---|
|Patient|Patient|Visit /<br>Encounter|Encounter|Problem|Condition|
|Allergy|AllergyIntolerance|Note|Composition|Immunisation|Immunization|
|Lab / imaging<br>order|ServiceRequest|Result|Observation,<br>DiagnosticReport|Imaging<br>study|ImagingStudy|
|Prescription|MedicationRequest|Administration|MedicationAdministration|Claim|Claim,<br>ClaimResponse|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 9 of 108 

## P A R T 1 Command & Insight 

Live view of the whole hospital and every report. 

Hospital Overview Reports & System Live command centre: the state of the whole Every report, KPI and regulatory return in one hospital on one screen, with forecasts and place, plus a self-service report builder. suggested actions. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 10 of 108 

C O M M A N D & I N S I G H T IN CURRENT BUILD 

###### 01 

##### Hospital Overview 

Live command centre: the state of the whole hospital on one screen, with forecasts and suggested actions. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>CEO / Medical Director Bed manager Live dashboard Capacity & flow Forecasts 2472 h)<br>Nursing director Department heads Alerts & escalations Wall mode<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/overview<br>Cambridge Medical Command & Insight / Hospital Overview 3 KA<br>Center<br>M H MS<br>Hospital Overview Wall mode Export<br>Search Ctrl K Live command centre: the state of the whole hospital on one screen, with forecasts and suggeste...<br>C OMM A N D & I NS IGH T Bed occupancy ED waiting ICU free Ambulances<br>Hospital Overview 87% 23 4 / 20 3 en route<br>Reports & System<br>Live Capacity Forecast Alerts<br>Patient Access 6<br>Emergency & Critical Care 3 Search... Date: Today Status: All Department<br>Clinical Care 10<br>DEPARTMENT LOAD PATIENTS WAITING ALERT<br>Diagnostics & Support 6<br>Operations & Facilities 4 Emergency High 41 23 Overcrowding<br>Finance & Revenue 3 Ward 3 Medicine Busy 22 / 24 2 2 early-warning<br>People 3<br>Maternity Normal 18 / 30 0 None<br>Quality & Governance 4<br>System 3 ICU Busy 16 / 20 1 1 admission pending<br>Dr. Kemi Ade Showing 4 of 4 · sample data<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Real-time tiles: occupancy, ED waiting, theatre status, ICU beds, ambulances en route, staff on duty 

- ✓ Drill-down: tap any number to see the patients or items behind it 

- ✓ Department heat-map coloured by load (green, amber, red) 

- ✓ Critical-alert feed from every module with owner and timer 

- ✓ Daily census: admissions, discharges, transfers, deaths, births 

###### Advanced features to add 

   - + AI forecast of admissions, discharges and bed shortfall for 2472 h 

   - + Escalation playbooks (surge beds, faster discharge, ambulance diversion) 

   - + Wall mode for large screens, auto-rotating every 30 s, night theme 

- ✓ Revenue today vs target and outstanding deposits 

- ✓ Role filters: CEO, nursing, bed manager, finance views 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 11 of 108 

###### Workflow 

1 2 3 4 5 Event bus streams Widgets refresh over Threshold breached: Owner Midnight census updates from all WebSocket alert raised with acknowledges, acts, snapshot saved for modules owner resolves; timer stops reports 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Live dashboard|`/overview/live-dashboard`|Dashboard|KPI tiles, charts, drill-down links|
|Capacity & flow|`/overview/capacity-flow`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Forecasts 2472 h)|`/overview/forecasts-24-72-h`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Alerts & escalations|`/overview/alerts-escalations`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Wall mode|`/overview/wall-mode`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|DashboardWidget|`id, type, source_query, role_scope,`|
||`position, refresh_sec`|
|Alert|`id, module, severity, patient_id,`|
||`message, owner_id, created_at, ack_at,`<br>`resolved_at`|
|CensusSnapshot|`date, ward_id, admissions, discharges,`<br>`transfers, deaths, occupancy_pct`|



###### API endpoints 

|GET|`/api/v1/overview/kpis`|
|---|---|
|GET|`/api/v1/overview/census?date=`|
|GET|`/api/v1/alerts?status=open`|
|PATCH|`/api/v1/alerts/{id}/ack`|
|WS|`/ws/overview`|



###### KPIs to track 

Bed occupancy % ED length of stay 

Alerts resolved in time % Daily revenue vs target 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 12 of 108 

C O M M A N D & I N S I G H T IN CURRENT BUILD 02 

##### Reports & System 

Every report, KPI and regulatory return in one place, plus a self-service report builder. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Management Health records officer Finance Report library Report builder Scheduled reports<br>Quality officer System admin Regulatory returns Board pack System health<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/reports<br>Cambridge Medical Command & Insight / Reports & System 3 KA<br>Center<br>M H MS<br>Reports & System New report<br>Search Ctrl K Every report, KPI and regulatory return in one place, plus a self-service report builder.<br>C OMM A N D & I NS IGH T Reports Scheduled Returns due Uptime<br>142 18 2 99.97%<br>Hospital Overview<br>Reports & System<br>Library Builder Scheduled Returns System<br>Patient Access 6<br>Emergency & Critical Care 3 Search... Date: Today Status: All Department<br>Clinical Care 10<br>REPORT CATEGORY LAST RUN FORMAT STATUS<br>Diagnostics & Support 6<br>Operations & Facilities 4 Monthly census Clinical Today 0600 PDF Sent<br>Finance & Revenue 3 Revenue by payer Finance Yesterday Excel Sent<br>People 3<br>DHIS2 monthly return Regulatory Due in 3 days Online Draft<br>Quality & Governance 4<br>System 3 Lab turnaround Quality 1 Dec PDF Sent<br>Dr. Kemi Ade Showing 4 of 4 · sample data<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Report library by area: clinical, operational, financial, HR, quality 

- ✓ Filters by date, department, doctor, payer, ward; save as favourite 

- ✓ Export to PDF, Excel, CSV; print-friendly layouts 

- ✓ Scheduled email delivery (daily, weekly, monthly) 

- ✓ Standard KPIs: ALOS, bed turnover, readmissions, mortality, C- section rate, lab TAT, revenue per bed 

###### Advanced features to add 

   - + Drag-and-drop report builder over a governed data model 

   - + Ask in plain words ("deliveries last month by mode") and get a chart 

   - + Monthly board pack generated automatically for the Board of Directors 

- ✓ Regulatory returns: NHMIS, DHIS2, notifiable diseases, birth and death registers 

- ✓ System health: uptime, sync queue, errors, storage, active users 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 13 of 108 

###### Workflow 

1 2 3 4 5 User picks a report Applies filters and Saves, exports or Regulatory returns Run history logged or builds one previews schedules validated then submitted 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Report library|`/reports/report-library`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Report builder|`/reports/report-builder`|Form / wizard|Steps, autosave, inline validation, sign button|
|Scheduled reports|`/reports/scheduled-reports`|Calendar|Day/week views, drag-and-drop, conflict warnings|
|Regulatory returns|`/reports/regulatory-returns`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Board pack|`/reports/board-pack`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|System health|`/reports/system-health`|Dashboard|KPI tiles, charts, drill-down links|



###### Data model 

|Entity|Key fields|
|---|---|
|Report|`id, name, category, query_def,`<br>`owner_id, visibility`|
|ReportSchedule|`report_id, cron, recipients[], format,`<br>`last_run`|
|RegulatoryReturn|`id, type, period, status, submitted_at,`<br>`payload_ref`|



###### API endpoints 

GET `/api/v1/reports` POST `/api/v1/reports/{id}/run` POST `/api/v1/reports/schedules` POST `/api/v1/returns/dhis2/submit` GET `/api/v1/system/health` 

###### KPIs to track 

Returns submitted on time % Reports used per month 

Data completeness % System uptime % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 14 of 108 

P A R T 2 

## Patient Access 

Everything from first contact to the patient record. 

###### Front Desk & Access 

Register, identify and route every patient and visitor quickly, with NIN-verified identity. 

###### Appointments 

Book, remind and manage every appointment across clinics, theatres, scans and teleconsults. 

###### Patients EMR 

The single lifetime record for each patient, shared by every department. 

Patient Portal & App NEW 

The patient's own app for booking, results, payments, trackers and virtual care. 

Telemedicine & Virtual Care NEW 

Video, audio and chat consultations, virtual wards and remote monitoring. 

Referrals & Care Coordination NEW 

Track every referral in and out, and coordinate care across teams and hospitals. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 15 of 108 

PAT I E N T AC C E S S IN CURRENT BUILD 03 

##### Front Desk & Access 

Register, identify and route every patient and visitor quickly, with NIN-verified identity. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Front desk officer Records clerk Cashier Arrivals board New registration Patient search Queue control<br>Security Visitors Kiosk setup<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/frontdesk<br>Cambridge Medical Patient Access / Front Desk & Access 3 KA<br>Center<br>M H MS Front Desk & Access New patient Scan QR<br>Search Ctrl K Register, identify and route every patient and visitor quickly, with NIN-verified identity.<br>Command & Insight 2 Arrivals today Waiting Avg wait Unverified ID<br>PAT IE NT ACCE SS 126 18 14 min 3<br>Front Desk & Access<br>Arrivals Register Queue Visitors<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>QUEUE PATIENT VISIT PAYER STATUS<br>Telemedicine & Virtual<br>Care A014 Adaeze Okafor OPD Medicine HMO Checked in<br> 1 more<br>B006 Tunde Bello Antenatal Self Awaiting deposit<br>Emergency & Critical Care 3<br>Clinical Care 10 C002 Musa Garba Lab only NHIA Sent to lab<br>Diagnostics & Support 6 A015 Grace Eze OPD Surgery Company ID not verified<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ 3-step registration wizard: identify, verify, assign 

- ✓ NIN lookup with phone OTP; pre-fill name, date of birth, sex, address 

- ✓ Duplicate detection (name, DOB, phone, NIN with merge request 

- ✓ MRN generation and printable or digital QR health card 

###### Advanced features to add 

   - + Self check-in kiosk: scan QR, NIN or fingerprint + Vitals station that writes BP, SpO2, temperature, weight straight to the visit 

   - + AI-predicted waiting time per clinic shown to patients 

   - + Indoor wayfinding link sent by SMS 

- ✓ Next-of-kin, emergency contact, payer (self, HMO, NHIA, company) capture 

- ✓ Visit types: OPD, emergency, antenatal, admission, lab-only, pharmacy-only 

- ✓ Queue tickets by clinic with TV display and SMS updates 

- ✓ Visitor passes with visiting-hour rules and ward limits 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 16 of 108 

###### Workflow 

1 2 3 4 5 Search by NIN, Not found: register Choose visit type, Collect deposit or Issue queue ticket; phone, MRN or name with NIN verification clinic and payer verify HMO patient appears on clinic list 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Arrivals board|`/frontdesk/arrivals-board`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|New registration|`/frontdesk/new-registration`|Form / wizard|Steps, autosave, inline validation, sign button|
|Patient search|`/frontdesk/patient-search`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Queue control|`/frontdesk/queue-control`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Visitors|`/frontdesk/visitors`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Kiosk setup|`/frontdesk/kiosk-setup`|Form / wizard|Steps, autosave, inline validation, sign button|



###### Data model 

|Entity<br>Key fields|
|---|



- Patient `id, mrn, nin, first_name, last_name, dob, sex, phone, email, address, photo_url, blood_group, created_at` 

Visit `id, patient_id, type, clinic_id, payer_id, status, check_in_at, queue_no` 

- Visitor `id, name, phone, patient_id, ward_id, pass_no, in_at, out_at` 

###### API endpoints 

GET `/api/v1/patients/search?q=` POST `/api/v1/patients` POST `/api/v1/identity/nin/verify` POST `/api/v1/visits` POST `/api/v1/queue/tickets` 

###### KPIs to track 

Registration time (target under 3 min) Duplicate rate Average waiting time Kiosk usage % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 17 of 108 

PAT I E N T AC C E S S IN CURRENT BUILD 

###### 04 

##### Appointments 

Book, remind and manage every appointment across clinics, theatres, scans and teleconsults. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Front desk Clinic nurse Doctor Calendar (day/week/month) Book appointment Clinic templates<br>Patient (via app) Waitlist No-show report<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/appointments<br>Cambridge Medical Patient Access / Appointments 3 KA<br>Center<br>M H MS<br>Appointments Book<br>Search Ctrl K Book, remind and manage every appointment across clinics, theatres, scans and teleconsults.<br>Command & Insight 2 Booked today Arrived No-shows Utilisation<br>PAT IE NT ACCE SS 214 161 12 91%<br>Front Desk & Access<br>Day Week Month Waitlist<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>TIME PATIENT DOCTOR TYPE STATUS<br>Telemedicine & Virtual<br>Care 0900 Chinedu Obi Dr. Ade Cardio) Follow-up Arrived<br> 1 more<br>0920 Halima Sani Dr. Ade Cardio) New High no-show risk<br>Emergency & Critical Care 3<br>Clinical Care 10 0940 Ifeoma Nwosu Dr. Ade Cardio) Teleconsult Link sent<br>Diagnostics & Support 6 1000 Kunle Ajibola Dr. Ade Cardio) Review Booked<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Doctor, room and equipment calendars with clinic session templates 

- ✓ Booking channels: front desk, phone, patient app, WhatsApp, USSD 

- ✓ Slot rules: duration by visit type, overbooking limits, emergency slots 

###### Advanced features to add 

   - + No-show prediction with double-booking suggestion 

   - + Recurring series (dialysis, physiotherapy, ANC schedule) 

   - + Deposit-at-booking via payment link 

- ✓ Automatic SMS, WhatsApp and email reminders 48 h and 2 h before) 

- ✓ Reschedule and cancel with reason; waitlist auto-fills freed slots 

- ✓ Follow-up booking straight from the doctor's note 

- ✓ Teleconsult appointments generate a secure video link 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 18 of 108 

###### Workflow 

1 2 3 4 5 Pick clinic, doctor Choose slot (risk Confirm; reminder Patient checks in: Completed, no-show and visit type shown) jobs queued status Arrived or rescheduled 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Calendar<br>(day/week/month)|`/appointments/calendar-day-`<br>`week-month`|Calendar|Day/week views, drag-and-drop, conflict<br>warnings|
|Book appointment|`/appointments/book-appointment`|List +<br>drawer|Table with search, filters, export; row opens 480<br>px drawer|
|Clinic templates|`/appointments/clinic-templates`|List +<br>drawer|Table with search, filters, export; row opens 480<br>px drawer|
|Waitlist|`/appointments/waitlist`|List +|Table with search, filters, export; row opens 480|
|||drawer|px drawer|
|No-show report|`/appointments/no-show-report`|List +<br>drawer|Table with search, filters, export; row opens 480<br>px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Appointment|`id, patient_id, provider_id, clinic_id,`|
||`start_at, end_at, type, channel, status,`<br>`reason, noshow_risk`|
|Schedule|`provider_id, clinic_id, weekday, start,`|
||`end, slot_min, max_overbook`|
|Waitlist|`id, patient_id, clinic_id, preferred_dates,`<br>`priority`|



###### API endpoints 

GET `/api/v1/schedules/{provider}/slots?date=` POST `/api/v1/appointments` PATCH `/api/v1/appointments/{id}` POST `/api/v1/appointments/{id}/remind` GET `/api/v1/waitlist` 

KPIs to track 

No-show rate Slot utilisation % 

Days to next available Online booking share 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 19 of 108 

PAT I E N T AC C E S S IN CURRENT BUILD 05 

##### Patients EMR 

The single lifetime record for each patient, shared by every department. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Doctors Nurses Pharmacists Records officers Patient list Patient summary Timeline Problems & allergies<br>Patient (read-only via app) Medications Documents Consents<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/emr<br>Cambridge Medical Patient Access / Patients EMR 3 KA<br>Center<br>M H MS<br>Patients EMR New note Order<br>Search Ctrl K The single lifetime record for each patient, shared by every department.<br>Command & Insight 2 Active problems Allergies Last visit Pending results<br>PAT IE NT ACCE SS 3 Penicillin Today 2<br>Front Desk & Access<br>Summary Timeline Notes Orders Results Meds Documents<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>DATE EVENT DETAIL BY STATUS<br>Telemedicine & Virtual<br>Care Today 0910 ANC visit BP 142/92, protein + Dr. Bello Review<br> 1 more<br>Yesterday Lab: FBC Hb 10.2 g/dL Lab Low<br>Emergency & Critical Care 3<br>Clinical Care 10 2 weeks ago Ultrasound Growth normal Radiology Normal<br>Diagnostics & Support 6 1 month ago Prescription Iron, folate Dr. Bello Dispensed<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Patient banner: photo, MRN, age, sex, allergies, alerts, payer, location 

- ✓ Unified timeline of visits, notes, orders, results, scans, procedures, bills 

- ✓ Problem list coded in ICD11 / SNOMED CT; allergy list with severity 

- ✓ Medication list with reconciliation on admission and discharge 

###### Advanced features to add 

   - + Ambient AI scribe drafts notes from the consultation (with consent) 

   - + Lexi AI copilot answers questions about the 

      - record with citations 

   - + Portable health ID share the record with another hospital by QR, with consent 

   - + Break-the-glass emergency access with audit 

- ✓ SOAP and specialty note templates with voice dictation 

- ✓ Orders: labs, imaging, medicines, procedures, referrals with order sets 

- ✓ Vitals charts and trend graphs; growth charts for children 

- ✓ Document upload and scanned paper records with OCR 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 20 of 108 

###### Workflow 

1 2 3 4 5 Open patient from Review summary and Write note (template, Place orders; safety Sign; results return to list or search alerts voice or AI draft) checks run timeline 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Patient list|`/emr/patient-list`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Patient summary|`/emr/patient-summary`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Timeline|`/emr/timeline`|Calendar|Day/week views, drag-and-drop, conflict warnings|
|Problems & allergies|`/emr/problems-allergies`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Medications|`/emr/medications`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Documents|`/emr/documents`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Consents|`/emr/consents`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Encounter|`id, patient_id, visit_id, type, provider_id,`<br>`start_at, end_at, location_id`|
|ClinicalNote|`id, encounter_id, template, sections_json,`<br>`signed_by, signed_at`|
|Problem|`id, patient_id, code_system, code, label,`<br>`status, onset`|
|Allergy|`id, patient_id, substance, reaction,`<br>`severity`|
|Order|`id, encounter_id, type, code, priority,`<br>`status, ordered_by`|



###### API endpoints 

GET `/fhir/Patient/{id}` GET `/fhir/Patient/{id}/$everything` POST `/fhir/Encounter` POST `/fhir/Composition (notes)` POST `/fhir/ServiceRequest` 

###### KPIs to track 

Notes signed within 24 h % Medication reconciliation % Allergy documented % Record completeness score 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 21 of 108 

NEW MODULE 



<!-- Start of picture text -->
06<br><!-- End of picture text -->

PAT I E N T AC C E S S 

##### Patient Portal & App 

The patient's own app for booking, results, payments, trackers and virtual care. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>Patients Carers / parents Patient-relations officer Home Appointments Results Prescriptions Wallet & bills<br>Trackers Messages Family<br><!-- End of picture text -->

U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/portal<br>Cambridge Medical Patient Access / Patient Portal & App 3 KA<br>Center<br>M H MS Patient Portal & App<br>Search Ctrl K The patient's own app for booking, results, payments, trackers and virtual care.<br>Command & Insight 2 Active users Bookings via app Messages SOS today<br>PAT IE NT ACCE SS 18,400 46% 312 1<br> 1 above<br>Users Messages Content<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>FEATURE USAGE (30 D) RATING TREND STATUS<br>Telemedicine & Virtual<br>Care Appointments 9,120 4.6 Up Live<br>Referrals & Care<br>Results 14,300 4.7 Up Live<br>Coordination<br>Emergency & Critical Care 3 Wallet 6,050 4.3 Up Live<br>Clinical Care 10<br>Video consults 1,240 4.5 New Beta<br>Diagnostics & Support 6<br>Showing 4 of 4 · sample data<br>Operations & Facilities 4<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Sign up with NIN or phone OTP; link to existing MRN 

- ✓ Book, reschedule and cancel appointments; queue position 

- ✓ View released results, scans, prescriptions and discharge summaries 

- ✓ Wallet: deposits, bills, HMO status, instalments 

- ✓ Pregnancy, child growth, BP and glucose trackers 

- ✓ Secure messages to the care team; video consults 

- ✓ Family accounts for dependants; consent and data-sharing controls 

- ✓ SOS button linked to MedXRescue 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 22 of 108 

###### Workflow 

1 2 3 4 5 Register and verify Link record Use services Notifications Feedback 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Home|`/portal/home`|Dashboard|KPI tiles, charts, drill-down links|
|Appointments|`/portal/appointments`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Results|`/portal/results`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Prescriptions|`/portal/prescriptions`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Wallet & bills|`/portal/wallet-bills`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Trackers|`/portal/trackers`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Messages|`/portal/messages`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Family|`/portal/family`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

Entity Key fields PortalUser `id, patient_id, phone, verified, consents_json` Message `id, thread_id, sender, body, at` 

###### API endpoints 

POST `/api/v1/portal/auth/otp` GET `/api/v1/portal/me/records` POST `/api/v1/portal/messages` 

###### KPIs to track 

Active users Online bookings % Results viewed in app % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 23 of 108 

###### 07 

PAT I E N T AC C E S S 

NEW MODULE 

##### Telemedicine & Virtual Care 

Video, audio and chat consultations, virtual wards and remote monitoring. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>Doctors Nurses (virtual ward) Patients Teleconsult queue Video room Virtual ward Remote readings<br>E-prescriptions<br><!-- End of picture text -->

U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/tele<br>Cambridge Medical Patient Access / Telemedicine & Virtual Care 3 KA<br>Center<br>M H MS<br>Telemedicine & Virtual Care Start call<br>Search Ctrl K Video, audio and chat consultations, virtual wards and remote monitoring.<br>Command & Insight 2 Consults today Waiting Virtual ward Alerts<br>PAT IE NT ACCE SS 64 5 22 3<br> 1 above<br>Queue Virtual ward Readings<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>PATIENT TYPE READING CLINICIAN STATUS<br>Telemedicine & Virtual<br>Care Halima Sani Video - Dr. Ade In call<br>Referrals & Care<br>Peter Udo Virtual ward BP 168/102 Nurse Ada Alert<br>Coordination<br>Emergency & Critical Care 3 Kemi Ojo Audio - Dr. Ola Waiting<br>Clinical Care 10<br>Femi Ola Virtual ward SpO2 97% Nurse Ada Stable<br>Diagnostics & Support 6<br>Showing 4 of 4 · sample data<br>Operations & Facilities 4<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Scheduled and on-demand video consultations in the browser 

- ✓ Low-bandwidth audio mode and chat fallback 

- ✓ Consult notes, orders and e-prescriptions in the same record 

- ✓ Virtual ward: patients at home with daily check-ins 

- ✓ Remote readings from BP cuffs, glucometers, oximeters with alert thresholds 

- ✓ Specialist tele-consults for partner and rural clinics 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 24 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Book Join room Consult and E-prescribe Follow-up<br>document<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Teleconsult queue|`/tele/teleconsult-queue`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Video room|`/tele/video-room`|Viewer|Full-screen tool with side panel|
|Virtual ward|`/tele/virtual-ward`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Remote readings|`/tele/remote-readings`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|E-prescriptions|`/tele/e-prescriptions`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields||
|---|---|---|
|TeleSession|`id, appointment_id,`|`room_id, started_at,`|
||`ended_at, quality`||
|RemoteReading|`patient_id, device,`|`metric, value, at`|



###### API endpoints 

POST `/api/v1/tele/sessions` GET `/api/v1/tele/sessions/{id}/token` POST `/api/v1/rpm/readings` 



<!-- Start of picture text -->
KPIs to track<br><!-- End of picture text -->

Consults per day Dropped calls % Virtual-ward readmissions 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 25 of 108 



<!-- Start of picture text -->
08<br><!-- End of picture text -->

PAT I E N T AC C E S S 

NEW MODULE 

##### Referrals & Care Coordination 

Track every referral in and out, and coordinate care across teams and hospitals. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Doctors Referral coordinator Partner facilities Inbound referrals Outbound referrals Partner directory<br>Care plans<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/referrals<br>Cambridge Medical Patient Access / Referrals & Care Coordination 3 KA<br>Center<br>M H MS<br>Referrals & Care Coordination New referral<br>Search Ctrl K Track every referral in and out, and coordinate care across teams and hospitals.<br>Command & Insight 2 Inbound Outbound Awaiting Closed loop<br>PAT IE NT ACCE SS 38 21 9 81%<br> 1 above<br>Inbound Outbound Partners<br>Appointments<br>Patients EMR Search... Date: Today Status: All Department<br>Patient Portal & App<br>REF PATIENT FROM / TO SPECIALTY STATUS<br>Telemedicine & Virtual<br>Care RF501 Musa Garba PHC Agodi Surgery Seen<br>Referrals & Care<br>RF502 Chinedu Obi To UCH Cardiothoracic Awaiting<br>Coordination<br>Emergency & Critical Care 3 RF503 Ayo Lawal PHC Bodija Paediatrics Booked<br>Clinical Care 10<br>RF504 Ngozi Uba To FMC Neurosurgery Urgent<br>Diagnostics & Support 6<br>Showing 4 of 4 · sample data<br>Operations & Facilities 4<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Electronic referral letters with attachments 

- ✓ Status tracking: sent, accepted, seen, closed 

- ✓ Partner facility directory with services and capacity 

- ✓ Counter-referral (feedback) back to the referrer 

- ✓ Shared care plans for chronic patients 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 26 of 108 

###### Workflow 

1 2 3 4 5 Create referral Partner accepts Appointment booked Patient seen Counter-referral 

###### Screens & routes to build 

Screen Route Pattern Main UI elements Inbound referrals `/referrals/inbound-referrals` List + drawer Table with search, filters, export; row opens 480 px drawer Outbound referrals `/referrals/outbound-referrals` List + drawer Table with search, filters, export; row opens 480 px drawer Partner directory `/referrals/partner-directory` List + drawer Table with search, filters, export; row opens 480 px drawer Care plans `/referrals/care-plans` List + drawer Table with search, filters, export; row opens 480 px drawer 

###### Data model 

Entity Key fields Referral `id, patient_id, from_facility, to_facility, specialty, urgency, status, letter_ref` 

###### API endpoints 

POST `/api/v1/referrals` PATCH `/api/v1/referrals/{id}` GET `/api/v1/partners` 

###### KPIs to track 

Referral acceptance time Closed-loop rate % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 27 of 108 

P A R T 3 Emergency & Critical Care 

Pre-hospital, emergency and intensive care. 

###### Emergency Department 

Run the emergency department from triage to disposition with a live tracking board. 

###### MedXRescue Nexus 

Emergency call, ambulance dispatch and prehospital care, linked live to the receiving hospital. 

###### Intensive Care Unit 

Bedside critical-care charting with live device data, scores and tele-ICU support. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 28 of 108 

E M E R G E N C Y & C R I T I CA L CA R E 09 

IN CURRENT BUILD 

##### Emergency Department 

Run the emergency department from triage to disposition with a live tracking board. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Triage nurse ED doctor ED nurse Tracking board Triage ED patient chart Resuscitation<br>ED consultant Porter Handover Disposition<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/ed<br>Cambridge Medical Emergency & Critical Care / Emergency Department 3 KA<br>Center<br>M H MS<br>Emergency Department Quick register Mass casualty<br>Search Ctrl K Run the emergency department from triage to disposition with a live tracking board.<br>Command & Insight 2 In department Awaiting triage Door-to-doctor Incoming<br>Patient Access 6 41 4 22 min 2 ambulances<br>E M E R GE N C Y & C R I T ICA L<br>CA R E Board Triage Resus Handover<br>Emergency Department<br>Search... Date: Today Status: All Department<br>MedXRescue Nexus<br>Intensive Care Unit BED PATIENT COMPLAINT TRIAGE TIME<br>Clinical Care 10 R1 Unknown male RTA polytrauma Red 0018<br>Diagnostics & Support 6<br>M3 Sola Adeyemi Fever, sepsis screen + Orange 0105<br>Operations & Facilities 4<br>Finance & Revenue 3 N2 Ebuka Okeke Hand laceration Green 0035<br>People 3 Incoming AMB07 Stroke alert, ETA 6 min Red En route<br>Quality & Governance 4<br>Showing 4 of 4 · sample data<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Quick registration for unknown patients (temporary ID, merge later) 

- ✓ Triage with ESI or SATS, vitals and chief complaint; colour category 

- ✓ Live board by zone: resus, majors, minors, paediatrics, observation 

###### Advanced features to add 

   - + MedXRescue pre-arrival cards with live ambulance vitals and ETA 

   - + AI triage suggestion confirmed by nurse 

   - + Sepsis and NEWS2 auto-scoring with escalation 

   - + Mass-casualty mode with simplified tags and bulk registration 

- ✓ Time-in-ED clocks with 2 h and 4 h breach warnings 

- ✓ Pathways: trauma, stroke, STEMI, sepsis, obstetric emergency, poisoning 

- ✓ Resuscitation record with timer, drugs and shocks logged by tap 

- ✓ Disposition: discharge, admit (bed request), transfer, death, left without being seen 

- ✓ Police and medico-legal case flag 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 29 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Arrival (walk-in or Triage within 10 min Assigned to zone Assessment, orders, Disposition and<br>ambulance) and doctor treatment handover<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Tracking board|`/ed/tracking-board`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Triage|`/ed/triage`|Form / wizard|Steps, autosave, inline validation, sign button|
|ED patient chart|`/ed/ed-patient-chart`|Form / wizard|Steps, autosave, inline validation, sign button|
|Resuscitation|`/ed/resuscitation`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Handover|`/ed/handover`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Disposition|`/ed/disposition`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|EDVisit|`id, patient_id, arrival_mode,`|
||`arrived_at, triage_cat, zone, bed,`<br>`doctor_id, disposition, departed_at`|
|TriageAssessment|`ed_visit_id, complaint, vitals_json,`|
||`category, nurse_id, at`|
|ResusEvent|`ed_visit_id, type, drug, dose, at, by`|



###### API endpoints 

GET `/api/v1/ed/board` POST `/api/v1/ed/visits` POST `/api/v1/ed/visits/{id}/triage` POST `/api/v1/ed/visits/{id}/disposition` WS `/ws/ed/board` 



<!-- Start of picture text -->
KPIs to track<br><!-- End of picture text -->



<!-- Start of picture text -->
Door-to-triage time Door-to-doctor time<br>4-hour target % Left without being seen %<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 30 of 108 



<!-- Start of picture text -->
E M E R G E N C Y & C R I T I CA L CA R E<br>10<br>MedXRescueedXRescueXRescueescuescuecueuee Nexusexusxus<br><!-- End of picture text -->



<!-- Start of picture text -->
IN CURRENT BUILD<br><!-- End of picture text -->

##### MedXRescueedXRescueXRescueescuescuecueuee Nexusexusxus 

Emergency call, ambulance dispatch and pre-hospital care, linked live to the receiving hospital. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Dispatcher Paramedic / EMT Ambulance driver Live map Call intake Dispatch Paramedic tablet<br>ED charge nurse Fleet manager Hospital radar Fleet<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/rescue<br>Cambridge Medical Emergency & Critical Care / MedXRescue Nexus 3 KA<br>Center<br>M H MS<br>MedXRescue Nexus New incident<br>Search Ctrl K Emergency call, ambulance dispatch and pre-hospital care, linked live to the receiving hospital...<br>Command & Insight 2 Active incidents Available Avg response Pre-alerts<br>Patient Access 6 5 7 ambulances 11 min 3<br>E M E R GE N C Y & C R I T ICA L<br>CA R E Map Calls Dispatch Fleet Hospitals<br>Emergency Department<br>Search... Date: Today Status: All Department<br>MedXRescue Nexus<br>Intensive Care Unit UNIT INCIDENT CLASS ETA STATUS<br>Clinical Care 10 AMB07 Stroke, Bodija Echo 6 min Transporting<br>Diagnostics & Support 6<br>AMB12 Obstetric bleed Delta 14 min Transporting<br>Operations & Facilities 4<br>Finance & Revenue 3 AMB03 Fall, elderly Bravo On scene Treating<br>People 3 AMB09 - - - Available<br>Quality & Governance 4<br>Showing 4 of 4 · sample data<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Live map: ambulances GPS, incidents, hospitals with free beds 

- ✓ Call intake with Alpha to Echo emergency classification 

- ✓ NIN or phone lookup to pull known allergies and conditions 

- ✓ Nearest-capable-hospital routing (stroke, trauma, maternity, burns) 

###### Advanced features to add 

   - + FRSC and traffic coordination for green-wave routing 

   - + Network bed radar across partner hospitals 

   - + Public SOS button in the patient app sharing GPS location 

- ✓ Paramedic tablet: hands-free voice notes, vitals, interventions 

- ✓ Vitals stream to the ED; pre-arrival alert reserves a bay 

- ✓ Configurable emergency sounds and 24/7 monitoring 

- ✓ Fleet: fuel, maintenance, crew shifts, response times 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 31 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Call received and Nearest ambulance Crew on scene; vitals Destination chosen Handover in ED;<br>classified dispatched streamed by capability and record joins the EMR<br>beds<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Live map|`/rescue/live-map`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Call intake|`/rescue/call-intake`|Form / wizard|Steps, autosave, inline validation, sign button|
|Dispatch|`/rescue/dispatch`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Paramedic tablet|`/rescue/paramedic-tablet`|Viewer|Full-screen tool with side panel|
|Hospital radar|`/rescue/hospital-radar`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Fleet|`/rescue/fleet`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields|POST|`/api/v1/rescue/incidents`|
|---|---|---|---|
|Incident|`id, caller_phone, location_geo,`|POST|`/api/v1/rescue/dispatch`|
||`category, priority, created_at, status`|GET|`/api/v1/rescue/fleet/live`|
|Dispatch|`id, incident_id, ambulance_id,`<br>`crew_ids[], dispatched_at, on_scene_at,`|POST|`/api/v1/rescue/vitals (stream)`|
||`at_hospital_at, hospital_id`|GET|`/api/v1/network/beds`|
|Ambulance|`id, reg_no, type, status, gps,`<br>`last_service`|KPIs|to track|
|PrehospitalRecord|`dispatch_id, patient_id,`|Call-to|-dispatch time<br>Response time (urban/rural)|
||`vitals_stream_ref, interventions_json`|On-sce|ne time<br>Pre-alert sent%|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 32 of 108 



<!-- Start of picture text -->
11<br><!-- End of picture text -->



<!-- Start of picture text -->
E M E R G E N C Y & C R I T I CA L CA R E<br><!-- End of picture text -->

##### Intensive Care Unit 



<!-- Start of picture text -->
IN CURRENT BUILD<br><!-- End of picture text -->

Bedside critical-care charting with live device data, scores and tele-ICU support. 

U S E R S 

Intensivist ICU nurse Respiratory therapist Pharmacist 



<!-- Start of picture text -->
S C R E E N S<br>ICU board Bedside chart Flowsheet Ventilator Fluid balance<br>Tele-ICU<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/icu<br>Cambridge Medical Emergency & Critical Care / Intensive Care Unit 3 KA<br>Center<br>M H MS<br>Intensive Care Unit Admit<br>Search Ctrl K Bedside critical-care charting with live device data, scores and tele-ICU support.<br>Command & Insight 2 Occupied Ventilated High SOFA Step-down ready<br>Patient Access 6 16 / 20 7 3 2<br>E M E R GE N C Y & C R I T ICA L<br>CA R E Board Flowsheet Ventilator Fluids Tele-ICU<br>Emergency Department<br>Search... Date: Today Status: All Department<br>MedXRescue Nexus<br>Intensive Care Unit BED PATIENT DIAGNOSIS SOFA VENTILATION<br>Clinical Care 10 ICU01 Yusuf Danjuma Septic shock 11 SIMV<br>Diagnostics & Support 6<br>ICU02 Bisi Lawal Post-op CABG 6 CPAP<br>Operations & Facilities 4<br>Finance & Revenue 3 ICU03 Peter Udo DKA 3 Room air<br>People 3 ICU04 Amaka Iwu Eclampsia 7 SIMV<br>Quality & Governance 4<br>Showing 4 of 4 · sample data<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Bed board with live vitals, ventilator mode and score per bed 

- ✓ Hourly flowsheet: vitals, GCS, sedation RASS, pain, lines and drains 

###### Advanced features to add 

   - + Tele-ICU video rounds for remote specialists 

   - + Deterioration prediction from trends 

   - + Night mode and large-type bedside display 

- ✓ Device integration: monitors, ventilators, infusion pumps HL7 / IHE PCD 

- ✓ Fluid balance with running totals; infusion rate calculator 

- ✓ SOFA, APACHE II and qSOFA scoring 

- ✓ Daily goals checklist and ventilator bundle VAP prevention) 

- ✓ Line and catheter days tracking for infection control 

- ✓ ICU admission and discharge criteria checklist 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 33 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Admission with Devices linked to bed Hourly charting auto- Daily goals and Step-down or<br>criteria check filled from devices scores reviewed on discharge with<br>rounds handover<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|ICU board|`/icu/icu-board`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Bedside chart|`/icu/bedside-chart`|Form / wizard|Steps, autosave, inline validation, sign button|
|Flowsheet|`/icu/flowsheet`|Form / wizard|Steps, autosave, inline validation, sign button|
|Ventilator|`/icu/ventilator`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Fluid balance|`/icu/fluid-balance`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Tele-ICU|`/icu/tele-icu`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

Entity Key fields ICUStay `id, patient_id, bed_id, admitted_at, reason, attending_id, discharged_at` FlowsheetEntry `icu_stay_id, at, parameter, value, source(device|manual), by` Device `id, type, model, bed_id, protocol, status` 

###### API endpoints 

GET `/api/v1/icu/board` POST `/api/v1/icu/stays` POST `/api/v1/icu/flowsheet` GET `/api/v1/icu/stays/{id}/scores` WS `/ws/devices/{bed}` 

###### KPIs to track 

Bed occupancy Ventilator days VAP / CLABSI rate ICU mortality vs predicted 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 34 of 108 

P A R T 4 

## Clinical Care 

Outpatient, inpatient, specialty, maternity and theatre care. 

###### Outpatient Clinic 

Fast, structured outpatient consultations with queues, notes, orders and follow-up. 

###### Clinical Specialties 

Specialty workspaces built on the shared EMR, each with its own templates, scores and devices. 

###### Obstetrics & Gynecology 

Complete maternity and gynaecology care: antenatal, labour, delivery, postnatal and gynae clinics. 

###### Maternal & Child Health 

Child wellness, immunisation, growth and nutrition, linked to the mother's record. 

###### Surgery & OT 

Plan, run and record every operation safely, from booking to recovery. 

###### Nursing & Inpatient Care 

Everything a ward nurse does: tasks, medicines, assessments, care plans and handover. 

###### Bed & Ward Management 

Real-time bed status for the whole hospital, with admission, transfer and discharge flow. 

###### Dialysis & Renal NEW 

Schedule and chart haemodialysis sessions with machine and access tracking. 

###### Physiotherapy & 

###### Rehabilitation 

###### NEW 

Referrals, assessments, therapy sessions and outcome measures for rehabilitation. 

###### Dietetics & Kitchen NEW 

Therapeutic diets ordered on the ward, prepared in the kitchen and delivered on time. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 35 of 108 

C L I N I CA L CA R E IN CURRENT BUILD 12 

##### Outpatient Clinic 

Fast, structured outpatient consultations with queues, notes, orders and follow-up. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>Doctor Clinic nurse Clinic coordinator My clinic list Pre-consultation (nurse) Consultation Orders<br>Prescription Follow-up<br><!-- End of picture text -->

U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/opd<br>Cambridge Medical Clinical Care / Outpatient Clinic 3 KA<br>Center<br>M H MS<br>Outpatient Clinic Call next<br>Search Ctrl K Fast, structured outpatient consultations with queues, notes, orders and follow-up.<br>Command & Insight 2 My list Seen Waiting Avg consult<br>Patient Access 6 24 15 7 11 min<br>Emergency & Critical Care 3<br>Queue Consultation Orders Prescriptions<br>C L I N ICA L CA R E<br>Outpatient Clinic Search... Date: Today Status: All Department<br>Clinical Specialties<br>NO. PATIENT REASON VITALS STATUS<br>Obstetrics & Gynecology<br>Maternal & Child Health A014 Adaeze Okafor Headache, 2 weeks BP 150/96 Waiting 18 min<br>Surgery & OT A015 Grace Eze Diabetes review FBS 9.1 With nurse<br> 5 more<br>A012 Femi Ola Back pain Normal Seen<br>Diagnostics & Support 6<br>Operations & Facilities 4 A016 Uche Nnaji Cough SpO2 93% Priority<br>Finance & Revenue 3 Showing 4 of 4 · sample data<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Clinic list fed by queue with waiting time per patient 

- ✓ Nurse pre-consultation: vitals, BMI, pain score, screening questions 

- ✓ Consultation in 3 columns: history, examination, plan 

###### Advanced features to add 

   - + Ambient AI scribe and voice dictation 

   - + Chronic-care dashboards (hypertension, diabetes, HIV with targets 

   - + Patient education leaflets sent to the app 

- ✓ Specialty templates and favourite order sets 

- ✓ E-prescription with dose checks and printable or digital script 

- ✓ Referral to another clinic or hospital with tracking 

- ✓ Medical certificates, sick notes and reports 

- ✓ Follow-up booked from the note 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 36 of 108 

###### Workflow 

|1<br>Patient called from|2<br>Nurse records vitals|3<br>Doctor consults and|4<br>Orders and|5<br>Follow-up booked;|
|---|---|---|---|---|
|queue||documents|prescription sent|visit closed for billing|



###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|My clinic list|`/opd/my-clinic-list`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Pre-consultation<br>(nurse)|`/opd/pre-consultation-`<br>`nurse`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Consultation|`/opd/consultation`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Orders|`/opd/orders`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Prescription|`/opd/prescription`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Follow-up|`/opd/follow-up`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields|GET|`/api/v1/opd/clinics/{id}/list`||
|---|---|---|---|---|
|ClinicSession|`id, clinic_id, provider_id, date, room`|POST|`/api/v1/opd/consultations`||
|Consultation|`id, encounter_id, complaint, history, exam,`<br>`assessment, plan, follow_up_date`|POST<br>POST|`/fhir/MedicationRequest`<br>`/api/v1/referrals`||
|Prescription|`id, encounter_id, items_json, signed_by,`<br>`status`|POST|`/api/v1/certificates`||
|||KPIs|to track||
|||Patient|s per session<br>Consultation time|Waiting time|
|||Follow|-up adherence%||



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 37 of 108 

C L I N I CA L CA R E IN CURRENT BUILD 



<!-- Start of picture text -->
13<br><!-- End of picture text -->

##### Clinical Specialties 

Specialty workspaces built on the shared EMR, each with its own templates, scores and devices. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Specialists Specialty nurses Therapists Specialty hub Cardiology Neurology Oncology Dental<br>Eye Mental health ENT<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/specialties<br>Cambridge Medical Clinical Care / Clinical Specialties 3 KA<br>Center<br>M H MS<br>Clinical Specialties New referral<br>Search Ctrl K Specialty workspaces built on the shared EMR, each with its own templates, scores and devices.<br>Command & Insight 2 Specialties Clinics today MDT this week Referrals waiting<br>Patient Access 6 14 9 3 27<br>Emergency & Critical Care 3<br>Hub Cardiology Oncology Dental Eye Mental health<br>C L I N ICA L CA R E<br>Outpatient Clinic Search... Date: Today Status: All Department<br>Clinical Specialties<br>SPECIALTY CLINIC TODAY PATIENTS WAITING LIST LEAD<br>Obstetrics & Gynecology<br>Maternal & Child Health Cardiology 09001400 18 6 days Dr. Ade<br>Surgery & OT Oncology Day unit 11 12 days Dr. Musa<br> 5 more<br>Dental 08001600 22 3 days Dr. Ola<br>Diagnostics & Support 6<br>Operations & Facilities 4 Mental health 10001500 9 21 days Dr. Ekpo<br>Finance & Revenue 3 Showing 4 of 4 · sample data<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Cardiology: ECG upload and viewer, echo reports, cath lab log, risk scores 

- ✓ Neurology: NIHSS stroke scale, EEG reports, seizure diary 

- ✓ Oncology: chemotherapy protocols, cycle scheduler, bodysurface-area dosing, toxicity grading 

- ✓ Dental: interactive tooth chart, procedures, dental imaging 

###### Advanced features to add 

   - + Multidisciplinary team MDT meeting module with decisions logged 

   - + Specialty-specific registries (cancer, stroke, sickle cell) 

   - + Device integration: ECG machines, audiometers, slit lamps 

- ✓ Ophthalmology: visual acuity, IOP, refraction, fundus images 

- ✓ Mental health: PHQ9, GAD7, care plans, restricted-access notes 

- ✓ ENT, dermatology (photo comparison), urology, orthopaedics templates 

- ✓ Paediatrics: growth charts, developmental milestones, weightbased dosing 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 38 of 108 

###### Workflow 

1 2 3 4 5 Referral or booking Specialty template Specialty scores and MDT review where Plan, follow-up, into specialty clinic opens in patient imaging captured needed registry update workspace 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Specialty hub|`/specialties/specialty-hub`|Dashboard|KPI tiles, charts, drill-down links|
|Cardiology|`/specialties/cardiology`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Neurology|`/specialties/neurology`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Oncology|`/specialties/oncology`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Dental|`/specialties/dental`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Eye|`/specialties/eye`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Mental health|`/specialties/mental-health`|Dashboard|KPI tiles, charts, drill-down links|
|ENT|`/specialties/ent`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



|Data model||API|endpoints|
|---|---|---|---|
|Entity|Key fields|GET|`/api/v1/specialties`|
|SpecialtyTemplate|`id, specialty, version, schema_json`|GET|`/api/v1/specialty-templates/{specialty}`|
|SpecialtyRecord|`id, encounter_id, template_id,`|POST|`/api/v1/specialty-records`|
||`data_json`|POST|`/api/v1/mdt/meetings`|
|MDTMeeting|`id, specialty, date, patients[],`<br>`decisions_json`|KPIs|to track|
|||Referra|l to first visit (days)<br>Protocol adherence%|
|||MDT d|ecisions actioned%|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 39 of 108 

IN CURRENT BUILD 



<!-- Start of picture text -->
14<br><!-- End of picture text -->

C L I N I CA L CA R E 

##### Obstetrics & Gynecology 

Complete maternity and gynaecology care: antenatal, labour, delivery, postnatal and gynae clinics. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Obstetrician Midwife Gynaecologist O&G overview Pregnancy & antenatal register Labour board<br>Neonatal nurse Partograph Delivery record Postnatal Gynae clinic<br>Family planning<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/obgyn<br>Cambridge Medical Clinical Care / Obstetrics & Gynecology 3 KA<br>Center<br>M H MS<br>Obstetrics & Gynecology Register pregnancy<br>Search Ctrl K Complete maternity and gynaecology care: antenatal, labour, delivery, postnatal and gynae clini...<br>Command & Insight 2 O&G records Needs closer review In labour Deliveries today<br>Patient Access 6 2 2 3 5<br>Emergency & Critical Care 3<br>Overview Pregnancy & antenatal Labour Postnatal Gynae Family planning<br>C L I N ICA L CA R E<br>Outpatient Clinic Search... Date: Today Status: All Department<br>Clinical Specialties<br>PATIENT GA EDD RISK NEXT CONTACT<br>Obstetrics & Gynecology<br>Folake Adeyemi 32 w 12 Feb 2027 Pre-eclampsia signs Today<br>Maternal & Child Health<br>Surgery & OT Zainab Ibrahim 28 w 9 Mar 2027 Anaemia 11 Dec<br> 5 more<br>Chioma Eze 20 w 28 Apr 2027 Low 2 Jan<br>Diagnostics & Support 6<br>Operations & Facilities 4 Rukayat Bello 38 w 18 Dec 2026 Previous C-section Daily<br>Finance & Revenue 3 Showing 4 of 4 · sample data<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Antenatal registration: LMP, EDD, gravida/para, history, risk factors (live today) 

- ✓ Risk flags and danger signs with 'Needs closer review' counter (live today) 

- ✓ ANC visit schedule WHO 8 contacts) with reminders 

###### Advanced features to add 

   - + MEOWS early-warning chart with escalation 

   - + CTG integration and storage 

   - + Birth notification sent to the national registry 

   - + Pregnancy tracker in the patient app with dangersign alerts 

- ✓ Digital partograph with alert and action lines 

- ✓ Labour board: all women in labour by room and stage 

- ✓ Delivery record: mode, outcome, blood loss, Apgar, newborn details 

- ✓ Postnatal checks for mother and baby; breastfeeding support 

- ✓ Gynae clinic, colposcopy and fertility templates; family planning register 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 40 of 108 

###### Workflow 

1 2 3 4 5 Booking visit and risk Scheduled ANC Admission in labour; Delivery recorded; Postnatal follow-up assessment contacts with alerts partograph started newborn registered and family planning 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|O&G overview|`/obgyn/o-g-overview`|Dashboard|KPI tiles, charts, drill-down links|
|Pregnancy & antenatal<br>register|`/obgyn/pregnancy-antenatal-`<br>`register`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Labour board|`/obgyn/labour-board`|Board / map|Live cards or map, WebSocket updates, filters,<br>wall mode|
|Partograph|`/obgyn/partograph`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Delivery record|`/obgyn/delivery-record`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Postnatal|`/obgyn/postnatal`|List + drawer|Table with search, filters, export; row opens 480<br>px drawer|
|Gynae clinic|`/obgyn/gynae-clinic`|List + drawer|Table with search, filters, export; row opens 480<br>px drawer|
|Family planning|`/obgyn/family-planning`|List + drawer|Table with search, filters, export; row opens 480<br>px drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields|POST|`/api/v1/obgyn/pregnancies`|
|---|---|---|---|
|Pregnancy|`id, patient_id, lmp, edd, gravida, para,`|POST|`/api/v1/obgyn/pregnancies/{id}/anc-visits`|
||`risk_level, status`|POST|`/api/v1/obgyn/labour`|
|ANCVisit|`pregnancy_id, date, ga_weeks, bp, weight,`<br>`fundal_height, fhr, urine, notes`|POST|`/api/v1/obgyn/labour/{id}/partograph`|
|LabourRecord|`pregnancy_id, admitted_at,`|POST|`/api/v1/obgyn/newborns`|
||`partograph_json, delivery_at, mode, ebl_ml`|KPIs|to track|
|Newborn|`id, labour_id, sex, weight_g, apgar_1,`<br>`apgar_5, outcome`|ANC 4|/ 8 contacts coverage<br>C-section rate|



PPH rate Maternal and perinatal mortality 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 41 of 108 

IN CURRENT BUILD 



<!-- Start of picture text -->
C L I N I CA L CA R E<br>15<br>Maternalternalernalrnalall<br><!-- End of picture text -->

##### Maternalternalernalrnalall & Child Health 

Child wellness, immunisation, growth and nutrition, linked to the mother's record. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Paediatrician Community health officer Child register Immunisation Growth monitoring IMNCI<br>Immunisation nurse Nutritionist Nutrition Outreach<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/mch<br>Cambridge Medical Clinical Care / Maternal & Child Health 3 KA<br>Center<br>M H MS Maternal & Child Health Register child<br>Search Ctrl K Child wellness, immunisation, growth and nutrition, linked to the mother's record.<br>Command & Insight 2 Children Due today Defaulters Fully immunised<br>Patient Access 6 1,240 38 19 86%<br>Emergency & Critical Care 3<br>Register Immunisation Growth Nutrition Outreach<br>C L I N ICA L CA R E<br> 1 above Search... Date: Today Status: All Department<br>Clinical Specialties<br>CHILD AGE DUE VACCINE GROWTH STATUS<br>Obstetrics & Gynecology<br>Maternal & Child Health Baby Okafor 6 w Penta 1, OPV 1, PCV 1 Normal Due today<br>Surgery & OT Ayo Lawal 9 m Measles 1, Yellow fever Underweight Due today<br>Nursing & Inpatient Care<br>Nkem Obi 14 w Penta 3 Normal Missed 2 weeks<br> 4 more<br>Diagnostics & Support 6 Sadiq Musa 12 m - Normal Complete<br>Operations & Facilities 4 Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Child record linked to mother; birth details imported from delivery 

- ✓ National immunisation schedule with due, given and missed status 

###### Advanced features to add 

   - + SMS and app reminders for due vaccines 

   - + Defaulter tracing list for outreach teams 

   - + Digital child health card with QR 

- ✓ Vaccine stock and cold-chain link per session 

- ✓ WHO growth charts (weight, length, head circumference) with z- scores 

- ✓ IMNCI assessment and classification 

- ✓ Nutrition screening MUAC and malnutrition programme 

- ✓ Developmental milestones checklist 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 42 of 108 

###### Workflow 

1 2 3 4 5 Child registered at Schedule generated Visit: vaccines, Missed doses Reports to birth or first visit growth, screening flagged for tracing immunisation programme 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Child register|`/mch/child-register`|Form / wizard|Steps, autosave, inline validation, sign button|
|Immunisation|`/mch/immunisation`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Growth monitoring|`/mch/growth-monitoring`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|IMNCI|`/mch/imnci`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Nutrition|`/mch/nutrition`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Outreach|`/mch/outreach`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### API endpoints 

###### Data model 

|Entity|Key fields|POST|`/api/v1/mch/children`|
|---|---|---|---|
|Child|`patient_id, mother_id, birth_weight_g,`|GET|`/api/v1/mch/children/{id}/schedule`|
||`gestation_weeks`|POST|`/fhir/Immunization`|
|Immunisation|`id, child_id, vaccine, dose_no, due_date,`<br>`given_at, batch_no, site`|POST|`/api/v1/mch/growth`|
|GrowthMeasure|`child_id, date, weight_kg, length_cm,`|KPIs|to track|
||`hc_cm, muac_mm, zscores_json`|||



Fully immunised by 12 months % Dropout rate Penta1Penta3 Malnutrition cases Defaulters traced % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 43 of 108 



<!-- Start of picture text -->
16<br><!-- End of picture text -->

C L I N I CA L CA R E IN CURRENT BUILD 

##### Surgery & OT 

Plan, run and record every operation safely, from booking to recovery. 

U S E R S E R S R S 

S C R E E N S C R E E N S R E E N S E E N S N S 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S C R E E N S R E E N S E E N S N S<br>Surgeon Anaesthetist Theatre nurse Theatre board Surgery booking Pre-op checklist<br>Theatre manager Recovery nurse WHO safety checklist Anaesthesia record Operation note<br>Recovery PACU<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/surgery<br>Cambridge Medical Clinical Care / Surgery & OT 3 KA<br>Center<br>M H MS<br>Surgery & OT Book case<br>Search Ctrl K Plan, run and record every operation safely, from booking to recovery.<br>Command & Insight 2 Cases today In progress Delayed Utilisation<br>Patient Access 6 14 3 1 84%<br>Emergency & Critical Care 3<br>Board Bookings Checklist Anaesthesia Recovery<br>C L I N ICA L CA R E<br> 2 above Search... Date: Today Status: All Department<br>Obstetrics & Gynecology<br>THEATRE TIME PROCEDURE SURGEON STATUS<br>Maternal & Child Health<br>OT1 0800 Laparoscopic cholecystectomy Dr. Bello In recovery<br>Surgery & OT<br>Nursing & Inpatient Care OT1 1030 Inguinal hernia repair Dr. Bello Time out<br>Bed & Ward Management<br>OT2 0900 Caesarean section Dr. Ekpo In progress<br> 3 more<br>Diagnostics & Support 6 OT3 1100 ORIF femur Dr. Musa Delayed 40 min<br>Operations & Facilities 4 Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Theatre schedule by room with drag-and-drop timeline 

- ✓ Surgery booking: procedure, surgeon, anaesthesia type, equipment, blood 

- ✓ Pre-op assessment and consent capture (e-signature) 

- ✓ WHO surgical safety checklist (sign in, time out, sign out) that blocks progress until complete 

###### Advanced features to add 

   - + Live theatre status display for families (privacysafe codes) 

   - + CSSD tray tracking linked to each case 

   - + Overrun prediction and auto-resequencing suggestions 

- ✓ Anaesthesia record with drug and vitals timeline 

- ✓ Operation note templates; implant and instrument tracking 

- ✓ Recovery scoring Aldrete) and discharge to ward 

- ✓ Surgeon logbook and theatre utilisation 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 44 of 108 

###### Workflow 

1 2 3 4 5 Booking and pre-op Consent and Time out; surgery; Sign out; recovery Transfer to ward; assessment checklist sign-in operation note scoring billing captured 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Theatre board|`/surgery/theatre-board`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Surgery booking|`/surgery/surgery-booking`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Pre-op checklist|`/surgery/pre-op-checklist`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|WHO safety<br>checklist|`/surgery/who-safety-`<br>`checklist`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Anaesthesia record|`/surgery/anaesthesia-record`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Operation note|`/surgery/operation-note`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Recovery PACU|`/surgery/recovery-pacu`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields|GET|`/api/v1/ot/board?date=`|
|---|---|---|---|
|SurgeryCase|`id, patient_id, procedure_code,`|POST|`/api/v1/ot/cases`|
||`surgeon_id, anaesthetist_id, room_id,`<br>`planned_start, status`|POST|`/api/v1/ot/cases/{id}/checklist`|
|SafetyChecklist|`case_id, phase, items_json,`|POST|`/api/v1/ot/cases/{id}/op-note`|
||`completed_by, at`|PATCH|`/api/v1/ot/cases/{id}/status`|
|AnaesthesiaRecord|`case_id, type, events_json, vitals_ref`|KPIs|to track|
|Implant|`case_id, item_code, lot_no, expiry`|Theatre|utilisation%<br>First-case on-time start%|



Cancellations on the day Surgical site infection rate 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 45 of 108 

IN CURRENT BUILD 



<!-- Start of picture text -->
C L I N I CA L CA R E<br>17<br>Nursingursingingngg &<br><!-- End of picture text -->

##### Nursingursingingngg & Inpatient Care 

Everything a ward nurse does: tasks, medicines, assessments, care plans and handover. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Ward nurse Nurse in charge Nursing director Ward board My tasks eMAR Vitals & charts Assessments<br>Health care assistant Care plans Handover<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/nursing<br>Cambridge Medical Clinical Care / Nursing & Inpatient Care 3 KA<br>Center<br>M H MS<br>Nursing & Inpatient Care Scan wristband<br>Search Ctrl K Everything a ward nurse does: tasks, medicines, assessments, care plans and handover.<br>Command & Insight 2 Patients Tasks due Meds overdue NEWS2 red<br>Patient Access 6 22 31 2 1<br>Emergency & Critical Care 3<br>Ward board My tasks eMAR Assessments Handover<br>C L I N ICA L CA R E<br> 3 above Search... Date: Today Status: All Department<br>Maternal & Child Health<br>BED PATIENT NEXT TASK NEWS2 STATUS<br>Surgery & OT<br>304 Tolu Ade IV antibiotics 1200 4 Due in 10 min<br>Nursing & Inpatient Care<br>Bed & Ward Management 312 Ngozi Uba Vitals hourly 7 Escalated<br>Dialysis & Renal<br>307 Ibrahim Sule Wound dressing 1 Done<br> 2 more<br>Diagnostics & Support 6 315 Kemi Ojo Discharge teaching 0 Discharge today<br>Operations & Facilities 4 Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Ward board: every bed with tasks due, early-warning score and alerts 

- ✓ eMAR with barcode scan of patient wristband and medicine 5 rights) 

###### Advanced features to add 

   - + Nurse-call and smart-bed integration 

   - + Workload acuity score to balance assignments 

   - + Offline mode on ward tablets 

- ✓ Vitals entry with automatic NEWS2 and escalation 

- ✓ Risk assessments: falls Morse), pressure ulcer Braden), pain, nutrition MUST 

- ✓ Nursing care plans with goals and evaluations 

- ✓ Intake/output and wound charts with photos 

- ✓ SBAR shift handover generated from the record 

- ✓ Admission and discharge checklists, patient education 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 46 of 108 

###### Workflow 

1 2 3 4 5 Shift starts: handover Tasks and medicines Vitals and Escalate Handover generated reviewed worked through assessments deteriorating patients at shift end recorded 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Ward board|`/nursing/ward-board`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|My tasks|`/nursing/my-tasks`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|eMAR|`/nursing/emar`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Vitals & charts|`/nursing/vitals-charts`|Form / wizard|Steps, autosave, inline validation, sign button|
|Assessments|`/nursing/assessments`|Form / wizard|Steps, autosave, inline validation, sign button|
|Care plans|`/nursing/care-plans`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Handover|`/nursing/handover`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity<br>Key|fields|
|---|---|
|NursingTask<br>`id,`<br>`by,`|`patient_id, type, due_at, done_at,`<br>`status`|
|MedAdministration<br>`id,`<br>`sche`<br>`by,`|`order_id, patient_id,`<br>`duled_at, given_at, dose, scan_ok,`<br>`reason_not_given`|
|Assessment<br>`id,`<br>`data`|`patient_id, tool, score,`<br>`_json, at, by`|
|CarePlan<br>`id,`<br>`inte`|`patient_id, problem, goals,`<br>`rventions, evaluation`|



###### API endpoints 



<!-- Start of picture text -->
GET /api/v1/wards/{id}/board<br>GET /api/v1/nursing/tasks?nurse=me<br>POST /api/v1/emar/administrations<br>POST /api/v1/nursing/assessments<br>GET /api/v1/wards/{id}/handover<br>KPIs to track<br>Medicines given on time % Falls per 1,000 bed days<br>Pressure ulcers Escalation response time<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 47 of 108 

C L I N I CA L CA R E IN CURRENT BUILD 



<!-- Start of picture text -->
18<br><!-- End of picture text -->

##### Bed & Ward Management 

Real-time bed status for the whole hospital, with admission, transfer and discharge flow. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Bed manager Nurse in charge Admissions officer Hospital bed map Ward floor plan Bed requests Transfers<br>Housekeeping supervisor Discharges Housekeeping<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/beds<br>Cambridge Medical Clinical Care / Bed & Ward Management 3 KA<br>Center<br>M H MS<br>Bed & Ward Management Allocate bed<br>Search Ctrl K Real-time bed status for the whole hospital, with admission, transfer and discharge flow.<br>Command & Insight 2 Total beds Free Cleaning Requests<br>Patient Access 6 200 19 6 8<br>Emergency & Critical Care 3<br>Hospital map Floor plan Requests Transfers Discharges<br>C L I N ICA L CA R E<br> 4 above Search... Date: Today Status: All Department<br>Surgery & OT<br>REQUEST PATIENT FROM NEEDS PRIORITY<br>Nursing & Inpatient Care<br>BR221 Sola Adeyemi Emergency Medical, isolation Urgent<br>Bed & Ward Management<br>Dialysis & Renal BR222 Bisi Lawal ICU (step-down) Surgical Today<br>Physiotherapy &<br>Rehabilitation BR223 Chioma Eze Maternity clinic Antenatal ward Routine<br> 1 more BR224 Musa Garba Theatre Surgical Today<br>Diagnostics & Support 6<br>Showing 4 of 4 · sample data<br>Operations & Facilities 4<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Colour floor plan per ward: free, occupied, cleaning, reserved, blocked 

- ✓ Bed request queue from ED, theatre and clinics with priority 

- ✓ Drag a patient onto a bed to admit; transfer between wards 

- ✓ Discharge workflow: summary, medicines, bill clearance, transport 

###### Advanced features to add 

   - + Expected-discharge date and AI discharge prediction 

   - + Hospital-wide capacity view shared with MedXRescue 

   - + Discharge lounge tracking 

- ✓ Housekeeping notified automatically when a bed is vacated 

- ✓ Isolation and gender rules on allocation 

- ✓ Bed charges started and stopped automatically 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 48 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Bed requested Bed manager Patient admitted; Transfers logged Discharge; bed to<br>allocates charges start cleaning, then free<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Hospital bed map|`/beds/hospital-bed-map`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Ward floor plan|`/beds/ward-floor-plan`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Bed requests|`/beds/bed-requests`|Form / wizard|Steps, autosave, inline validation, sign button|
|Transfers|`/beds/transfers`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Discharges|`/beds/discharges`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Housekeeping|`/beds/housekeeping`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Ward|`id, name, type, gender_rule, floor`|
|Bed|`id, ward_id, code, type, status, isolation,`<br>`patient_id`|
|Admission|`id, patient_id, bed_id, admitted_at,`<br>`consultant_id, expected_discharge,`<br>`discharged_at, discharge_type`|
|BedRequest|`id, patient_id, source, priority,`<br>`requested_at, allocated_bed_id`|



###### API endpoints 



<!-- Start of picture text -->
GET /api/v1/beds?ward=<br>POST /api/v1/bed-requests<br>POST /api/v1/admissions<br>POST /api/v1/admissions/{id}/transfer<br>POST /api/v1/admissions/{id}/discharge<br>KPIs to track<br>Occupancy % Bed turnaround time<br><!-- End of picture text -->

Discharges before noon % Average length of stay 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 49 of 108 



<!-- Start of picture text -->
19<br><!-- End of picture text -->

C L I N I CA L CA R E 

NEW MODULE 

##### Dialysis & Renal 

Schedule and chart haemodialysis sessions with machine and access tracking. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>Nephrologist Dialysis nurse Session schedule Session chart Vascular access Machines<br><!-- End of picture text -->

U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/dialysis<br>Cambridge Medical Clinical Care / Dialysis & Renal 3 KA<br>Center<br>M H MS<br>Dialysis & Renal Start session<br>Search Ctrl K Schedule and chart haemodialysis sessions with machine and access tracking.<br>Command & Insight 2 Sessions today Machines Running Missed<br>Patient Access 6 18 8 6 1<br>Emergency & Critical Care 3<br>Schedule Sessions Access<br>C L I N ICA L CA R E<br> 5 above Search... Date: Today Status: All Department<br>Nursing & Inpatient Care<br>MACHINE PATIENT SLOT UF GOAL STATUS<br>Bed & Ward Management<br>HD1 Peter Udo 0700 2.5 L Running<br>Dialysis & Renal<br>Physiotherapy & HD2 Grace Eze 0700 2.0 L Running<br>Rehabilitation<br>Dietetics & Kitchen HD3 Kunle Ajibola 1100 3.0 L Scheduled<br>Diagnostics & Support 6 HD4 - - - Disinfection<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Recurring session schedules per patient 

- ✓ Pre, intra and post-dialysis vitals and weights 

- ✓ Prescription: duration, blood flow, dialysate, anticoagulation 

- ✓ Vascular access record and complications 

- ✓ Machine allocation and disinfection log 

- ✓ Monthly labs and adequacy Kt/V, URR 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 50 of 108 

###### Workflow 

1 2 3 4 5 Scheduled Pre-assessment Session charted Post-assessment Billing 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Session schedule|`/dialysis/session-schedule`|Calendar|Day/week views, drag-and-drop, conflict warnings|
|Session chart|`/dialysis/session-chart`|Form / wizard|Steps, autosave, inline validation, sign button|
|Vascular access|`/dialysis/vascular-access`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Machines|`/dialysis/machines`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

###### API endpoints 

Entity Key fields GET `/api/v1/dialysis/schedule` DialysisSession `id, patient_id, machine_id, start, end,` POST `/api/v1/dialysis/sessions pre_wt, post_wt, uf_ml, notes` KPIs to track Sessions per machine per day URR above 65% share 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 51 of 108 

C L I N I CA L CA R E NEW MODULE 



<!-- Start of picture text -->
20<br><!-- End of picture text -->

##### Physiotherapy & Rehabilitation 

Referrals, assessments, therapy sessions and outcome measures for rehabilitation. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Physiotherapist Occupational therapist Referrals Assessment Session notes Exercise plans<br>Speech therapist Outcomes<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/physio<br>Cambridge Medical Clinical Care / Physiotherapy & Rehabilitation 3 KA<br>Center<br>M H MS<br>Physiotherapy & Rehabilitation New plan<br>Search Ctrl K Referrals, assessments, therapy sessions and outcome measures for rehabilitation.<br>Command & Insight 2 Referrals Sessions today Home plans DNA<br>Patient Access 6 12 34 58 2<br>Emergency & Critical Care 3<br>Referrals Sessions Plans<br>C L I N ICA L CA R E<br> 5 above Search... Date: Today Status: All Department<br>Nursing & Inpatient Care<br>PATIENT DISCIPLINE SESSION SCORE STATUS<br>Bed & Ward Management<br>Ibrahim Sule Physio (post-op) 3 of 10 Barthel 60 Improving<br>Dialysis & Renal<br>Physiotherapy & Bisi Lawal Cardiac rehab 1 of 8 - Started<br>Rehabilitation<br>Dietetics & Kitchen Femi Ola Back pain 5 of 6 Pain 3/10 Improving<br>Diagnostics & Support 6 Ade Kola Stroke OT 7 of 20 Barthel 45 Slow<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Referral queue from wards and clinics 

- ✓ Assessment templates (musculoskeletal, neuro, cardio-respiratory) 

- ✓ Session notes and attendance 

- ✓ Home exercise plans with videos in the patient app 

- ✓ Outcome scores (e.g. Barthel index) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 52 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Referral Assessment Plan Sessions Discharge with<br>outcomes<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Referrals|`/physio/referrals`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Assessment|`/physio/assessment`|Form / wizard|Steps, autosave, inline validation, sign button|
|Session notes|`/physio/session-notes`|Form / wizard|Steps, autosave, inline validation, sign button|
|Exercise plans|`/physio/exercise-plans`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Outcomes|`/physio/outcomes`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Data model|||API endpoints|
|Entity|Key fields||GET<br>`/api/v1/rehab/referrals`|
|TherapyPlan|`id, patient_id, discipline`|`, goals,`|POST<br>`/api/v1/rehab/sessions`|
||`sessions_planned`||KPIttk|
|TherapySession|`plan_id, date, notes, outc`|`ome_score`|s o rac<br>Sessions per therapist<br>Outcome improvement|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 53 of 108 



<!-- Start of picture text -->
21<br><!-- End of picture text -->



<!-- Start of picture text -->
C L I N I CA L CA R E<br><!-- End of picture text -->

NEW MODULE 

##### Dietetics & Kitchen 

Therapeutic diets ordered on the ward, prepared in the kitchen and delivered on time. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Dietitian Ward nurse Kitchen manager Diet orders Nutrition assessment Menu planner<br>Kitchen production Delivery<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/diet<br>Cambridge Medical Clinical Care / Dietetics & Kitchen 3 KA<br>Center<br>M H MS<br>Dietetics & Kitchen Order diet<br>Search Ctrl K Therapeutic diets ordered on the ward, prepared in the kitchen and delivered on time.<br>Command & Insight 2 Meals today Special diets NPO Late<br>Patient Access 6 610 88 14 3<br>Emergency & Critical Care 3<br>Orders Production Delivery<br>C L I N ICA L CA R E<br> 5 above Search... Date: Today Status: All Department<br>Nursing & Inpatient Care<br>WARD REGULAR DIABETIC RENAL SOFT / LIQUID<br>Bed & Ward Management<br>Ward 3 14 5 2 1<br>Dialysis & Renal<br>Physiotherapy & Ward 5 18 3 0 2<br>Rehabilitation<br>Maternity 24 2 0 0<br>Dietetics & Kitchen<br>ICU 0 0 1 8 tube feeds<br>Diagnostics & Support 6<br>Operations & Facilities 4 Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Diet orders from the ward (diabetic, renal, low salt, soft, NPO, tube feeds) 

- ✓ Allergy and religious requirement checks 

- ✓ Nutrition screening and dietitian assessments 

- ✓ Kitchen production list by ward and meal 

- ✓ Meal delivery confirmation and charges 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 54 of 108 

###### Workflow 

1 2 3 4 5 Diet ordered Kitchen list Prepared Delivered Charged 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Diet orders|`/diet/diet-orders`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Nutrition assessment|`/diet/nutrition-assessment`|Form / wizard|Steps, autosave, inline validation, sign button|
|Menu planner|`/diet/menu-planner`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Kitchen production|`/diet/kitchen-production`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Delivery|`/diet/delivery`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

Entity Key fields DietOrder `id, patient_id, diet_type, texture, allergies, start, end` 

###### API endpoints 

POST `/api/v1/diet/orders` 

GET `/api/v1/kitchen/production?meal=` 

###### KPIs to track 

Meals delivered on time % 

Malnourished patients reviewed % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 55 of 108 

P A R T 5 

## Diagnostics & Support 

Laboratory, imaging, pharmacy, blood and sterile services. 

###### Diagnostics & Support 

One hub for all diagnostic and support services: orders, results and turnaround across departments. 

###### Laboratory 

A complete laboratory information system, from sample collection to verified result. 

###### Radiology 

Imaging from request to report, with a built-in image viewer and AI prioritisation. 

###### Pharmacy 

Closed-loop medicines management: prescribe, verify, dispense, administer and restock. 

###### Blood Bank 

###### NEW 

Safe blood: donors, screening, storage, crossmatch and transfusion tracking. 

###### CSSD Sterile Services) 

###### NEW 

Track every surgical tray through cleaning, sterilisation and use. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 56 of 108 

IN CURRENT BUILD 

D I AG N O S T I C S & S U P P O R T 

###### 22 

##### Diagnostics & Support 

One hub for all diagnostic and support services: orders, results and turnaround across departments. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Diagnostic managers Doctors (ordering) Orders hub Results inbox Turnaround dashboard<br>Quality officer Critical results log<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/diagnostics<br>Cambridge Medical Diagnostics & Support / Diagnostics & Support 3 KA<br>Center<br>M H MS<br>Diagnostics & Support Order<br>Search Ctrl K One hub for all diagnostic and support services: orders, results and turnaround across departme...<br>Command & Insight 2 Open orders Results to ack Critical TAT on target<br>Patient Access 6 312 27 3 92%<br>Emergency & Critical Care 3<br>Orders Results inbox Turnaround Critical log<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br>Diagnostics & Support ORDER PATIENT SERVICE ORDERED STATUS<br>Laboratory LAB8812 Tolu Ade Potassium 0810 Critical 5.9<br>Radiology<br>RAD2210 Uche Nnaji Chest X-ray 0840 Reported<br>Pharmacy<br>Blood Bank LAB8820 Grace Eze HbA1c 0905 Processing<br> 1 more PHY310 Ibrahim Sule Physiotherapy Yesterday Scheduled<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Single order catalogue for lab, imaging, pharmacy, blood bank, physiotherapy, dietetics 

- ✓ Results inbox per doctor with acknowledge-and-act 

###### Advanced features to add 

   - + Unacknowledged-result safety net: escalates after a set time 

   - + Patient app notification when results are released 

- ✓ Turnaround dashboard by test and department 

- ✓ Critical-results log with call-back confirmation 

- ✓ Outsourced test tracking (reference labs) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 57 of 108 

###### Workflow 

1 2 3 4 5 Order placed in EMR Routed to the right Result released Ordering doctor Escalation if not department acknowledges acknowledged 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Orders hub|`/diagnostics/orders-hub`|Dashboard|KPI tiles, charts, drill-down links|
|Results inbox|`/diagnostics/results-inbox`|List +|Table with search, filters, export; row opens 480 px|
|||drawer|drawer|
|Turnaround|`/diagnostics/turnaround-`|Dashboard|KPI tiles, charts, drill-down links|
|dashboard|`dashboard`|||
|Critical results log|`/diagnostics/critical-results-`|List +|Table with search, filters, export; row opens 480 px|
||`log`|drawer|drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|ServiceRequest|`id, patient_id, category, code, priority,`|
||`status, ordered_at`|
|ResultAck|`result_id, provider_id, acked_at, action`|



###### API endpoints 

GET `/api/v1/orders?status=` GET `/api/v1/results/inbox` POST `/api/v1/results/{id}/ack` GET `/api/v1/diagnostics/tat` 

###### KPIs to track 

Results acknowledged within 24 h % 

Critical results called within 30 min % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 58 of 108 

D I AG N O S T I C S & S U P P O R T IN CURRENT BUILD 

###### 23 

##### Laboratory 

A complete laboratory information system, from sample collection to verified result. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Phlebotomist Lab scientist Pathologist Worklist Sample collection Accessioning Result entry<br>Lab manager Verification QC Microbiology Reports<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/lab<br>Cambridge Medical Diagnostics & Support / Laboratory 3 KA<br>Center<br>M H MS<br>Laboratory Receive sample<br>Search Ctrl K A complete laboratory information system, from sample collection to verified result.<br>Command & Insight 2 Samples today Pending Critical TAT on target<br>Patient Access 6 486 64 3 94%<br>Emergency & Critical Care 3<br>Worklist Collection Results Verify QC Micro<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br>Diagnostics & Support BARCODE PATIENT TEST RESULT STATUS<br>Laboratory S55120 Tolu Ade Electrolytes K 5.9 mmol/L Critical<br>Radiology<br>S55121 Grace Eze HbA1c 8.4% To verify<br>Pharmacy<br>Blood Bank S55122 Ayo Lawal FBC Hb 9.8 g/dL Low<br> 1 more S55123 Femi Ola Lipid profile - On analyser<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Test catalogue with panels, specimen types, reference ranges by age and sex 

- ✓ Barcode labels at collection; sample journey tracking 

###### Advanced features to add 

   - + Home sample collection booking 

   - + Reagent stock linked to test volumes 

   - + Reference-lab send-out tracking 

- ✓ Analyser interfaces ASTM / HL7 for automatic results 

- ✓ Result entry with delta checks and flags H, L, critical) 

- ✓ Two-step verification and auto-verification rules 

- ✓ Critical-value alert to the doctor with call-back log 

- ✓ Quality control with Levey-Jennings charts and Westgard rules 

- ✓ Microbiology culture workflow and antibiogram; histopathology reports 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 59 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Order received Sample collected Received and Analysed and Released to EMR;<br>and labelled accessioned verified critical values<br>phoned<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Worklist|`/lab/worklist`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Sample collection|`/lab/sample-collection`|Form / wizard|Steps, autosave, inline validation, sign button|
|Accessioning|`/lab/accessioning`|Form / wizard|Steps, autosave, inline validation, sign button|
|Result entry|`/lab/result-entry`|Form / wizard|Steps, autosave, inline validation, sign button|
|Verification|`/lab/verification`|Form / wizard|Steps, autosave, inline validation, sign button|
|QC|`/lab/qc`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Microbiology|`/lab/microbiology`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Reports|`/lab/reports`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

- Entity Key fields LabOrder `id, patient_id, tests[], priority, ordered_by, status` 

- Specimen `id, order_id, barcode, type, collected_at, received_at, rejected_reason` 

- LabResult `id, specimen_id, test_code, value, unit, flag, ref_range, verified_by, verified_at` 

- QCRun `analyser_id, level, test_code, value, rule_violations, at` 

###### API endpoints 



<!-- Start of picture text -->
GET /api/v1/lab/worklist<br>POST /api/v1/lab/specimens<br>POST /api/v1/lab/results<br>POST /api/v1/lab/results/{id}/verify<br>POST /fhir/DiagnosticReport<br>KPIs to track<br>Turnaround time by test Sample rejection rate<br><!-- End of picture text -->



<!-- Start of picture text -->
QC failures Critical values notified %<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 60 of 108 

D I AG N O S T I C S & S U P P O R T IN CURRENT BUILD 

###### 24 

##### Radiology 

Imaging from request to report, with a built-in image viewer and AI prioritisation. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Radiographer Sonographer Radiologist Worklist Scheduling Modality worklist Image viewer<br>Imaging manager Reporting Dose log<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/radiology<br>Cambridge Medical Diagnostics & Support / Radiology 3 KA<br>Center<br>M H MS<br>Radiology Open viewer<br>Search Ctrl K Imaging from request to report, with a built-in image viewer and AI prioritisation.<br>Command & Insight 2 Studies today Unreported AI-flagged Avg report<br>Patient Access 6 138 22 4 47 min<br>Emergency & Critical Care 3<br>Worklist Schedule Viewer Reports Dose<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br>Diagnostics & Support STUDY PATIENT MODALITY AI FLAG STATUS<br>Laboratory ST9001 Unknown male CT head Possible bleed Urgent read<br>Radiology<br>ST9002 Uche Nnaji Chest X-ray Opacity Reading<br>Pharmacy<br>Blood Bank ST9003 Chioma Eze Obstetric US - Reported<br> 1 more ST9004 Kunle Ajibola MRI knee - Scheduled 1400<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Imaging requests with protocol and safety questions (pregnancy, contrast, implants) 

- ✓ Scheduling per modality: X-ray, ultrasound, CT, MRI, mammography, fluoroscopy 

###### Advanced features to add 

   - + AI triage flags possible findings and reorders the worklist 

   - + Teleradiology for remote reporting 

   - + Patient image sharing by secure link 

- ✓ DICOM modality worklist; images stored in PACS 

- ✓ Zero-footprint web viewer: window/level, measure, compare priors 

- ✓ Structured reporting templates and voice dictation 

- ✓ Critical findings notification to the referring doctor 

- ✓ Radiation dose tracking per patient 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 61 of 108 

###### Workflow 

1 2 3 4 5 Request and safety Scheduled and Images to PACS Reported and signed Report in EMR; check performed critical findings called 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Worklist|`/radiology/worklist`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Scheduling|`/radiology/scheduling`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Modality worklist|`/radiology/modality-worklist`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Image viewer|`/radiology/image-viewer`|Viewer|Full-screen tool with side panel|
|Reporting|`/radiology/reporting`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Dose log|`/radiology/dose-log`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields||
|---|---|---|
|ImagingOrder|`id, patient_i`|`d, modality, body_part,`|
||`protocol, pri`|`ority, status`|
|Study|`id, order_id,`|`study_uid, modality,`|
||`performed_at,`|`images_count`|
|RadiologyReport|`id, study_id,`<br>`critical, sig`|`findings, impression,`<br>`ned_by, signed_at`|



###### API endpoints 

|GET|`/api/v1/radiology/worklist`|
|---|---|
|POST|`/api/v1/radiology/orders`|
|GET|`/dicomweb/studies/{uid}`|
|POST|`/api/v1/radiology/reports`|
|POST|`/fhir/ImagingStudy`|



KPIs to track Report turnaround Scan waiting time Repeat-image rate Equipment uptime 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 62 of 108 

D I AG N O S T I C S & S U P P O R T IN CURRENT BUILD 

###### 25 

##### Pharmacy 

Closed-loop medicines management: prescribe, verify, dispense, administer and restock. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Pharmacist Pharmacy technician Store officer Verification queue Dispensing Inpatient orders Stock<br>Doctor (prescriber) Controlled drugs Formulary<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/pharmacy<br>Cambridge Medical Diagnostics & Support / Pharmacy 3 KA<br>Center<br>M H MS<br>Pharmacy Scan Rx<br>Search Ctrl K Closed-loop medicines management: prescribe, verify, dispense, administer and restock.<br>Command & Insight 2 To verify Dispensed today Low stock Expiring 90 d<br>Patient Access 6 17 402 9 14<br>Emergency & Critical Care 3<br>Verify Dispense Inpatient Stock Controlled Formulary<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br> 1 above RX PATIENT ITEMS CHECK STATUS<br>Laboratory RX7741 Adaeze Okafor Amlodipine, Losartan Passed To verify<br>Radiology<br>RX7742 Tolu Ade Ceftriaxone IV Renal dose Intervention<br>Pharmacy<br>Blood Bank RX7743 Grace Eze Metformin, Glimepiride Passed Dispensed<br>CSSD Sterile Services) RX7744 Musa Garba Amoxicillin Penicillin allergy Blocked<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Prescription verification queue with allergy, interaction, dose and duplicate checks 

- ✓ Dispensing with barcode pick-and-check and label printing 

- ✓ Outpatient, inpatient (unit-dose) and theatre dispensing 

- ✓ Stock by store with batch, expiry and reorder level 

- ✓ Controlled-drug register with double sign-off 

###### Advanced features to add 

   - + Antimicrobial stewardship: restricted antibiotics need approval 

   - + E-prescriptions to external pharmacies and home delivery 

   - + Medication adherence reminders in the patient app 

- ✓ Formulary management and substitution rules 

- ✓ Returns, wastage and expiry write-off 

- ✓ Patient counselling notes 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 63 of 108 

###### Workflow 

1 2 3 4 5 Prescription arrives Pharmacist verifies Picked and barcodeDispensed and Reorder triggered at (checks run) checked counselled; stock minimum level reduced 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Verification queue|`/pharmacy/verification-queue`|Form / wizard|Steps, autosave, inline validation, sign button|
|Dispensing|`/pharmacy/dispensing`|Form / wizard|Steps, autosave, inline validation, sign button|
|Inpatient orders|`/pharmacy/inpatient-orders`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Stock|`/pharmacy/stock`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Controlled drugs|`/pharmacy/controlled-drugs`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Formulary|`/pharmacy/formulary`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Drug|`id, generic, brand, form, strength,`<br>`atc_code, formulary_status, controlled`|
|StockBatch|`drug_id, store_id, batch_no, expiry, qty,`<br>`cost`|
|Dispense|`id, prescription_id, items_json,`<br>`pharmacist_id, dispensed_at`|
|CDRegister|`drug_id, txn_type, qty, balance, witness_id,`<br>`at`|



###### API endpoints 



<!-- Start of picture text -->
GET /api/v1/pharmacy/queue<br>POST /api/v1/pharmacy/verify/{rx}<br>POST /api/v1/pharmacy/dispense<br>GET /api/v1/stock?store=pharmacy<br>POST /api/v1/pharmacy/cd-register<br><!-- End of picture text -->

###### KPIs to track 



<!-- Start of picture text -->
Prescription turnaround Interventions per 100 Rx<br>Stock-outs Expiry wastage value<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 64 of 108 



<!-- Start of picture text -->
26<br><!-- End of picture text -->

D I AG N O S T I C S & S U P P O R T NEW MODULE 

##### Blood Bank 

Safe blood: donors, screening, storage, cross-match and transfusion tracking. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Blood bank scientist Donor officer Doctors Donors Inventory Requests & cross-match Issue<br>Nurses Transfusion record Reactions<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/bloodbank<br>Cambridge Medical Diagnostics & Support / Blood Bank 3 KA<br>Center<br>M H MS<br>Blood Bank Issue unit<br>Search Ctrl K Safe blood: donors, screening, storage, cross-match and transfusion tracking.<br>Command & Insight 2 Units in stock O negative Requests Expiring 3 d<br>Patient Access 6 214 6 7 9<br>Emergency & Critical Care 3<br>Inventory Requests Donors<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br> 1 above GROUP WHOLE BLOOD PACKED CELLS PLASMA STATUS<br>Laboratory O 22 31 18 OK<br>Radiology<br>O 2 4 3 Critical<br>Pharmacy<br>Blood Bank A 14 19 11 OK<br>CSSD Sterile Services) B 9 12 8 Low<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Donor registration, eligibility screening and donation record 

- ✓ TTI screening HIV, HBV, HCV, syphilis) results 

- ✓ Component inventory by group and expiry with fridge temperature 

- ✓ Request, group-and-save, cross-match and issue 

- ✓ Bedside transfusion record with two-person check 

- ✓ Transfusion reaction reporting (haemovigilance) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 65 of 108 

###### Workflow 

1 2 3 4 5 Donation Screening Storage Cross-match and Transfusion and issue monitoring 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Donors|`/bloodbank/donors`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Inventory|`/bloodbank/inventory`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Requests & cross-<br>match|`/bloodbank/requests-cross-`<br>`match`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Issue|`/bloodbank/issue`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Transfusion record|`/bloodbank/transfusion-`<br>`record`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Reactions|`/bloodbank/reactions`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|



###### Data model 

Entity Key fields BloodUnit `id, donation_id, component, group, rh, expiry, status` Transfusion `unit_id, patient_id, start_at, end_at, checked_by[], reaction` 

###### API endpoints 

GET `/api/v1/bloodbank/inventory` POST `/api/v1/bloodbank/requests` 

POST `/api/v1/bloodbank/issue` 

###### KPIs to track 

Units expired Request-to-issue time Reactions per 1,000 units 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 66 of 108 

###### 27 

D I AG N O S T I C S & S U P P O R T 

NEW MODULE 

##### CSSD (Sterile Services) 

Track every surgical tray through cleaning, sterilisation and use. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>CSSD technician Theatre nurse Infection control Tray tracking Sterilisation cycles Instrument sets Recalls<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/cssd<br>Cambridge Medical Diagnostics & Support / CSSD Sterile Services) 3 KA<br>Center<br>M H MS<br>CSSD Sterile Services) Scan tray<br>Search Ctrl K Track every surgical tray through cleaning, sterilisation and use.<br>Command & Insight 2 Trays In process Ready Failed cycle<br>Patient Access 6 180 24 131 0<br>Emergency & Critical Care 3<br>Trays Cycles Sets<br>Clinical Care 10<br>DIAG NOST IC S & Search... Date: Today Status: All Department<br>SUPPORT<br> 1 above TRAY SET STAGE CYCLE STATUS<br>Laboratory TR021 Major laparotomy Sterile C552 Ready<br>Radiology TR044 Caesarean set Washing - In process<br>Pharmacy<br>TR010 Ortho basic In use C549 OT3<br>Blood Bank<br>CSSD Sterile Services) TR031 Minor set Packing - In process<br>Operations & Facilities 4<br>Showing 4 of 4 · sample data<br>Finance & Revenue 3<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Barcode for each tray and instrument set 

- ✓ Wash, pack and sterilise cycle logs with indicators 

- ✓ Tray linked to the surgery case and patient 

- ✓ Expiry of sterile packs 

- ✓ Recall by cycle if a test fails 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 67 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Used tray returned Washed and Packed and sterilised Released Used in case<br>inspected<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Tray tracking|`/cssd/tray-tracking`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Sterilisation cycles|`/cssd/sterilisation-cycles`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Instrument sets|`/cssd/instrument-sets`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Recalls|`/cssd/recalls`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields|POST|`/api/v1/cssd/scan`||
|---|---|---|---|---|
|Tray|`id, set_id, barcode, status,`|POST|`/api/v1/cssd/cycles`||
||`last_cycle_id`|GET|`/api/v1/cssd/trays?statu`|`s=`|
|SterilisationCycle|`id, machine, type, start, end,`<br>`bi_result`|KPIs|to track||
|||Tray tu|rnaround<br>Failed cycles|Recalls|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 68 of 108 

P A R T 6 

## Operations & Facilities 

Stock, assets, facility services and mortuary. 

Supply Chain & Facilities 

Buy, store and issue everything the hospital uses, with forecasts and approvals. 

Assets & Biomedical Engineering NEW 

Register, maintain and track every piece of equipment. 

###### Facility Services NEW 

Housekeeping, laundry, porters, security and utilities as trackable service requests. 

Mortuary NEW 

Dignified, accurate management of deceased persons from death to release. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 69 of 108 

##### O P E R AT I O N S & FAC I L I T I E S IN CURRENT BUILD 28 Supply Chain & Facilities 

Buy, store and issue everything the hospital uses, with forecasts and approvals. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Store keeper Procurement officer Stock overview Stores Requisitions Purchase orders<br>Department head (requester) Finance approver Goods received Suppliers<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/supply<br>Cambridge Medical Operations & Facilities / Supply Chain & Facilities 3 KA<br>Center<br>M H MS<br>Supply Chain & Facilities New requisition<br>Search Ctrl K Buy, store and issue everything the hospital uses, with forecasts and approvals.<br>Command & Insight 2 Items Low stock Expiring Open POs<br>Patient Access 6 3,812 41 23 12<br>Emergency & Critical Care 3<br>Overview Stores Requisitions POs GRN Suppliers<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>OP E R AT I ONS &<br>FACI L I T IE S ITEM STORE QTY REORDER AT STATUS<br>Supply Chain & Facilities Surgical gloves M Theatre 120 500 Reorder<br>Assets & Biomedical<br>Normal saline 1 L Main 2,400 800 OK<br>Engineering<br>Facility Services Oxytocin 10 IU Pharmacy 60 100 Low<br>Mortuary<br>Blood bags Blood bank 300 150 OK<br>Finance & Revenue 3<br>People 3 Showing 4 of 4 · sample data<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Multi-store inventory (main store, pharmacy, theatre, wards, lab) 

- ✓ Batch, expiry and serial tracking; FEFO issue 

- ✓ Department requisitions with approval chain 

- ✓ Purchase requests, quotations, purchase orders and goods received notes 

###### Advanced features to add 

   - + Usage-based forecasting and automatic reorder suggestions 

   - + Supplier portal for quotes and delivery updates 

   - + Barcode / RFID scanning in stores 

- ✓ Supplier register with ratings and contract prices 

- ✓ Stock counts and adjustments with audit 

- ✓ Consumption auto-deducted from clinical use 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 70 of 108 

###### Workflow 

1 2 3 4 5 Department requests Store issues or raises Approval and PO Goods received and Stock updated; items purchase request inspected invoice matched 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Stock overview|`/supply/stock-overview`|Dashboard|KPI tiles, charts, drill-down links|
|Stores|`/supply/stores`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Requisitions|`/supply/requisitions`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Purchase orders|`/supply/purchase-orders`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Goods received|`/supply/goods-received`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Suppliers|`/supply/suppliers`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Item|`id, code, name, category, uom,`<br>`reorder_level, is_asset`|
|StockLevel|`item_id, store_id, batch_no, expiry, qty`|
|Requisition|`id, dept_id, items_json, status,`<br>`approved_by`|
|PurchaseOrder|`id, supplier_id, items_json, total,`<br>`status`|
|GRN|`id, po_id, received_items_json,`<br>`received_by, at`|



###### API endpoints 

|GET<br>|`/api/v1/inventory/items`|
|---|---|
|POST<br>|`/api/v1/requisitions`|
|POST<br>|`/api/v1/purchase-orders`|
|POST<br>|`/api/v1/grn`|
|GET<br>|`/api/v1/inventory/forecast`|
|KPIs <br>Stock-o|to track<br>ut days<br>Inventory turnover|
|Expired|stock value<br>PO cycle time|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 71 of 108 

##### O P E R AT I O N S & FAC I L I T I E S NEW MODULE 29 Assets & Biomedical Engineering 

Register, maintain and track every piece of equipment. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Biomedical engineer Facility manager Asset register Work orders Preventive maintenance Calibration<br>Department heads Locations<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/assets<br>Cambridge Medical Operations & Facilities / Assets & Biomedical Engineering 3 KA<br>Center<br>M H MS<br>Assets & Biomedical Engineering Report fault<br>Search Ctrl K Register, maintain and track every piece of equipment.<br>Command & Insight 2 Assets Down PM due Uptime<br>Patient Access 6 2,140 7 19 98.2%<br>Emergency & Critical Care 3<br>Register Work orders PM Calibration<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>OP E R AT I ONS &<br>FACI L I T IE S ASSET LOCATION ISSUE PRIORITY STATUS<br>Supply Chain & Facilities Ventilator V04 ICU Pressure alarm High In repair<br>Assets & Biomedical<br>CT scanner Radiology PM due Medium Scheduled<br>Engineering<br>Facility Services Infusion pump P31 Ward 3 Battery Low Fixed<br>Mortuary<br>Oxygen plant Utilities Calibration Medium Scheduled<br>Finance & Revenue 3<br>People 3 Showing 4 of 4 · sample data<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Asset register with QR tags, warranty and vendor 

- ✓ Fault reporting from any department 

- ✓ Work orders with parts and time 

- ✓ Preventive maintenance and calibration schedules 

- ✓ Downtime tracking 

- ✓ Equipment location via RTLS tags 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 72 of 108 

###### Workflow 

1 2 3 4 5 Fault reported Work order Repair Test Returned to service 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Asset register|`/assets/asset-register`|Form /<br>wizard|Steps, autosave, inline validation, sign button|
|Work orders|`/assets/work-orders`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Preventive<br>maintenance|`/assets/preventive-`<br>`maintenance`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Calibration|`/assets/calibration`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Locations|`/assets/locations`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|



###### Data model 

###### API endpoints 

Entity Key fields GET `/api/v1/assets` Asset `id, tag, name, model, serial, location_id,` POST `/api/v1/assets/{id}/work-orders status, warranty_end` KPIs to track WorkOrder `id, asset_id, type, priority, status, opened_at, closed_at` Equipment uptime % PM completed on time % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 73 of 108 



<!-- Start of picture text -->
O P E R AT I O N S & FAC I L I T I E S NEW MODULE<br>30<br>Facility Services<br><!-- End of picture text -->

Housekeeping, laundry, porters, security and utilities as trackable service requests. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Facility manager Housekeeping Porters Service requests Housekeeping Laundry Porters Utilities<br>Security<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/facility<br>Cambridge Medical Operations & Facilities / Facility Services 3 KA<br>Center<br>M H MS<br>Facility Services New request<br>Search Ctrl K Housekeeping, laundry, porters, security and utilities as trackable service requests.<br>Command & Insight 2 Open tickets Beds to clean Porter jobs SLA met<br>Patient Access 6 26 6 11 93%<br>Emergency & Critical Care 3<br>Tickets Housekeeping Laundry Utilities<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>OP E R AT I ONS &<br>FACI L I T IE S TICKET TYPE LOCATION ASSIGNED STATUS<br>Supply Chain & Facilities FS901 Bed clean Ward 3, bed 306 Mary In progress<br>Assets & Biomedical<br>FS902 Porter ED to Radiology John Assigned<br>Engineering<br>Facility Services FS903 Plumbing Maternity toilet Works Overdue<br>Mortuary<br>FS904 Linen ICU Laundry Done<br>Finance & Revenue 3<br>People 3 Showing 4 of 4 · sample data<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Request tickets with live status (like a delivery app) 

- ✓ Bed cleaning tasks triggered by discharge 

- ✓ Laundry collection and linen stock 

- ✓ Porter jobs with pickup and drop-off 

- ✓ Generator, water, oxygen and power monitoring 

- ✓ Waste management log (clinical, sharps, general) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 74 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Request Assigned In progress Done Rated<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Service requests|`/facility/service-requests`|Form / wizard|Steps, autosave, inline validation, sign button|
|Housekeeping|`/facility/housekeeping`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Laundry|`/facility/laundry`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Porters|`/facility/porters`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Utilities|`/facility/utilities`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields||
|---|---|---|
|ServiceTicket|`id, type,`|`location, requested_by,`|
||`assigned_`|`to, status, sla_due`|



###### API endpoints 

POST `/api/v1/facility/tickets` PATCH `/api/v1/facility/tickets/{id}` 

###### KPIs to track 

Bed cleaning time Tickets within SLA % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 75 of 108 

O P E R AT I O N S & FAC I L I T I E S NEW MODULE 

###### 31 

##### Mortuary 

Dignified, accurate management of deceased persons from death to release. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Mortuary attendant Doctors Records officer Register Cabinets Death certification Release<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/mortuary<br>Cambridge Medical Operations & Facilities / Mortuary 3 KA<br>Center<br>M H MS<br>Mortuary Admit<br>Search Ctrl K Dignified, accurate management of deceased persons from death to release.<br>Command & Insight 2 Occupied Awaiting release Certificates due Released (week)<br>Patient Access 6 9 / 24 3 1 6<br>Emergency & Critical Care 3<br>Register Cabinets Release<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>OP E R AT I ONS &<br>FACI L I T IE S REF DATE CABINET CERTIFICATE STATUS<br>Supply Chain & Facilities MT101 1 Dec C03 Issued Awaiting family<br>Assets & Biomedical<br>MT102 2 Dec C07 Pending Held<br>Engineering<br>Facility Services MT103 3 Dec C11 Issued Released<br>Mortuary<br>MT104 4 Dec C12 Autopsy Held<br>Finance & Revenue 3<br>Showing 4 of 4 · sample data<br>People 3<br>Quality & Governance 4<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Death record linked to the patient and cause of death ICD11 

- ✓ Cabinet allocation and occupancy 

- ✓ Death certificate and notification to the registry 

- ✓ Release to family with ID checks and bill clearance 

- ✓ Autopsy and police case flags 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 76 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Death recorded Admitted to mortuary Certification Clearance Release<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Register|`/mortuary/register`|Form / wizard|Steps, autosave, inline validation, sign button|
|Cabinets|`/mortuary/cabinets`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Death certification|`/mortuary/death-certification`|Form / wizard|Steps, autosave, inline validation, sign button|
|Release|`/mortuary/release`|Form / wizard|Steps, autosave, inline validation, sign button|



###### Data model 

Entity Key fields Decedent `id, patient_id, death_at, cause_codes[], cabinet, status, released_to` 

###### API endpoints 

POST `/api/v1/mortuary/admissions` POST `/api/v1/mortuary/{id}/release` 

KPIs to track 

Days to release Certificates within 24 h % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 77 of 108 

P A R T 7 Finance & Revenue 

Billing, insurance claims and accounting. 

Billing & Invoices Insurance & HMO Claims NEW Capture every charge automatically and Eligibility, pre-authorisation and claims for collect payment from patients, HMOs and NHIA, HMOs and corporate payers. companies. Finance & Accounting NEW Ledger, expenses, budgets and profitability linked to clinical activity. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 78 of 108 

F I N A N C E & R E V E N U E IN CURRENT BUILD 32 

##### Billing & Invoices 

Capture every charge automatically and collect payment from patients, HMOs and companies. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Cashier Billing officer Finance manager Patient bill Cashier Deposits Invoices Price list<br>Patient (via app) Discounts & waivers Refunds<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/billing<br>Cambridge Medical Finance & Revenue / Billing & Invoices 3 KA<br>Center<br>M H MS<br>Billing & Invoices Receive payment<br>Search Ctrl K Capture every charge automatically and collect payment from patients, HMOs and companies.<br>Command & Insight 2 Collected today Outstanding Deposits low Refunds pending<br>Patient Access 6 ₦4.82m ₦12.6m 7 2<br>Emergency & Critical Care 3<br>Bills Cashier Deposits Invoices Price list<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>INVOICE PATIENT PAYER BALANCE STATUS<br>FI N A N CE & R E V E NU E<br>INV30211 Adaeze Okafor HMO A ₦0 Paid<br>Billing & Invoices<br>Insurance & HMO Claims INV30212 Tunde Bello Self ₦45,000 Part paid<br>Finance & Accounting<br>INV30213 Yusuf Danjuma Company ₦1.2m Invoiced<br>People 3<br>Quality & Governance 4 INV30214 Ngozi Uba Self ₦180,000 Deposit exhausted<br>System 3 Showing 4 of 4 · sample data<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Charge capture from orders, bed days, procedures, medicines and consumables 

- ✓ Live running bill on every patient visible to authorised staff 

- ✓ Deposits and wallet balance with low-balance alerts 



<!-- Start of picture text -->
Advanced features to add<br><!-- End of picture text -->

   - + Payment links and instalment plans 

   - + Automated reconciliation with bank and payment gateway 

   - + Bill estimates before admission or surgery 

- ✓ Split billing between patient, HMO, NHIA and company 

- ✓ Price lists per payer and service packages (e.g. normal delivery, CS 

- ✓ Payments: cash, POS card, transfer, USSD, Paystack, Flutterwave 

- ✓ Receipts and invoices by email, SMS or print; multi-currency 

- ✓ Discounts and waivers with approval; refunds with audit 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 79 of 108 

###### Workflow 

1 2 3 4 5 Service ordered: Charges accumulate Payer split applied Patient pays or HMO Receipt issued; charge created on visit claimed ledger posted 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Patient bill|`/billing/patient-bill`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Cashier|`/billing/cashier`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Deposits|`/billing/deposits`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Invoices|`/billing/invoices`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Price list|`/billing/price-list`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Discounts & waivers|`/billing/discounts-waivers`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Refunds|`/billing/refunds`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

- Entity Key fields Charge `id, patient_id, visit_id, service_code, qty, unit_price, payer_id, status` 

- Invoice `id, patient_id, payer_id, items[], total, paid, balance, status` 

- Payment `id, invoice_id, method, amount, ref, received_by, at` 

- PriceList `id, payer_id, service_code, price, valid_from` 

###### API endpoints 

GET `/api/v1/billing/patients/{id}/bill` POST `/api/v1/billing/payments` POST `/api/v1/billing/deposits` POST `/api/v1/billing/invoices/{id}/send` POST `/api/v1/payments/webhooks/paystack` 

###### KPIs to track 

Revenue per day Charge capture rate 

Outstanding receivables Days to collect 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 80 of 108 



<!-- Start of picture text -->
33<br><!-- End of picture text -->

F I N A N C E & R E V E N U E 

NEW MODULE 

##### Insurance & HMO Claims 

Eligibility, pre-authorisation and claims for NHIA, HMOs and corporate payers. 

U S E R S 

Claims officer HMO desk Finance manager 

S C R E E N S Eligibility Pre-authorisation Claims pipeline Denials Payer contracts Remittance 

###### UI design: main screen 

|https://mhms.ap|p/insurance||||||
|---|---|---|---|---|---|---|
|Cambridge Medical<br>Center|Finance & Rev|enue / Insurance & HMO Claims||||3<br>KA|
|MHMS|Insurance|& HMO Claims||||Build claims|
|Search<br>`Ctrl K`|Eligibility, pre-|authorisation and claims for NHIA, HMOs and corpora|te payers.||||
|Command & Insight<br>2|Draft|Submitted|Queried||Paid (month)||
|Patient Access<br>6|₦2.4m|₦5.1m|₦0.6m||₦8.9m||
|Emergency & Critical Care 3<br>Clinical Care<br>10|Pipeline|Pre-auth<br>Denials<br>Contracts|||||
|Diagnostics & Support<br>6|Search...|||Date: Today|Status: All|Department|
|Operations & Facilities<br>4<br>FINANCE & REVENUE|CLAIM|PAYER<br>PATIENTS|AMOUNT||STATUS||
|Billing & Invoices|CL1201|HMO A<br>14|₦2.4m||Draft||
|Insurance & HMO Claims|CL1202|NHIA<br>31|₦5.1m||Submitted||
|Finance & Accounting<br>People<br>3|CL1203|HMO B<br>3|₦0.6m||Queried||
|Quality & Governance<br>4|CL1199|Company X<br>9|₦1.3m||Paid||
|System<br>3|||||Showing 4 o|f 4 · sample data|
|KA<br>Dr. Kemi Ade<br>Consultant|||||||



Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Real-time eligibility and benefit check at registration 

- ✓ Pre-authorisation requests with documents and status 

- ✓ Claims built automatically from the bill with ICD11 and tariff codes 

- ✓ Claims pipeline: draft, submitted, queried, paid 

- ✓ Denial management with reason codes and resubmission 

- ✓ Payer contracts, tariffs and capitation reconciliation 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 81 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Eligibility Pre-auth Service Claim Payment and<br>reconciliation<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Eligibility|`/insurance/eligibility`|Form / wizard|Steps, autosave, inline validation, sign button|
|Pre-authorisation|`/insurance/pre-authorisation`|Form / wizard|Steps, autosave, inline validation, sign button|
|Claims pipeline|`/insurance/claims-pipeline`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|Denials|`/insurance/denials`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Payer contracts|`/insurance/payer-contracts`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Remittance|`/insurance/remittance`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

Entity Key fields 

Claim `id, payer_id, patient_id, encounter_ids[], amount, codes[], status, submitted_at, paid_amount` 

PreAuth `id, payer_id, patient_id, service, status, code` 

###### API endpoints 

POST `/api/v1/claims/eligibility` 

POST `/api/v1/claims/preauth` POST `/api/v1/claims/{id}/submit` 

###### KPIs to track 

Claim denial rate Days to payment 

Pre-auth approval time 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 82 of 108 

F I N A N C E & R E V E N U E NEW MODULE 

###### 34 

##### Finance & Accounting 

Ledger, expenses, budgets and profitability linked to clinical activity. 

U S E R S S C R E E N S Accountant Finance manager CEO General ledger Accounts payable Accounts receivable Budgets Auditor (read-only) Cost per case Financial statements 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/finance<br>Cambridge Medical Finance & Revenue / Finance & Accounting 3 KA<br>Center<br>M H MS<br>Finance & Accounting Close month<br>Search Ctrl K Ledger, expenses, budgets and profitability linked to clinical activity.<br>Command & Insight 2 Revenue MTD Expenses MTD Receivables Margin<br>Patient Access 6 ₦142m ₦118m ₦38m 17%<br>Emergency & Critical Care 3<br>Ledger AP AR Budgets Statements<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>DEPARTMENT REVENUE COST MARGIN VS BUDGET<br>FI N A N CE & R E V E NU E<br>Billing & Invoices Surgery ₦38m ₦27m 29% 6%<br>Insurance & HMO Claims Maternity ₦24m ₦21m 13% 2%<br>Finance & Accounting<br>Laboratory ₦19m ₦11m 42% 9%<br>People 3<br>Quality & Governance 4 ICU ₦22m ₦24m 9% 14%<br>System 3 Showing 4 of 4 · sample data<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Chart of accounts; automatic journal postings from billing and stores 

- ✓ Supplier invoices and payments 

- ✓ Receivables ageing by payer 

- ✓ Budgets vs actual by department 

- ✓ Cost per case and department profitability 

- ✓ Export to external accounting (e.g. QuickBooks, Sage) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 83 of 108 

###### Workflow 

1 2 3 4 5 Transactions posted Reconciled Month closed Reports Audit 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|General ledger|`/finance/general-ledger`|List +|Table with search, filters, export; row opens 480 px|
|||drawer|drawer|
|Accounts payable|`/finance/accounts-payable`|List +|Table with search, filters, export; row opens 480 px|
|||drawer|drawer|
|Accounts receivable|`/finance/accounts-receivable`|List +<br>drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Budgets|`/finance/budgets`|List +<br>drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Cost per case|`/finance/cost-per-case`|List +|Table with search, filters, export; row opens 480 px|
|||drawer|drawer|
|Financial|`/finance/financial-`|List +|Table with search, filters, export; row opens 480 px|
|statements|`statements`|drawer|drawer|



###### Data model 

###### API endpoints 

|Entity|Key fields||GET|`/api/v1/f`|`inance/ledger`||
|---|---|---|---|---|---|---|
|JournalEntry|`id, date,`|`lines_json, source, posted_by`|GET|`/api/v1/f`|`inance/statements?p`|`eriod=`|
|Budget|`dept_id,`|`year, month, amount`|KPIs|to track|||
||||Operat|ing margin|Receivable days|Budget variance|



MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 84 of 108 



<!-- Start of picture text -->
P A R T 8<br>People<br><!-- End of picture text -->

Workforce records, management and rostering. 

Human Resources Staff Management Every staff record, licence, contract, leave and Day-to-day management of who is working appraisal in one place. where, their access and performance. 

Staff Rostering Build fair, safe rosters quickly, with shift swaps and fatigue rules. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 85 of 108 

P E O P L E IN CURRENT BUILD 35 

##### Human Resources 

Every staff record, licence, contract, leave and appraisal in one place. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>HR officer HR manager Department head Staff directory Staff profile Recruitment Leave Appraisals<br>Staff (self-service) Training & CPD Payroll export<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/hr<br>Cambridge Medical People / Human Resources 3 KA<br>Center<br>M H MS<br>Human Resources Add staff<br>Search Ctrl K Every staff record, licence, contract, leave and appraisal in one place.<br>Command & Insight 2 Staff Licences expiring On leave Open vacancies<br>Patient Access 6 612 9 24 11<br>Emergency & Critical Care 3<br>Directory Recruitment Leave Appraisals Training<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>STAFF CADRE DEPARTMENT LICENCE STATUS<br>Finance & Revenue 3<br>P E OPL E Dr. Kemi Ade Consultant Cardiology Valid to 2027 Active<br>Human Resources Nurse Bola Isa Nursing officer Ward 3 Expires in 21 days Active<br>Staff Management<br>Pharm. Joy Uche Pharmacist Pharmacy Valid On leave<br>Staff Rostering<br>Quality & Governance 4 Sam Okon Lab scientist Laboratory Expired Blocked from roster<br>System 3 Showing 4 of 4 · sample data<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Staff records: personal, job, grade, department, contract, bank (masked) 

- ✓ Professional licences MDCN, NMCN, PCN, MLSCN, RRBN with expiry alerts at 90, 30, 7 days 

- ✓ Recruitment: vacancies, applicants, interviews, offers, onboarding checklist 



<!-- Start of picture text -->
Advanced features to add<br><!-- End of picture text -->

   - + Staff self-service mobile app 

   - + Credential badges on profiles; blocked rostering if licence expired 

   - + Workforce analytics: turnover, vacancy, overtime cost 

- ✓ Leave requests and approvals with balances 

- ✓ Appraisals with goals and 360 feedback 

- ✓ Training and CPD records; mandatory training tracker 

- ✓ Disciplinary and exit management 

- ✓ Payroll export and payslips in self-service 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 86 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Vacancy to hire Onboarding and Licences and training Leave and appraisals Exit and access<br>system access tracked removed<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Staff directory|`/hr/staff-directory`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Staff profile|`/hr/staff-profile`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Recruitment|`/hr/recruitment`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Leave|`/hr/leave`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Appraisals|`/hr/appraisals`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Training & CPD|`/hr/training-cpd`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Payroll export|`/hr/payroll-export`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Staff|`id, staff_no, name, cadre, grade, dept_id,`<br>`hire_date, status, user_id`|
|License|`staff_id, body, number, issued, expires,`<br>`file_url`|
|LeaveRequest|`id, staff_id, type, from, to, status,`<br>`approver_id`|
|Appraisal|`id, staff_id, period, goals_json, score,`<br>`reviewer_id`|



###### API endpoints 



<!-- Start of picture text -->
GET /api/v1/hr/staff<br>POST /api/v1/hr/staff<br>GET /api/v1/hr/licenses?expiring=90<br>POST /api/v1/hr/leave<br>GET /api/v1/hr/payroll/export?month=<br>KPIs to track<br>Staff turnover Vacancy rate Licences valid %<br>Mandatory training compliance %<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 87 of 108 

P E O P L E IN CURRENT BUILD 

###### 36 

##### Staff Management 

Day-to-day management of who is working where, their access and performance. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Department head Nurse in charge HR Team view Assignments Attendance User access<br>System admin Performance<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/staffmgmt<br>Cambridge Medical People / Staff Management 3 KA<br>Center<br>M H MS<br>Staff Management Assign<br>Search Ctrl K Day-to-day management of who is working where, their access and performance.<br>Command & Insight 2 On duty now Absent Late Locums<br>Patient Access 6 184 6 11 4<br>Emergency & Critical Care 3<br>Team Assignments Attendance Access<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>STAFF UNIT SHIFT CLOCK-IN STATUS<br>Finance & Revenue 3<br>P E OPL E Nurse Bola Isa Ward 3 Day 0752 On duty<br>Human Resources Dr. Femi Ojo Emergency Day 0821 Late<br>Staff Management Nurse Ada Obi ICU Day - Absent<br>Staff Rostering<br>Quality & Governance 4 Dr. Ali Musa (locum) Theatre Day 0745 On duty<br>System 3 Showing 4 of 4 · sample data<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Team lists by department and unit with skills and grades 

- ✓ Patient and ward assignments per shift 

- ✓ Attendance from biometric or app clock-in 



<!-- Start of picture text -->
Advanced features to add<br><!-- End of picture text -->

   - + Geo-fenced mobile clock-in 

   - + Skill-mix warnings when a unit lacks a required competence 

- ✓ Link staff to system users, roles and permissions 

- ✓ Locum and visiting consultant management 

- ✓ Productivity metrics (patients seen, procedures, tasks done) 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 88 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Roster published Staff clock in Assignments made Work tracked Attendance feeds<br>payroll<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Team view|`/staffmgmt/team-view`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Assignments|`/staffmgmt/assignments`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Attendance|`/staffmgmt/attendance`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|User access|`/staffmgmt/user-access`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Performance|`/staffmgmt/performance`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

###### API endpoints 



<!-- Start of picture text -->
Entity Key fields GET /api/v1/staff/teams/{dept}<br>Assignment staff_id, unit_id, shift_id, patients[] POST /api/v1/staff/assignments<br>Attendance staff_id, date, clock_in, clock_out, source POST /api/v1/attendance/clock<br>UserRole user_id, role_id, scope_dept_ids[] PATCH /api/v1/users/{id}/roles<br><!-- End of picture text -->



<!-- Start of picture text -->
KPIs to track<br><!-- End of picture text -->



<!-- Start of picture text -->
Attendance rate Late clock-ins Patients per nurse<br>Overtime hours<br><!-- End of picture text -->

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 89 of 108 

P E O P L E IN CURRENT BUILD 37 

##### Staff Rostering 

Build fair, safe rosters quickly, with shift swaps and fatigue rules. 

U S E R S E R S R S 

U S E R S E R S R S S C R E E N S Roster manager Nurse in charge Roster calendar Shift templates Swap requests Open shifts Staff (self-service) Rules Hours report 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/roster<br>Cambridge Medical People / Staff Rostering 3 KA<br>Center<br>M H MS<br>Staff Rostering Auto-roster Publish<br>Search Ctrl K Build fair, safe rosters quickly, with shift swaps and fatigue rules.<br>Command & Insight 2 Shifts this week Unfilled Swaps pending Rule warnings<br>Patient Access 6 420 6 4 2<br>Emergency & Critical Care 3<br>Calendar Templates Swaps Open shifts Rules<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>UNIT MON TUE WED THU<br>Finance & Revenue 3<br>P E OPL E Ward 3 day 5 / 5 5 / 5 4 / 5 5 / 5<br>Human Resources Ward 3 night 3 / 3 2 / 3 3 / 3 3 / 3<br>Staff Management<br>ICU day 6 / 6 6 / 6 6 / 6 5 / 6<br>Staff Rostering<br>Quality & Governance 4 ED night 4 / 4 4 / 4 3 / 4 4 / 4<br>System 3 Showing 4 of 4 · sample data<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Drag-and-drop roster calendar by unit and week 

- ✓ Shift templates (day, night, call, theatre list) 

- ✓ Rules: minimum staffing, skill mix, rest hours, maximum 

###### Advanced features to add 

      - + AI auto-roster that balances fairness, preferences and rules 

      - + Gaps highlighted in red with suggested staff 

   - consecutive nights 

- ✓ Leave and licence status respected automatically 

- ✓ Shift swap and open-shift requests on the phone 

- ✓ On-call rota for consultants and published call lists 

- ✓ Hours and overtime report for payroll 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 90 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Requirements set per Auto-roster draft Manager adjusts and Staff notified; swaps Hours sent to payroll<br>unit publishes requested<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Roster calendar|`/roster/roster-calendar`|Calendar|Day/week views, drag-and-drop, conflict warnings|
|Shift templates|`/roster/shift-templates`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Swap requests|`/roster/swap-requests`|Form / wizard|Steps, autosave, inline validation, sign button|
|Open shifts|`/roster/open-shifts`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Rules|`/roster/rules`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Hours report|`/roster/hours-report`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Shift|`id, unit_id, template, start_at, end_at,`<br>`required_skills[]`|
|RosterEntry|`shift_id, staff_id, status, published_at`|
|SwapRequest|`id, from_staff_id, to_staff_id, shift_id,`<br>`status`|



###### API endpoints 

|GET|`/api/v1/roster?unit=&week=`|
|---|---|
|POST|`/api/v1/roster/auto`|
|POST|`/api/v1/roster/publish`|
|POST|`/api/v1/roster/swaps`|



###### KPIs to track 

Shifts filled % Rule violations Swap approval time Overtime cost 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 91 of 108 

P A R T 9 

## Quality & Governance 

Quality, infection control, records and audit. 

###### Quality & Compliance 

Patient safety, audits, accreditation and policies managed in one module. 

Infection Prevention & Control NEW 

Surveillance of hospital infections, isolation and hand hygiene. 

###### Medical Records HIM NEW 

Health information management: coding, record requests, retention and release of information. 

###### Audit & Security NEW 

Who did what, when, to which record: complete audit trail and privacy monitoring. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 92 of 108 



<!-- Start of picture text -->
Q U A L I T Y & G OV E R N A N C E IN CURRENT BUILD<br>38<br>Quality & Compliance<br><!-- End of picture text -->

Patient safety, audits, accreditation and policies managed in one module. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Quality officer Risk manager Department heads Quality dashboard Incident reporting Investigations RCA<br>All staff (reporting) Audits Accreditation Policies & SOPs Patient feedback<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/quality<br>Cambridge Medical Quality & Governance / Quality & Compliance 3 KA<br>Center<br>M H MS<br>Quality & Compliance Report incident<br>Search Ctrl K Patient safety, audits, accreditation and policies managed in one module.<br>Command & Insight 2 Open incidents Serious Audits due Satisfaction<br>Patient Access 6 14 1 5 4.4 / 5<br>Emergency & Critical Care 3<br>Dashboard Incidents Audits Accreditation Policies Feedback<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>ID TYPE DEPARTMENT SEVERITY STATUS<br>Finance & Revenue 3<br>People 3 INC118 Medication error Ward 3 Moderate Investigating<br>QUA L I TY & G OV E RN A N CE INC119 Patient fall Ward 5 Severe RCA due<br>Quality & Compliance<br>INC120 Near miss: wrong label Laboratory No harm Closed<br>Infection Prevention &<br>Control INC121 Complaint: waiting time OPD Low Response due<br>Medical Records HIM<br>Showing 4 of 4 · sample data<br>Audit & Security<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Incident and near-miss reporting from any screen (anonymous option) 

- ✓ Severity grading, investigation and root-cause analysis workflow 

- ✓ Clinical audits with tools and scheduled cycles 

###### Advanced features to add 

      - + Department compliance scorecards (red, amber, green) 

      - + Action plans with owners and due dates 

      - + Trend detection across incidents 

- ✓ Mortality and morbidity review 

- ✓ Accreditation standards library with evidence and gap scoring 

- ✓ Policy and SOP library with version control and read- 

   - acknowledge 

- ✓ Patient feedback, complaints and satisfaction surveys 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 93 of 108 

###### Workflow 

1 2 3 4 5 Incident reported Triage by quality Investigation and Action plan tracked Learning shared; officer RCA closed 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Quality dashboard|`/quality/quality-dashboard`|Dashboard|KPI tiles, charts, drill-down links|
|Incident reporting|`/quality/incident-reporting`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Investigations RCA|`/quality/investigations-rca`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Audits|`/quality/audits`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Accreditation|`/quality/accreditation`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Policies & SOPs|`/quality/policies-sops`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Patient feedback|`/quality/patient-feedback`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Incident|`id, type, severity, location, description,`<br>`reporter_id(nullable), status, rca_id`|
|Audit|`id, tool, dept_id, period, score,`<br>`findings_json`|
|Standard|`id, framework, code, text, evidence_refs[],`<br>`status`|
|Policy|`id, title, version, owner_id, effective,`<br>`acks[]`|



###### API endpoints 



<!-- Start of picture text -->
POST /api/v1/quality/incidents<br>GET /api/v1/quality/incidents?status=<br>POST /api/v1/quality/audits<br>GET /api/v1/quality/scorecards<br>POST /api/v1/policies/{id}/ack<br><!-- End of picture text -->

###### KPIs to track 

Incidents reported per 1,000 bed days 

Actions closed on time % Audit scores 

Patient satisfaction 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 94 of 108 

##### Q U A L I T Y & G OV E R N A N C E NEW MODULE 39 Infection Prevention & Control 

Surveillance of hospital infections, isolation and hand hygiene. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>IPC nurse Microbiologist Department heads Surveillance Isolation list Hand hygiene Outbreaks<br>Antibiogram<br><!-- End of picture text -->

U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/ipc<br>Cambridge Medical Quality & Governance / Infection Prevention & Control 3 KA<br>Center<br>M H MS<br>Infection Prevention & Control New case<br>Search Ctrl K Surveillance of hospital infections, isolation and hand hygiene.<br>Command & Insight 2 Isolated MDRO flags Hand hygiene Outbreaks<br>Patient Access 6 6 2 88% 0<br>Emergency & Critical Care 3<br>Surveillance Isolation Hand hygiene<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>PATIENT ORGANISM LOCATION PRECAUTION STATUS<br>Finance & Revenue 3<br>People 3 Yusuf Danjuma MRSA ICU01 Contact Active<br>QUA L I TY & G OV E RN A N CE Sola Adeyemi TB suspect Ward 5 side room Airborne Pending tests<br>Quality & Compliance<br>Ebuka Okeke - - - Cleared<br>Infection Prevention &<br>Control Kemi Ojo C. difficile Ward 3 Contact Active<br>Medical Records HIM<br>Showing 4 of 4 · sample data<br>Audit & Security<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Automatic flags from lab MDROs, positive cultures) 

- ✓ HAI surveillance: CLABSI, CAUTI, VAP, SSI 

- ✓ Isolation precautions list shown on bed boards 

- ✓ Hand-hygiene audits and sensor data 

- ✓ Outbreak detection and contact tracing 

- ✓ Notifiable disease reporting 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 95 of 108 

###### Workflow 

1 2 3 4 5 Flag Review Isolate Report Close 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Surveillance|`/ipc/surveillance`|Dashboard|KPI tiles, charts, drill-down links|
|Isolation list|`/ipc/isolation-list`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Hand hygiene|`/ipc/hand-hygiene`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Outbreaks|`/ipc/outbreaks`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Antibiogram|`/ipc/antibiogram`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity<br>Key|fields||
|---|---|---|
|InfectionCase<br>`id,`|`patient_id,`|`organism, type, onset,`|
|`hai`|`, isolation`||



###### API endpoints 

GET `/api/v1/ipc/flags` POST `/api/v1/ipc/cases` 

###### KPIs to track 

HAI rates Hand-hygiene compliance % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 96 of 108 



<!-- Start of picture text -->
Q U A L I T Y & G OV E R N A N C E NEWEWW MODDULE<br>40<br>Medical Records (HIM)<br><!-- End of picture text -->

NEWEWW MODDULE 

Health information management: coding, record requests, retention and release of information. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Records officer Clinical coder Coding queue Record requests Scanning Retention<br>Legal / medico-legal Death & birth registers<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/him<br>Cambridge Medical Quality & Governance / Medical Records HIM 3 KA<br>Center<br>M H MS Medical Records HIM Start coding<br>Search Ctrl K Health information management: coding, record requests, retention and release of information.<br>Command & Insight 2 To code Coded today ROI requests Accuracy<br>Patient Access 6 148 212 5 96%<br>Emergency & Critical Care 3<br>Coding Requests Scanning<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>ENCOUNTER DEPARTMENT AI CODES CODER STATUS<br>Finance & Revenue 3<br>People 3 EN9912 Medicine I10, E11.9 Ada Accepted<br>QUA L I TY & G OV E RN A N CE EN9913 Surgery K80.2 - To code<br>Quality & Compliance<br>EN9914 Maternity O14.1 Ada Edited<br>Infection Prevention &<br>Control EN9915 ED S06.0 - To code<br>Medical Records HIM<br>Showing 4 of 4 · sample data<br>Audit & Security<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Clinical coding queue with AI-suggested ICD11 codes 

- ✓ Release-of-information requests with consent checks 

- ✓ Scanning and indexing of paper records 

- ✓ Retention and archiving rules 

- ✓ Birth and death registers 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 97 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Encounter closed Coded Validated Reported Archived<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Coding queue|`/him/coding-queue`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Record requests|`/him/record-requests`|Form / wizard|Steps, autosave, inline validation, sign button|
|Scanning|`/him/scanning`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Retention|`/him/retention`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Death & birth registers|`/him/death-birth-registers`|Form / wizard|Steps, autosave, inline validation, sign button|



###### API endpoints 

###### Data model 

GETT `/api/v1/him/coding-queue` 

Entity Key fields GETT `/api/v1/him/coding-queue` CodingTask `encounter_id, suggested_codes[],` POST `/api/v1/him/roi final_codes[], coder_id, status` KPIs to track ROIRequest `id, patient_id, requester, purpose, status` Coding backlog Coding accuracy % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 98 of 108 



<!-- Start of picture text -->
Q U A L I T Y & G OV E R N A N C E<br>41<br>Audituditditt & Securityecurityurityityty<br><!-- End of picture text -->

##### Audituditditt & Securityecurityurityityty 

NEW MODULE 

Who did what, when, to which record: complete audit trail and privacy monitoring. 



<!-- Start of picture text -->
U S E R S E R S R S S C R E E N S<br>Data protection officer System admin Auditors Access log Privacy alerts Break-the-glass review Consents<br>Data requests<br><!-- End of picture text -->

###### U S E R S E R S R S 

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/audit<br>Cambridge Medical Quality & Governance / Audit & Security 3 KA<br>Center<br>M H MS<br>Audit & Security Export log<br>Search Ctrl K Who did what, when, to which record: complete audit trail and privacy monitoring.<br>Command & Insight 2 Events today Privacy alerts Break-glass Data requests<br>Patient Access 6 184k 3 1 2<br>Emergency & Critical Care 3<br>Log Alerts Break-glass Consents<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>TIME USER ACTION RECORD FLAG<br>Finance & Revenue 3<br>People 3 0912 nurse.bola Viewed MRN100212 -<br>QUA L I TY & G OV E RN A N CE 0915 dr.femi Break-glass MRN100877 Review<br>Quality & Compliance<br>0920 clerk.ada Exported 400 rows Report Mass export<br>Infection Prevention &<br>Control 0931 dr.kemi Signed note MRN100212 -<br>Medical Records HIM<br>Showing 4 of 4 · sample data<br>Audit & Security<br>System 3<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Immutable audit log of every view, change and export 

- ✓ Privacy alerts VIP or staff record viewed, mass export) 

- ✓ Review of break-the-glass access 

- ✓ Consent register 

- ✓ Data-subject requests under the NDPA 2023 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 99 of 108 

###### Workflow 

1 2 3 4 5 Event logged Rules check Alert Review Close 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Access log|`/audit/access-log`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Privacy alerts|`/audit/privacy-alerts`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Break-the-glass<br>review|`/audit/break-the-glass-`<br>`review`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Consents|`/audit/consents`|List + drawer|Table with search, filters, export; row opens 480 px<br>drawer|
|Data requests|`/audit/data-requests`|Form /<br>wizard|Steps, autosave, inline validation, sign button|



###### Data model 

Entity Key fields 

AuditEvent `id, user_id, action, resource, resource_id, ip, at, reason` 

###### API endpoints 

GET `/api/v1/audit/events?resource=` GET `/api/v1/audit/alerts` 

###### KPIs to track 

Privacy alerts reviewed in 48 h % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 100 of 108 



<!-- Start of picture text -->
P A R T 1 0<br>System<br><!-- End of picture text -->

Settings, integrations and communications. 

Settings Integration Hub NEW Configure the hospital, users, roles, Connect MHMS to devices, labs, payers, catalogues, templates and system behaviour. government systems and partner apps. 

###### Notifications & Communication 

Hub NEW 

All messages to patients and staff from one place: SMS, WhatsApp, email, push and inapp. 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 101 of 108 

##### S Y S T E M IN CURRENT BUILD 42 Settings 

Configure the hospital, users, roles, catalogues, templates and system behaviour. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>System administrator IT support Organisation Users & roles Departments & wards Catalogues<br>Department super-users Templates & forms Notifications Security Branding<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/settings<br>Cambridge Medical System / Settings 3 KA<br>Center<br>M H MS<br>Settings Add user<br>Search Ctrl K Configure the hospital, users, roles, catalogues, templates and system behaviour.<br>Command & Insight 2 Users Roles MFA enabled Changes this week<br>Patient Access 6 648 32 96% 11<br>Emergency & Critical Care 3<br>Organisation Users Roles Catalogues Templates Security<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>SETTING AREA VALUE CHANGED BY WHEN<br>Finance & Revenue 3<br>People 3 Session timeout Security 15 min Admin 2 Dec<br>Quality & Governance 4 MRN format Numbering CMC###### Admin 1 Dec<br>SYST E M AI scribe Feature flags On OPD, O&G Med. Director 28 Nov<br>Settings<br>Default language Localisation English Admin 20 Nov<br>Integration Hub<br>Showing 4 of 4 · sample data<br>Notifications &<br>Communication Hub<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Core features 

- ✓ Organisation profile, facilities, departments, wards, beds, rooms 

- ✓ Users, roles and permission sets; department scoping 

- ✓ Catalogues: services, tests, drugs, procedures, price lists 

###### Advanced features to add 

   - + Configuration change log with rollback 

      - Sandbox / training environment toggle 

   - + 

   - + Feature flags per department (e.g. AI features) 

- ✓ Form and template builder (no code) with versioning 

- ✓ Numbering formats MRN, invoice, lab barcode) 

- ✓ Notification rules and message templates 

- ✓ Security: password policy, MFA, session timeout, IP rules 

- ✓ Branding, language, currency, time zone 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 102 of 108 

###### Workflow 

1 2 3 4 5 Admin changes a Validated and Published; change Users see change Rollback if needed setting previewed logged 

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Organisation|`/settings/organisation`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Users & roles|`/settings/users-roles`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Departments & wards|`/settings/departments-wards`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Catalogues|`/settings/catalogues`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Templates & forms|`/settings/templates-forms`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Notifications|`/settings/notifications`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Security|`/settings/security`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Branding|`/settings/branding`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Facility|`id, name, address, type, license_no`|
|Role|`id, name, permissions[]`|
|Setting|`key, value_json, scope, updated_by,`<br>`updated_at`|
|FormTemplate|`id, name, module, version, schema_json,`<br>`status`|



###### API endpoints 

GET `/api/v1/settings` 

PATCH `/api/v1/settings/{key}` POST `/api/v1/roles` POST `/api/v1/form-templates` GET `/api/v1/settings/changelog` KPIs to track Config changes per month Failed logins MFA adoption % 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 103 of 108 



<!-- Start of picture text -->
S Y S T E M NEW MODULE<br>43<br>Integrationntegrationegrationrationationtionionon Huub<br><!-- End of picture text -->

##### Integrationntegrationegrationrationationtionionon Huub 

Connect MHMS to devices, labs, payers, government systems and partner apps. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Integration engineer System admin Connections Message monitor Mappings API keys<br>Webhooks<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/integration<br>Cambridge Medical System / Integration Hub 3 KA<br>Center<br>M H MS<br>Integration Hub Add connection<br>Search Ctrl K Connect MHMS to devices, labs, payers, government systems and partner apps.<br>Command & Insight 2 Connections Messages today Errors Down<br>Patient Access 6 23 92k 14 0<br>Emergency & Critical Care 3<br>Connections Monitor Keys<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>CONNECTION TYPE MESSAGES ERRORS STATUS<br>Finance & Revenue 3<br>People 3 Sysmex analyser ASTM 3,210 0 Up<br>Quality & Governance 4 NIN service REST 412 2 Up<br>SYST E M<br>DHIS2 REST 1 0 Monthly<br>Settings<br>Integration Hub Paystack Webhook 880 12 Retrying<br>Notifications & Showing 4 of 4 · sample data<br>Communication Hub<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ FHIR R4 server and REST API gateway 

- ✓ HL7 v2 and ASTM interfaces for analysers and devices 

- ✓ DICOM / DICOMweb for imaging 

- ✓ Connectors: NIN, NHIA, HMOs, DHIS2, payment gateways, SMS, WhatsApp 

- ✓ Message monitor with retry and error queue 

- ✓ API keys, OAuth clients and rate limits 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 104 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Configure Map Test Go live Monitor<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Connections|`/integration/connections`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Message monitor|`/integration/message-monitor`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Mappings|`/integration/mappings`|Board / map|Live cards or map, WebSocket updates, filters, wall mode|
|API keys|`/integration/api-keys`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Webhooks|`/integration/webhooks`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

|Entity|Key fields|
|---|---|
|Connection|`id, type, endpoint, auth, status`|
|Message|`id, connection_id, direction, payload_ref,`|
||`status, retries`|



###### API endpoints 

GET `/api/v1/integrations` POST `/api/v1/integrations/{id}/test` 

###### KPIs to track 

Message success % Interface uptime 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 105 of 108 



<!-- Start of picture text -->
S Y S T E M NEW MODULE<br>44<br>Notificationsotificationsificationsationstionsionsons &<br><!-- End of picture text -->

##### Notificationsotificationsificationsationstionsionsons & Communication Hub 

All messages to patients and staff from one place: SMS, WhatsApp, email, push and in-app. 



<!-- Start of picture text -->
U S E R S S C R E E N S<br>Admin Patient relations System Templates Campaigns Delivery log Staff messaging Paging<br><!-- End of picture text -->

###### UI design: main screen 



<!-- Start of picture text -->
https://mhms.app/comms<br>Cambridge Medical System / Notifications & Communication Hub 3 KA<br>Center<br>M H MS Notifications & Communication Hub New template<br>Search Ctrl K All messages to patients and staff from one place: SMS, WhatsApp, email, push and in-app.<br>Command & Insight 2 Sent today Delivered Failed Pages<br>Patient Access 6 6,420 98.6% 88 41<br>Emergency & Critical Care 3<br>Templates Log Staff chat<br>Clinical Care 10<br>Diagnostics & Support 6 Search... Date: Today Status: All Department<br>Operations & Facilities 4<br>TEMPLATE CHANNEL SENT DELIVERED STATUS<br>Finance & Revenue 3<br>People 3 Appointment reminder SMS, WhatsApp 2,140 99% Active<br>Quality & Governance 4 Result ready Push 1,310 100% Active<br>SYST E M<br>Deposit low SMS 72 97% Active<br>Settings<br>Integration Hub Vaccine due SMS 380 94% Active<br>Notifications & Showing 4 of 4 · sample data<br>Communication Hub<br>Dr. Kemi Ade<br>KA<br>Consultant<br><!-- End of picture text -->

Layout: app shell (sidebar 248 px, top bar 56 px) → page header with primary action  4 KPI tiles → screen tabs → filterable data table; selecting a row opens a right-side detail drawer 480 px). The data shown is sample data. 

###### Features 

###### Features 

- ✓ Message templates per event (appointment, result, payment, discharge) 

- ✓ Channels: SMS, WhatsApp, email, push, in-app 

- ✓ Patient preferences and opt-outs 

- ✓ Secure staff chat and clinical paging 

- ✓ Delivery log with retries 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 106 of 108 

###### Workflow 



<!-- Start of picture text -->
1 2 3 4 5<br>Event Template Send Deliver Log<br><!-- End of picture text -->

###### Screens & routes to build 

|Screen|Route|Pattern|Main UI elements|
|---|---|---|---|
|Templates|`/comms/templates`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Campaigns|`/comms/campaigns`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Delivery log|`/comms/delivery-log`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Staff messaging|`/comms/staff-messaging`|List + drawer|Table with search, filters, export; row opens 480 px drawer|
|Paging|`/comms/paging`|List + drawer|Table with search, filters, export; row opens 480 px drawer|



###### Data model 

Entity Key fields Notification `id, recipient, channel, template_id, payload, status, sent_at` 

###### API endpoints 

POST `/api/v1/notifications` GET `/api/v1/notifications/log` 

###### KPIs to track 

Delivery rate % Cost per message 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 107 of 108 

#### 9 Cross-cutting requirements 

Built once, used by every module 

###### Notifications & alerts 

- Three levels only: critical, warning, information 

- Every alert has an owner, a timer and an escalation path 

- In-app bell, push, SMS, WhatsApp, email; user quiet hours (not for critical) 

###### Audit trail 

   - Every view, create, change, sign, print and export logged Clinical amendments keep the original version visible Audit log is append-only and tamper-evident 

- Deep link to the exact record 

###### Offline-first 

- Ward, ED and clinic screens cache today's patients 

- Writes queue in IndexedDB and sync with conflict rules On-site edge server keeps the hospital running during internet loss 

###### Printing & documents 

- Templates: wristbands, labels, prescriptions, receipts, discharge summary, certificates 

- QR code on every printed document for verification 

- PDF generation server-side 

###### AI safeguards 

- AI drafts; a clinician reviews and signs 

- Sources and confidence shown with every suggestion 

- Per-department on/off switch and accuracy monitoring 

###### Search 

- Global search across patients, staff, orders, drugs and 

- pages 

- Fuzzy and phonetic matching for name spellings 

- Results filtered by user permissions 

#### 10 Build plan & definition of done 

Suggested sequence; adjust to team size and budget 

- P HA S E 1 · MONT H S 0-6 

###### Foundation 

- App shell, design system, 

- auth, roles 

- Front Desk, 

- Appointments, EMR OPD, Bed & Ward, Nursing 

- Lab, Pharmacy, Billing Settings, Audit, Notifications 

- P HA S E 2 · MONT H S 6- 

12 

###### Acute care 

- ED, ICU, MedXRescue 

- Nexus 

- O&G, MCH, Surgery & OT Radiology, Blood Bank, CSSD 

- Insurance & HMO Claims Supply Chain 

- P HA S E 3 · MONT H S 12- 

18 

###### Intelligence 

- AI scribe, copilot, early 

warning 

- Hospital Overview 

- command centre 

- Patient app, Telemedicine HR, Staff Mgmt, Rostering Quality, IPC, HIM 

- P HA S E 4 · MONT H S 18- 

- 24 

###### Scale 

- Specialties, Dialysis, 

- Physio, Diet 

- Assets, Facility, Mortuary Finance & Accounting Integration Hub marketplace Multi-facility, multicountry 

###### Definition of done (every module) 

All listed screens built with design-system components Loading, empty, error and offline states designed and built Permissions enforced in the API, not only the UI 

- Every action audited; clinical data mapped to FHIR 

###### Open decisions for the product owner 

Launch facility and bed count for the first go-live 

   - Back-end framework choice NestJS or Django) Cloud provider and data-residency location 

   - Which HMOs and payment gateways to integrate first 

- Workflow passes end-to-end tests with sample data 

- Responsive on phone, tablet and desktop; WCAG 2.2 AA checked 

- API documented in OpenAPI; p95 under 300 ms 

###### Sign-off 

Approved for development by: 

- KPIs available in Reports & System 

- User guide and training video ready 

Dr Timilehin Seyi Ogunsakin, CEO · Date: __________ 

MHMS Hospital Management System · Developer Specification v1.0 · Confidential 

Page 108 of 108 

