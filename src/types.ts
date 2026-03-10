export enum CaseStatus {
  DRAFT = 'draft',
  REVIEW = 'review',
  READY = 'ready'
}

export enum PartyRole {
  SELLER = 'seller',
  BUYER = 'buyer'
}

export enum PropertyType {
  UNIT = 'unit',
  HOUSE = 'house',
  LAND = 'land'
}

export enum AcquisitionType {
  PURCHASE = 'purchase',
  DONATION = 'donation',
  INHERITANCE = 'inheritance',
  EXCHANGE = 'exchange'
}

export enum CertificateType {
  DOMAIN = 'domain',
  PERSONAL_INHIBITION = 'personal_inhibition',
  ADMINISTRATIVE = 'administrative'
}

export enum CertificateStatus {
  CLEAN = 'clean',
  ANNOTATIONS = 'annotations',
  EXPIRED = 'expired'
}

export interface Party {
  id: string;
  role: PartyRole;
  full_name: string;
  id_type: string;
  id_number: string;
  cuit: string; // Added
  birth_date: string; // Added
  nationality: string; // Added
  parents_names: string; // Added (e.g., "hijo de... y de...")
  marital_status: string;
  spouse_name?: string;
  union_status: 'none' | 'exists'; // Added (no encontrarse en unión convivencial)
  representation_type: 'self' | 'power_of_attorney' | 'corporate';
  identity_justification: 'knowledge' | 'id_exhibition'; // Added
  pep_status: boolean;
  address: string;
}

export interface Property {
  property_type: PropertyType;
  address: string;
  street_number: string; // Added
  between_streets: string; // Added
  cadastral_reference: {
    circ: string;
    secc: string;
    manz: string;
    parc: string;
    partida: string;
    dv: string;
  }; // Expanded
  functional_unit?: string;
  surface_area: {
    covered: string;
    semi_covered: string;
    balcony: string;
    total: string;
  }; // Expanded
  percentual?: string; // Added
  fiscal_valuation: number; // Added
  vir: number; // Added
  reglamento_info: {
    date: string;
    notary: string;
    folio: string;
    registry_number: string;
    registration_data: string;
  }; // Added
  transcription_clauses?: string; // Added
}

export interface OwnershipRecord {
  acquisition_type: AcquisitionType;
  previous_owner: string;
  deed_number: string;
  deed_date: string;
  notary_name: string;
  registry_data: string;
}

export interface Certificate {
  id: string;
  type: CertificateType;
  issue_date: string;
  status: CertificateStatus;
  notes?: string;
}

export interface Payment {
  currency: string;
  amount: number;
  payment_method: 'cash' | 'transfer';
  bank_details?: string;
}

export interface Tax {
  id: string;
  tax_type: string;
  applies: boolean;
  amount: number;
  calculation_base: string;
}

export interface CaseFile {
  id: string;
  title: string;
  jurisdiction: string;
  status: CaseStatus;
  created_at: string;
  updated_at: string;
  
  // Sections
  parties: Party[];
  property: Property;
  ownership_history: OwnershipRecord[];
  certificates: Certificate[];
  payment: Payment;
  taxes: Tax[];
  closing_clauses: string;
  is_generated?: boolean;
}

export type SectionId = 'parties' | 'property' | 'ownership' | 'certificates' | 'payment' | 'taxes' | 'closing';
