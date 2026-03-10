import { CaseFile, CertificateStatus } from '../types';

export interface ValidationIssue {
  type: 'error' | 'warning';
  message: string;
  section: string;
}

export function validateCase(caseFile: CaseFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Parties
  const sellers = caseFile.parties.filter(p => p.role === 'seller');
  const buyers = caseFile.parties.filter(p => p.role === 'buyer');

  if (sellers.length === 0) {
    issues.push({ type: 'error', message: 'Falta identificación de la parte vendedora', section: 'parties' });
  }
  if (buyers.length === 0) {
    issues.push({ type: 'error', message: 'Falta identificación de la parte compradora', section: 'parties' });
  }

  caseFile.parties.forEach(p => {
    if (!p.full_name) issues.push({ type: 'error', message: `Falta nombre completo de ${p.role === 'seller' ? 'vendedor' : 'comprador'}`, section: 'parties' });
    if (!p.cuit) issues.push({ type: 'error', message: `Falta CUIT/CUIL de ${p.full_name || 'parte'}`, section: 'parties' });
    if (!p.parents_names) issues.push({ type: 'warning', message: `Falta filiación (padres) de ${p.full_name || 'parte'}`, section: 'parties' });
  });

  // Property
  if (!caseFile.property.address) {
    issues.push({ type: 'error', message: 'Falta calle del inmueble', section: 'property' });
  }
  if (!caseFile.property.street_number) {
    issues.push({ type: 'error', message: 'Falta número de calle', section: 'property' });
  }
  if (!caseFile.property.cadastral_reference.circ || !caseFile.property.cadastral_reference.secc) {
    issues.push({ type: 'error', message: 'Falta nomenclatura catastral completa', section: 'property' });
  }
  if (!caseFile.property.surface_area.total) {
    issues.push({ type: 'error', message: 'Falta superficie total', section: 'property' });
  }
  if (caseFile.property.vir <= 0) {
    issues.push({ type: 'warning', message: 'Falta Valor Inmobiliario de Referencia (VIR)', section: 'property' });
  }

  // Certificates
  caseFile.certificates.forEach(c => {
    if (c.status === CertificateStatus.ANNOTATIONS) {
      issues.push({ type: 'warning', message: `Certificado de ${c.type} con anotaciones`, section: 'certificates' });
    }
    if (c.status === CertificateStatus.EXPIRED) {
      issues.push({ type: 'warning', message: `Certificado de ${c.type} vencido`, section: 'certificates' });
    }
  });

  // Payment
  if (!caseFile.payment.amount || caseFile.payment.amount <= 0) {
    issues.push({ type: 'error', message: 'El precio debe ser mayor a cero', section: 'payment' });
  }

  return issues;
}
