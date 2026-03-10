import React from 'react';
import { 
  Users, 
  Home, 
  History, 
  FileCheck, 
  CreditCard, 
  Receipt, 
  FileText,
  Plus,
  FolderOpen,
  Trash2
} from 'lucide-react';
import { SectionId, CaseFile, CaseStatus } from '../types';

interface SidebarProps {
  cases: any[];
  activeCaseId: string | null;
  activeSection: SectionId;
  onCaseSelect: (id: string) => void;
  onSectionSelect: (section: SectionId) => void;
  onNewCase: () => void;
  onDeleteCase: (id: string) => void;
}

const sections: { id: SectionId; label: string; icon: any }[] = [
  { id: 'parties', label: 'Comparecientes', icon: Users },
  { id: 'property', label: 'Inmueble', icon: Home },
  { id: 'ownership', label: 'Corresponde', icon: History },
  { id: 'certificates', label: 'Certificados', icon: FileCheck },
  { id: 'payment', label: 'Precio y Pago', icon: CreditCard },
  { id: 'taxes', label: 'Impuestos', icon: Receipt },
  { id: 'closing', label: 'Cierre', icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  cases, 
  activeCaseId, 
  activeSection, 
  onCaseSelect, 
  onSectionSelect,
  onNewCase,
  onDeleteCase
}) => {
  return (
    <div className="sidebar-container w-64 border-r border-line flex flex-col h-full overflow-hidden transition-all duration-500 ease-in-out bg-white/50">
      <div className="p-4 border-b border-line flex justify-between items-center bg-white/80 backdrop-blur-sm">
        <p className="col-header">Gestión Notarial</p>
        <button onClick={onNewCase} className="p-1.5 hover:bg-ink hover:text-bg rounded-sm transition-all border border-transparent hover:border-ink">
          <Plus size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-2 mb-6">
          <p className="col-header mb-3 px-2 opacity-30">Expedientes Recientes</p>
          {cases.length === 0 && (
            <p className="px-2 text-[10px] font-mono opacity-40 italic">No hay casos activos.</p>
          )}
          <div className="space-y-0.5">
            {cases.map(c => (
              <div 
                key={c.id}
                onClick={() => onCaseSelect(c.id)}
                className={`group flex items-center justify-between p-2.5 cursor-pointer transition-all border-l-2 ${activeCaseId === c.id ? 'bg-ink text-bg border-ink' : 'hover:bg-white border-transparent'}`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <FolderOpen size={14} className={activeCaseId === c.id ? 'opacity-100' : 'opacity-40'} />
                  <span className="text-[11px] font-mono truncate tracking-tight">{c.title || 'Sin título'}</span>
                </div>
                <button 
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => { 
                    console.log('Delete button clicked for ID:', c.id);
                    e.preventDefault();
                    e.stopPropagation(); 
                    onDeleteCase(c.id); 
                  }}
                  className={`p-2 rounded-full transition-all relative z-50 ${
                    activeCaseId === c.id 
                      ? 'text-bg/60 hover:text-bg hover:bg-white/20' 
                      : 'text-ink/40 hover:text-red-600 hover:bg-red-50'
                  }`}
                  title="Eliminar expediente"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {activeCaseId && (
          <div className="px-2">
            <p className="col-header mb-3 px-2 opacity-30">Secciones del Documento</p>
            <div className="space-y-0.5">
              {sections.map(s => (
                <div 
                  key={s.id}
                  onClick={() => onSectionSelect(s.id)}
                  className={`flex items-center gap-3 p-2.5 cursor-pointer transition-all border-l-2 ${activeSection === s.id ? 'bg-ink text-bg border-ink' : 'hover:bg-white border-transparent'}`}
                >
                  <s.icon size={14} className={activeSection === s.id ? 'opacity-100' : 'opacity-40'} />
                  <span className="text-[11px] font-mono tracking-tight">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-line bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <p className="text-[9px] font-mono opacity-40 uppercase tracking-[0.2em]">v1.0.0 Pro</p>
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
        </div>
      </div>
    </div>
  );
};
