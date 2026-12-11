import {
  Activity,
  Ambulance,
  Baby,
  BadgeCheck,
  BadgeDollarSign,
  BarChart3,
  Bed,
  Boxes,
  BriefcaseMedical,
  Building2,
  Calendar,
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardList,
  Cpu,
  CreditCard,
  Dumbbell,
  FileCheck,
  FlaskConical,
  Flame,
  GraduationCap,
  HeartPulse,
  Microscope,
  Pill,
  Receipt,
  Scale,
  ScanLine,
  Settings,
  ShieldCheck,
  Siren,
  Stethoscope,
  Syringe,
  UserCheck,
  UserCog,
  UserRoundPlus,
  Users,
  Building,
  Heart,
  Landmark,
  ShieldAlert,
  FileText,
  Key,
} from 'lucide-react';

import { AccountType } from '@/types/auth.types';

export interface NavItem {
  label: string;
  href: string;
  icon?: any;
  isNew?: boolean;
  moduleKey?: string;
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export const HOSPITAL_NAV_GROUPS: NavGroup[] = [
  {
    id: 'command_insight',
    title: 'Command & Insight',
    items: [
      { label: 'Hospital Overview', href: '/hms', icon: Building2 },
      { label: 'Reports & System', href: '/hms/reports-system', icon: Cpu },
    ],
  },
  {
    id: 'patient_access',
    title: 'Patient Access',
    items: [
      { label: 'Front Desk & Access', href: '/hms/front-desk', icon: UserCheck },
      { label: 'Appointments', href: '/hms/appointments', icon: Calendar, moduleKey: 'appointments' },
      { label: 'Patients EMR', href: '/hms/patients', icon: Users, moduleKey: 'patients' },
      { label: 'Patient Portal & App', href: '/portal', icon: Building2, isNew: true },
      { label: 'Telemedicine & Virtual Care', href: '/telemedicine', icon: Stethoscope, isNew: true },
      { label: 'Referrals & Care Coordination', href: '/hms/referrals', icon: UserRoundPlus, isNew: true },
    ],
  },
  {
    id: 'emergency_critical',
    title: 'Emergency & Critical Care',
    items: [
      { label: 'Emergency Department', href: '/hms/emergency', icon: Siren, moduleKey: 'emergency' },
      { label: 'MedXRescue Nexus', href: '/hms/medxrescue', icon: Ambulance },
      { label: 'Intensive Care Unit', href: '/hms/icu', icon: HeartPulse, moduleKey: 'icu' },
    ],
  },
  {
    id: 'clinical_care',
    title: 'Clinical Care',
    items: [
      { label: 'Outpatient Clinic', href: '/hms/outpatients', icon: Stethoscope, moduleKey: 'outpatient' },
      { label: 'Clinical Specialties', href: '/hms/clinical-specialties', icon: BriefcaseMedical },
      { label: 'Obstetrics & Gynecology', href: '/hms/obgyn', icon: Baby },
      { label: 'Maternal & Child Health', href: '/hms/mch', icon: Baby },
      { label: 'Surgery & OT', href: '/hms/surgery', icon: Syringe, moduleKey: 'surgery' },
      { label: 'Nursing & Inpatient Care', href: '/hms/nursing', icon: HeartPulse },
      { label: 'Bed & Ward Management', href: '/hms/bed-ward', icon: Bed, moduleKey: 'bed_ward' },
      { label: 'Dialysis & Renal', href: '/hms/dialysis', icon: HeartPulse, isNew: true },
      { label: 'Physiotherapy & Rehabilitation', href: '/hms/physiotherapy', icon: Dumbbell, isNew: true },
      { label: 'Dietetics & Kitchen', href: '/hms/dietetics', icon: Activity, isNew: true },
    ],
  },
  {
    id: 'diagnostics_support',
    title: 'Diagnostics & Support',
    items: [
      { label: 'Diagnostics & Support', href: '/hms/diagnostics-support', icon: Microscope },
      { label: 'Laboratory', href: '/hms/lab', icon: FlaskConical, moduleKey: 'lab' },
      { label: 'Radiology', href: '/hms/radiology', icon: ScanLine, moduleKey: 'radiology' },
      { label: 'Pharmacy', href: '/hms/pharmacy', icon: Pill, moduleKey: 'pharmacy' },
      { label: 'Blood Bank', href: '/hms/blood-bank', icon: Heart, isNew: true },
      { label: 'CSSD (Sterile Services)', href: '/hms/cssd', icon: Flame, isNew: true },
    ],
  },
  {
    id: 'operations_facilities',
    title: 'Operations & Facilities',
    items: [
      { label: 'Supply Chain & Facilities', href: '/hms/supply-chain', icon: Boxes },
      { label: 'Assets & Biomedical Engineering', href: '/hms/assets-biomedical', icon: Cpu, isNew: true },
      { label: 'Facility Services', href: '/hms/facility-services', icon: Building, isNew: true },
      { label: 'Mortuary', href: '/hms/mortuary', icon: Activity, isNew: true },
    ],
  },
  {
    id: 'finance_revenue',
    title: 'Finance & Revenue',
    items: [
      { label: 'Billing & Invoices', href: '/hms/billing', icon: Receipt, moduleKey: 'billing' },
      { label: 'Insurance & HMO Claims', href: '/hms/hmo-claims', icon: FileCheck, isNew: true },
      { label: 'Finance & Accounting', href: '/hms/finance-accounting', icon: Landmark, isNew: true },
    ],
  },
  {
    id: 'people',
    title: 'People',
    items: [
      { label: 'Human Resources', href: '/hms/hr', icon: GraduationCap },
      { label: 'Staff Management', href: '/hms/staff', icon: UserCog, moduleKey: 'staff' },
      { label: 'Staff Rostering', href: '/hms/staff-roster', icon: CalendarClock, moduleKey: 'staff_roster' },
    ],
  },
  {
    id: 'quality_governance',
    title: 'Quality & Governance',
    items: [
      { label: 'Quality & Compliance', href: '/hms/quality-compliance', icon: Scale },
      { label: 'Infection Prevention & Control', href: '/hms/ipc', icon: ShieldAlert, isNew: true },
      { label: 'Medical Records (HIM)', href: '/hms/him', icon: FileText, isNew: true },
      { label: 'Audit & Security', href: '/hms/audit-security', icon: Key, isNew: true },
    ],
  },
  {
    id: 'system',
    title: 'System',
    items: [
      { label: 'Settings', href: '/hms/settings', icon: Settings },
      { label: 'Integration Hub', href: '/hms/integration-hub', icon: Cpu, isNew: true },
      { label: 'Notifications & Communication Hub', href: '/hms/communication-hub/campaigns', icon: Activity, isNew: true },
    ],
  },
];

export const NAV_CONFIG: Record<AccountType, NavItem[]> = {
  [AccountType.HOSPITAL]: HOSPITAL_NAV_GROUPS.flatMap((g) => g.items),

  [AccountType.HMO]: [
    { label: 'HMO Hub', href: '/hmo', icon: BarChart3 },
    { label: 'Health Plans', href: '/hmo/health-plans', icon: ClipboardList, moduleKey: 'health_plans' },
    { label: 'Benefits', href: '/hmo/benefits', icon: BadgeDollarSign, moduleKey: 'benefits' },
    { label: 'Enrollee Registry', href: '/hmo/enrollees', icon: Users, moduleKey: 'enrollees' },
    { label: 'Members', href: '/hmo/members', icon: UserRoundPlus, moduleKey: 'members' },
    { label: 'Healthcare Providers', href: '/hmo/providers', icon: Building2, moduleKey: 'providers' },
    { label: 'Eligibility & Verification', href: '/hmo/eligibility', icon: ShieldCheck, moduleKey: 'eligibility' },
    { label: 'Pre-Authorizations', href: '/hmo/pre-auth', icon: BadgeCheck, moduleKey: 'pre_auth' },
    { label: 'Claims Adjudication', href: '/hmo/claims', icon: FileCheck, moduleKey: 'claims' },
    { label: 'Billings & Payments', href: '/hmo/billings', icon: CreditCard, moduleKey: 'billings' },
    { label: 'Utilization & Fraud', href: '/hmo/utilization', icon: BarChart3, moduleKey: 'utilization' },
    { label: 'Analytics & Reports', href: '/hmo/analytics', icon: ChartNoAxesCombined, moduleKey: 'analytics' },
    { label: 'Settings', href: '/hmo/settings', icon: Settings },
  ],

  [AccountType.PATIENT_PORTAL]: [
    { label: 'Overview', href: '/portal', icon: Building2 },
    { label: 'Virtual Care', href: '/telemedicine', icon: Stethoscope },
  ],
};
