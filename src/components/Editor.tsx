import React, { useState } from 'react';
import { 
  SectionId, 
  CaseFile, 
  PartyRole, 
  PropertyType, 
  AcquisitionType, 
  CertificateType, 
  CertificateStatus 
} from '../types';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { extractOwnershipFromImage } from '../services/geminiService';

interface EditorProps {
  activeSection: SectionId;
  caseData: CaseFile;
  onUpdate: (data: Partial<CaseFile>) => void;
  hoveredSection: SectionId | null;
  onHoverSection: (section: SectionId | null) => void;
}

export const Editor: React.FC<EditorProps> = ({ 
  activeSection, 
  caseData, 
  onUpdate,
  hoveredSection,
  onHoverSection
}) => {
  const [isExtracting, setIsExtracting] = useState(false);
  
  const updateParties = (parties: any[]) => onUpdate({ parties });
  const updateProperty = (property: any) => onUpdate({ property: { ...caseData.property, ...property } });
  const updateOwnership = (ownership_history: any[]) => onUpdate({ ownership_history });
  const updateCertificates = (certificates: any[]) => onUpdate({ certificates });
  const updatePayment = (payment: any) => onUpdate({ payment: { ...caseData.payment, ...payment } });
  const updateTaxes = (taxes: any[]) => onUpdate({ taxes });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const extracted = await extractOwnershipFromImage(base64, file.type);
        
        if (extracted) {
          updateOwnership([
            ...caseData.ownership_history,
            {
              acquisition_type: (extracted.acquisition_type as AcquisitionType) || AcquisitionType.PURCHASE,
              previous_owner: extracted.previous_owner || '',
              deed_number: extracted.deed_number || '',
              deed_date: extracted.deed_date || '',
              notary_name: extracted.notary_name || '',
              registry_data: extracted.registry_data || ''
            }
          ]);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Extraction failed", error);
      alert("Error al extraer datos. Intente nuevamente.");
    } finally {
      setIsExtracting(false);
    }
  };

  const renderParties = () => (
    <div 
      className="space-y-8 transition-all"
      onMouseEnter={() => onHoverSection('parties')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <div className="flex justify-between items-center border-b border-line pb-4">
        <h2 className="font-serif italic text-2xl">Partes Comparecientes</h2>
        <button 
          type="button"
          onClick={() => updateParties([...caseData.parties, { id: Math.random().toString(36).substr(2, 9), role: PartyRole.SELLER, full_name: '', id_type: 'DNI', id_number: '', marital_status: 'Soltero', representation_type: 'self', pep_status: false, address: '' }])}
          className="btn-secondary flex items-center gap-2"
        >
          <Plus size={14} /> Agregar Parte
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        {caseData.parties.map((p, idx) => (
          <div key={p.id} className="p-6 border border-line bg-white/40 rounded-sm space-y-6 relative group hover:bg-white/60 transition-all shadow-sm">
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const newParties = caseData.parties.filter((_, i) => i !== idx);
                updateParties(newParties);
              }}
              className="absolute top-4 right-4 p-1.5 text-ink/20 hover:text-red-500 transition-all z-10 border border-transparent hover:border-red-100 rounded-sm"
              title="Eliminar parte"
            >
              <Trash2 size={14} />
            </button>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="flex flex-col gap-1">
                <label className="col-header">Rol</label>
                <select 
                  value={p.role} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].role = e.target.value as PartyRole;
                    updateParties(newParties);
                  }}
                  className="input-field"
                >
                  <option value={PartyRole.SELLER}>Vendedor</option>
                  <option value={PartyRole.BUYER}>Comprador</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Nombre Completo</label>
                <input 
                  type="text" 
                  value={p.full_name} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].full_name = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Nacionalidad</label>
                <input 
                  type="text" 
                  value={p.nationality || ''} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].nationality = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Fecha de Nacimiento</label>
                <input 
                  type="text" 
                  value={p.birth_date || ''} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].birth_date = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                  placeholder="ej: 31 de agosto de 1995"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Tipo ID</label>
                <input 
                  type="text" 
                  value={p.id_type} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].id_type = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Número ID</label>
                <input 
                  type="text" 
                  value={p.id_number} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].id_number = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">C.U.I.T. / C.U.I.L.</label>
                <input 
                  type="text" 
                  value={p.cuit || ''} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].cuit = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Filiación (Padres)</label>
                <input 
                  type="text" 
                  value={p.parents_names || ''} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].parents_names = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                  placeholder="ej: Juan Pérez y María García"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Estado Civil</label>
                <select 
                  value={p.marital_status} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].marital_status = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field"
                >
                  <option value="Soltero">Soltero/a</option>
                  <option value="Casado">Casado/a</option>
                  <option value="Divorciado">Divorciado/a</option>
                  <option value="Viudo">Viudo/a</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="col-header">Unión Convivencial</label>
                <select 
                  value={p.union_status || 'none'} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].union_status = e.target.value as 'none' | 'exists';
                    updateParties(newParties);
                  }}
                  className="input-field"
                >
                  <option value="none">No se encuentra en unión convivencial</option>
                  <option value="exists">Se encuentra en unión convivencial</option>
                </select>
              </div>
              
              {p.marital_status === 'Casado' && (
                <div className="flex flex-col gap-1">
                  <label className="col-header">Nombre del Cónyuge</label>
                  <input 
                    type="text" 
                    value={p.spouse_name || ''} 
                    onChange={e => {
                      const newParties = [...caseData.parties];
                      newParties[idx].spouse_name = e.target.value;
                      updateParties(newParties);
                    }}
                    className="input-field" 
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="col-header">Justificación Identidad</label>
                <select 
                  value={p.identity_justification || 'id_exhibition'} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].identity_justification = e.target.value as 'knowledge' | 'id_exhibition';
                    updateParties(newParties);
                  }}
                  className="input-field"
                >
                  <option value="knowledge">Persona de mi conocimiento</option>
                  <option value="id_exhibition">Exhibición de documento</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 col-span-2">
                <label className="col-header">Domicilio</label>
                <input 
                  type="text" 
                  value={p.address} 
                  onChange={e => {
                    const newParties = [...caseData.parties];
                    newParties[idx].address = e.target.value;
                    updateParties(newParties);
                  }}
                  className="input-field" 
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProperty = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('property')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <h2 className="font-serif italic text-xl">Identificación del Inmueble</h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="col-header">Tipo de Propiedad</label>
          <select 
            value={caseData.property.property_type} 
            onChange={e => updateProperty({ property_type: e.target.value as PropertyType })}
            className="input-field"
          >
            <option value={PropertyType.UNIT}>Unidad Funcional</option>
            <option value={PropertyType.HOUSE}>Casa / Edificado</option>
            <option value={PropertyType.LAND}>Terreno</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Calle</label>
          <input 
            type="text" 
            value={caseData.property.address} 
            onChange={e => updateProperty({ address: e.target.value })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Número</label>
          <input 
            type="text" 
            value={caseData.property.street_number || ''} 
            onChange={e => updateProperty({ street_number: e.target.value })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Entre Calles</label>
          <input 
            type="text" 
            value={caseData.property.between_streets || ''} 
            onChange={e => updateProperty({ between_streets: e.target.value })}
            className="input-field" 
          />
        </div>
        
        <div className="col-span-2 grid grid-cols-6 gap-2 border-y border-line py-4 my-2">
          <div className="flex flex-col gap-1">
            <label className="col-header">Circ.</label>
            <input type="text" value={caseData.property.cadastral_reference.circ} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, circ: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Secc.</label>
            <input type="text" value={caseData.property.cadastral_reference.secc} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, secc: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Manz.</label>
            <input type="text" value={caseData.property.cadastral_reference.manz} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, manz: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Parc.</label>
            <input type="text" value={caseData.property.cadastral_reference.parc} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, parc: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Partida</label>
            <input type="text" value={caseData.property.cadastral_reference.partida} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, partida: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">DV</label>
            <input type="text" value={caseData.property.cadastral_reference.dv} onChange={e => updateProperty({ cadastral_reference: { ...caseData.property.cadastral_reference, dv: e.target.value } })} className="input-field" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="col-header">Unidad Funcional</label>
          <input 
            type="text" 
            value={caseData.property.functional_unit || ''} 
            onChange={e => updateProperty({ functional_unit: e.target.value })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Porcentual (%)</label>
          <input 
            type="text" 
            value={caseData.property.percentual || ''} 
            onChange={e => updateProperty({ percentual: e.target.value })}
            className="input-field" 
          />
        </div>

        <div className="col-span-2 grid grid-cols-4 gap-2 border-b border-line pb-4 mb-2">
          <div className="flex flex-col gap-1">
            <label className="col-header">Cubierta (m2)</label>
            <input type="text" value={caseData.property.surface_area.covered} onChange={e => updateProperty({ surface_area: { ...caseData.property.surface_area, covered: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Semicub. (m2)</label>
            <input type="text" value={caseData.property.surface_area.semi_covered} onChange={e => updateProperty({ surface_area: { ...caseData.property.surface_area, semi_covered: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">Balcón (m2)</label>
            <input type="text" value={caseData.property.surface_area.balcony} onChange={e => updateProperty({ surface_area: { ...caseData.property.surface_area, balcony: e.target.value } })} className="input-field" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="col-header">TOTAL (m2)</label>
            <input type="text" value={caseData.property.surface_area.total} onChange={e => updateProperty({ surface_area: { ...caseData.property.surface_area, total: e.target.value } })} className="input-field font-bold" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="col-header">Valuación Fiscal ($)</label>
          <input 
            type="number" 
            value={caseData.property.fiscal_valuation} 
            onChange={e => updateProperty({ fiscal_valuation: Number(e.target.value) })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">VIR ($)</label>
          <input 
            type="number" 
            value={caseData.property.vir} 
            onChange={e => updateProperty({ vir: Number(e.target.value) })}
            className="input-field" 
          />
        </div>

        <div className="col-span-2 space-y-4 border-t border-line pt-4">
          <h3 className="col-header text-ink/50">Datos del Reglamento de Copropiedad</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="col-header">Fecha</label>
              <input type="text" value={caseData.property.reglamento_info.date} onChange={e => updateProperty({ reglamento_info: { ...caseData.property.reglamento_info, date: e.target.value } })} className="input-field" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Escribano</label>
              <input type="text" value={caseData.property.reglamento_info.notary} onChange={e => updateProperty({ reglamento_info: { ...caseData.property.reglamento_info, notary: e.target.value } })} className="input-field" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Folio</label>
              <input type="text" value={caseData.property.reglamento_info.folio} onChange={e => updateProperty({ reglamento_info: { ...caseData.property.reglamento_info, folio: e.target.value } })} className="input-field" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Reg. Notarial Nº</label>
              <input type="text" value={caseData.property.reglamento_info.registry_number} onChange={e => updateProperty({ reglamento_info: { ...caseData.property.reglamento_info, registry_number: e.target.value } })} className="input-field" />
            </div>
            <div className="flex flex-col gap-1 col-span-2">
              <label className="col-header">Datos de Inscripción</label>
              <input type="text" value={caseData.property.reglamento_info.registration_data} onChange={e => updateProperty({ reglamento_info: { ...caseData.property.reglamento_info, registration_data: e.target.value } })} className="input-field" placeholder="ej: Matrícula F.R.E. 16-7586/0" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 col-span-2">
          <label className="col-header">Cláusulas de Transcripción Obligatoria</label>
          <textarea 
            value={caseData.property.transcription_clauses || ''} 
            onChange={e => updateProperty({ transcription_clauses: e.target.value })}
            className="input-field h-24" 
            placeholder="Cláusulas del reglamento que deben constar en la escritura..."
          />
        </div>
      </div>
    </div>
  );

  const renderOwnership = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('ownership')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <div className="flex justify-between items-center">
        <h2 className="font-serif italic text-xl">Antecedentes (Corresponde)</h2>
        <div className="flex gap-2">
          <label className="btn-secondary flex items-center gap-2 cursor-pointer">
            {isExtracting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {isExtracting ? 'Extrayendo...' : 'Extraer con IA'}
            <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileUpload} disabled={isExtracting} />
          </label>
          <button 
            onClick={() => updateOwnership([...caseData.ownership_history, { acquisition_type: AcquisitionType.PURCHASE, previous_owner: '', deed_number: '', deed_date: '', notary_name: '', registry_data: '' }])}
            className="btn-secondary flex items-center gap-2"
          >
            <Plus size={14} /> Agregar Registro
          </button>
        </div>
      </div>
      {caseData.ownership_history.map((o, idx) => (
        <div key={idx} className="p-4 border border-line space-y-4 bg-white/30 relative group">
          <button 
            onClick={() => updateOwnership(caseData.ownership_history.filter((_, i) => i !== idx))}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
          >
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="col-header">Tipo de Adquisición</label>
              <select 
                value={o.acquisition_type} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].acquisition_type = e.target.value as AcquisitionType;
                  updateOwnership(newOwn);
                }}
                className="input-field"
              >
                <option value={AcquisitionType.PURCHASE}>Compraventa</option>
                <option value={AcquisitionType.DONATION}>Donación</option>
                <option value={AcquisitionType.INHERITANCE}>Sucesión</option>
                <option value={AcquisitionType.EXCHANGE}>Permuta</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Transmitente Anterior</label>
              <input 
                type="text" 
                value={o.previous_owner} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].previous_owner = e.target.value;
                  updateOwnership(newOwn);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Número Escritura</label>
              <input 
                type="text" 
                value={o.deed_number} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].deed_number = e.target.value;
                  updateOwnership(newOwn);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Fecha Escritura</label>
              <input 
                type="date" 
                value={o.deed_date} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].deed_date = e.target.value;
                  updateOwnership(newOwn);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Escribano</label>
              <input 
                type="text" 
                value={o.notary_name} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].notary_name = e.target.value;
                  updateOwnership(newOwn);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Datos Registrales</label>
              <input 
                type="text" 
                value={o.registry_data} 
                onChange={e => {
                  const newOwn = [...caseData.ownership_history];
                  newOwn[idx].registry_data = e.target.value;
                  updateOwnership(newOwn);
                }}
                className="input-field" 
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderCertificates = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('certificates')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <div className="flex justify-between items-center">
        <h2 className="font-serif italic text-xl">Certificados Registrales</h2>
        <button 
          onClick={() => updateCertificates([...caseData.certificates, { id: Math.random().toString(36).substr(2, 9), type: CertificateType.DOMAIN, issue_date: '', status: CertificateStatus.CLEAN, notes: '' }])}
          className="btn-secondary flex items-center gap-2"
        >
          <Plus size={14} /> Solicitar Certificado
        </button>
      </div>
      {caseData.certificates.map((c, idx) => (
        <div key={c.id} className="p-4 border border-line space-y-4 bg-white/30 relative group">
          <button 
            onClick={() => updateCertificates(caseData.certificates.filter((_, i) => i !== idx))}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
          >
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="col-header">Tipo</label>
              <select 
                value={c.type} 
                onChange={e => {
                  const newCerts = [...caseData.certificates];
                  newCerts[idx].type = e.target.value as CertificateType;
                  updateCertificates(newCerts);
                }}
                className="input-field"
              >
                <option value={CertificateType.DOMAIN}>Dominio</option>
                <option value={CertificateType.PERSONAL_INHIBITION}>Inhibición</option>
                <option value={CertificateType.ADMINISTRATIVE}>Administrativo / Deuda</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Fecha Expedición</label>
              <input 
                type="date" 
                value={c.issue_date} 
                onChange={e => {
                  const newCerts = [...caseData.certificates];
                  newCerts[idx].issue_date = e.target.value;
                  updateCertificates(newCerts);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Estado</label>
              <select 
                value={c.status} 
                onChange={e => {
                  const newCerts = [...caseData.certificates];
                  newCerts[idx].status = e.target.value as CertificateStatus;
                  updateCertificates(newCerts);
                }}
                className={`input-field ${c.status !== CertificateStatus.CLEAN ? 'text-red-600 font-bold' : ''}`}
              >
                <option value={CertificateStatus.CLEAN}>Limpio / Sin Anotaciones</option>
                <option value={CertificateStatus.ANNOTATIONS}>Con Anotaciones</option>
                <option value={CertificateStatus.EXPIRED}>Vencido</option>
              </select>
            </div>
            <div className="flex flex-col gap-1 col-span-2">
              <label className="col-header">Notas / Observaciones</label>
              <textarea 
                value={c.notes || ''} 
                onChange={e => {
                  const newCerts = [...caseData.certificates];
                  newCerts[idx].notes = e.target.value;
                  updateCertificates(newCerts);
                }}
                className="input-field h-20" 
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPayment = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('payment')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <h2 className="font-serif italic text-xl">Precio y Forma de Pago</h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="col-header">Moneda</label>
          <input 
            type="text" 
            value={caseData.payment.currency} 
            onChange={e => updatePayment({ currency: e.target.value })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Monto Total</label>
          <input 
            type="number" 
            value={caseData.payment.amount} 
            onChange={e => updatePayment({ amount: Number(e.target.value) })}
            className="input-field" 
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="col-header">Método de Pago</label>
          <select 
            value={caseData.payment.payment_method} 
            onChange={e => updatePayment({ payment_method: e.target.value as 'cash' | 'transfer' })}
            className="input-field"
          >
            <option value="cash">Efectivo</option>
            <option value="transfer">Transferencia Bancaria</option>
          </select>
        </div>
        <div className="flex flex-col gap-1 col-span-2">
          <label className="col-header">Detalles Bancarios / Referencias</label>
          <textarea 
            value={caseData.payment.bank_details || ''} 
            onChange={e => updatePayment({ bank_details: e.target.value })}
            className="input-field h-20" 
          />
        </div>
      </div>
    </div>
  );

  const renderTaxes = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('taxes')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <div className="flex justify-between items-center">
        <h2 className="font-serif italic text-xl">Impuestos y Tasas</h2>
        <button 
          onClick={() => updateTaxes([...caseData.taxes, { id: Math.random().toString(36).substr(2, 9), tax_type: '', applies: true, amount: 0, calculation_base: '' }])}
          className="btn-secondary flex items-center gap-2"
        >
          <Plus size={14} /> Agregar Impuesto
        </button>
      </div>
      {caseData.taxes.map((t, idx) => (
        <div key={t.id} className="p-4 border border-line space-y-4 bg-white/30 relative group">
          <button 
            onClick={() => updateTaxes(caseData.taxes.filter((_, i) => i !== idx))}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
          >
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="col-header">Tipo de Impuesto</label>
              <input 
                type="text" 
                value={t.tax_type} 
                onChange={e => {
                  const newTaxes = [...caseData.taxes];
                  newTaxes[idx].tax_type = e.target.value;
                  updateTaxes(newTaxes);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Monto</label>
              <input 
                type="number" 
                value={t.amount} 
                onChange={e => {
                  const newTaxes = [...caseData.taxes];
                  newTaxes[idx].amount = Number(e.target.value);
                  updateTaxes(newTaxes);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="col-header">Base de Cálculo</label>
              <input 
                type="text" 
                value={t.calculation_base} 
                onChange={e => {
                  const newTaxes = [...caseData.taxes];
                  newTaxes[idx].calculation_base = e.target.value;
                  updateTaxes(newTaxes);
                }}
                className="input-field" 
              />
            </div>
            <div className="flex items-center gap-2 mt-6">
              <input 
                type="checkbox" 
                checked={t.applies} 
                onChange={e => {
                  const newTaxes = [...caseData.taxes];
                  newTaxes[idx].applies = e.target.checked;
                  updateTaxes(newTaxes);
                }}
                className="w-4 h-4 accent-ink" 
              />
              <label className="col-header">Aplica Retención</label>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderClosing = () => (
    <div 
      className="space-y-6 transition-all"
      onMouseEnter={() => onHoverSection('closing')}
      onMouseLeave={() => onHoverSection(null)}
    >
      <h2 className="font-serif italic text-xl">Cláusulas de Cierre</h2>
      <div className="flex flex-col gap-1">
        <label className="col-header">Texto de Cierre / Fe de Conocimiento</label>
        <textarea 
          value={caseData.closing_clauses} 
          onChange={e => onUpdate({ closing_clauses: e.target.value })}
          className="input-field h-64" 
        />
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'parties': return renderParties();
      case 'property': return renderProperty();
      case 'ownership': return renderOwnership();
      case 'certificates': return renderCertificates();
      case 'payment': return renderPayment();
      case 'taxes': return renderTaxes();
      case 'closing': return renderClosing();
      default: return null;
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto w-full">
      {renderContent()}
    </div>
  );
};
