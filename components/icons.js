import {
  Banknote, BriefcaseBusiness, Building2, Car, Gavel, HandHelping, HeartPulse, IdCard, Info,
  KeyRound, ReceiptText, ShieldCheck, Stethoscope, Tv,
} from 'lucide-react';

export const TYPE_ICONS = {
  migration: IdCard, tax: ReceiptText, unemployment: BriefcaseBusiness, social_insurance: ShieldCheck,
  premium_reduction: HeartPulse, social_assistance: HandHelping, debt_enforcement: Banknote,
  rent_conciliation: KeyRound, road_traffic: Car, radio_tv_fee: Tv, health_insurer: Stethoscope,
  municipality: Building2, court: Gavel, other: Info,
};
