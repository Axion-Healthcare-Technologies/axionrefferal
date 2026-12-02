export type Role = 'admin' | 'referrer' | 'receiver';
export interface User { id: number; email: string; name: string; role: Role; facility_id: number | null }
export interface Facility { id: number; name: string; type: string; city: string; phone: string | null; lat: number | null; lng: number | null; beds_total: number; beds_free: number; emergency: number; services: string; updated_at: string }
export interface Referral { id: number; patient_ref: string; patient_name: string; age: number; from_facility: number; to_facility: number; service: string; priority: string; status: string; summary: string; reason: string; reject_reason: string | null; score: number | null; created_at: string; updated_at: string; from_name?: string; to_name?: string }

export const SERVICES = ['Cardiology', 'Neurosurgery', 'Trauma Care', 'Obstetrics', 'Orthopedics', 'MRI/CT Imaging', 'Dialysis', 'Oncology', 'Pathology', 'Primary Care'];
export const FACILITY_TYPES = ['Tertiary Hospital', 'Regional Hospital', 'District Hospital', 'Upazila Health Complex', 'Community Clinic', 'Diagnostic Center'];
export const PRIORITIES = ['Routine', 'Urgent', 'Emergency'];
export const ROLE_LABEL: Record<Role, string> = { admin: 'Administrator', referrer: 'Referring Provider', receiver: 'Receiving Facility' };

export const TRANSITIONS: Record<string, Record<string, string[]>> = {
  referrer: { Draft: ['Submitted', 'Cancelled'], Submitted: ['Cancelled'], 'Under Review': ['Cancelled'], Accepted: ['Cancelled'] },
  receiver: { Submitted: ['Under Review', 'Accepted', 'Rejected'], 'Under Review': ['Accepted', 'Rejected'], Accepted: ['Completed'] },
};

const T: Record<string, string> = {
  Draft: 'bg-slate-100 text-slate-700', Submitted: 'bg-blue-50 text-blue-700', 'Under Review': 'bg-amber-50 text-amber-800',
  Accepted: 'bg-emerald-50 text-emerald-700', Completed: 'bg-emerald-50 text-emerald-700', Rejected: 'bg-red-50 text-red-700',
  Cancelled: 'bg-slate-100 text-slate-600', Emergency: 'bg-red-50 text-red-700', Urgent: 'bg-amber-50 text-amber-800', Routine: 'bg-slate-100 text-slate-700',
};
export const badge = (s: string) => 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ' + (T[s] ?? T.Draft);
export const when = (s: string) => s.slice(0, 16);
