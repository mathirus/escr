import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';
import { CaseFile, SectionId, CaseStatus, PropertyType } from './types';
import { api } from './services/api';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Maximize2, Minimize2, ChevronLeft, ChevronRight, PenTool, FileText, Settings, User } from 'lucide-react';

const INITIAL_CASE: Partial<CaseFile> = {
  title: 'Nueva Escritura',
  jurisdiction: 'Buenos Aires',
  status: CaseStatus.DRAFT,
  parties: [],
  property: {
    property_type: PropertyType.UNIT,
    address: '',
    street_number: '',
    between_streets: '',
    cadastral_reference: {
      circ: '',
      secc: '',
      manz: '',
      parc: '',
      partida: '',
      dv: ''
    },
    surface_area: {
      covered: '',
      semi_covered: '',
      balcony: '',
      total: ''
    },
    fiscal_valuation: 0,
    vir: 0,
    reglamento_info: {
      date: '',
      notary: '',
      folio: '',
      registry_number: '',
      registration_data: ''
    }
  },
  ownership_history: [],
  certificates: [],
  payment: {
    currency: 'USD',
    amount: 0,
    payment_method: 'transfer'
  },
  taxes: [],
  closing_clauses: 'Leída que les fue, los comparecientes se ratifican en su contenido y firman ante mí, de lo que doy fe.',
  is_generated: false
};

export default function App() {
  const [cases, setCases] = useState<any[]>([]);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [activeCase, setActiveCase] = useState<CaseFile | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('parties');
  const [hoveredSection, setHoveredSection] = useState<SectionId | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      const data = await api.getCases();
      setCases(data);
      if (data.length > 0 && !activeCaseId) {
        handleCaseSelect(data[0].id);
      }
    } catch (error) {
      console.error('Error loading cases:', error);
      // If it's a fetch error, it might be the server starting up
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        setTimeout(loadCases, 2000); // Retry once after 2s
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCaseSelect = async (id: string) => {
    setLoading(true);
    try {
      const data = await api.getCase(id);
      setActiveCaseId(id);
      setActiveCase({ ...data.data, id: data.id, title: data.title, jurisdiction: data.jurisdiction, status: data.status });
    } catch (error) {
      console.error('Error selecting case:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewCase = async () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newCase = { ...INITIAL_CASE, id };
    try {
      await api.createCase({
        id,
        title: newCase.title,
        jurisdiction: newCase.jurisdiction,
        status: newCase.status as CaseStatus,
        data: newCase
      });
      await loadCases();
      handleCaseSelect(id);
    } catch (error) {
      console.error('Error creating case:', error);
    }
  };

  const handleUpdateCase = async (updates: Partial<CaseFile>) => {
    if (!activeCase || !activeCaseId) return;
    
    const updatedCase = { ...activeCase, ...updates };
    setActiveCase(updatedCase);

    // Sync to DB
    try {
      await api.updateCase(activeCaseId, {
        title: updatedCase.title,
        jurisdiction: updatedCase.jurisdiction,
        status: updatedCase.status,
        data: updatedCase
      });
      // Update list without full reload
      setCases(prev => prev.map(c => c.id === activeCaseId ? { ...c, title: updatedCase.title } : c));
    } catch (error) {
      console.error('Error updating case:', error);
    }
  };

  const handleDeleteCase = async (id: string) => {
    console.log('handleDeleteCase triggered for ID:', id);
    const confirmed = window.confirm('¿Está seguro de que desea eliminar este expediente? Esta acción no se puede deshacer.');
    if (!confirmed) {
      console.log('Deletion cancelled by user');
      return;
    }
    
    setLoading(true);
    try {
      console.log('Calling api.deleteCase...');
      await api.deleteCase(id);
      console.log('api.deleteCase successful');
      
      if (activeCaseId === id) {
        setActiveCaseId(null);
        setActiveCase(null);
      }
      
      // Refresh the list
      console.log('Refreshing cases list...');
      await loadCases();
      console.log('Cases list refreshed');
    } catch (error) {
      console.error('Error deleting case:', error);
      alert('Hubo un error al intentar eliminar el expediente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-screen w-full bg-bg overflow-hidden ${isFocusMode ? 'focus-mode-active' : ''}`}>
      {/* Top Navigation Bar */}
      <header className="h-14 border-b border-line bg-white flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ink rounded-sm flex items-center justify-center">
              <PenTool size={16} className="text-bg" />
            </div>
            <h1 className="font-serif italic text-xl tracking-tight">EscribanIA</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <button className="text-[10px] font-mono uppercase tracking-[0.2em] border-b-2 border-ink py-4">Expedientes</button>
            <button className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 hover:opacity-100 transition-opacity py-4">Plantillas</button>
            <button className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 hover:opacity-100 transition-opacity py-4">Configuración</button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-bg rounded-full border border-line/50">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Sistema Online</span>
          </div>
          <div className="w-8 h-8 rounded-full border border-line flex items-center justify-center hover:bg-bg transition-colors cursor-pointer">
            <User size={16} />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          cases={cases}
          activeCaseId={activeCaseId}
          activeSection={activeSection}
          onCaseSelect={handleCaseSelect}
          onSectionSelect={setActiveSection}
          onNewCase={handleNewCase}
          onDeleteCase={handleDeleteCase}
        />

        <main className="main-content flex-1 flex flex-col overflow-hidden relative transition-all duration-500 ease-in-out">
          {loading && (
            <div className="absolute inset-0 bg-bg/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <Loader2 className="animate-spin text-ink" size={32} />
            </div>
          )}

          {activeCase ? (
            <div className="flex h-full overflow-hidden relative">
              {/* Editor Section */}
              <div className="flex-1 min-w-0 overflow-y-auto border-r border-line/10 flex flex-col">
                <div className="p-8 border-b border-line bg-white/30 sticky top-0 z-10 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4 flex-1">
                      <input 
                        type="text" 
                        value={activeCase.title}
                        onChange={e => handleUpdateCase({ title: e.target.value })}
                        className="text-2xl font-serif italic bg-transparent border-none focus:outline-none focus:ring-0 w-full"
                      />
                      <div className="px-2 py-1 border border-line text-[10px] font-mono uppercase tracking-widest">
                        {activeCase.status}
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsFocusMode(!isFocusMode)}
                      className="btn-secondary p-2 flex items-center gap-2"
                      title={isFocusMode ? "Salir de Modo Enfoque" : "Modo Enfoque"}
                    >
                      {isFocusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                      <span className="text-[10px] font-mono uppercase tracking-widest">{isFocusMode ? 'Salir' : 'Enfoque'}</span>
                    </button>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="col-header">Jurisdicción</label>
                      <select 
                        value={activeCase.jurisdiction}
                        onChange={e => handleUpdateCase({ jurisdiction: e.target.value })}
                        className="input-field py-1"
                      >
                        <option value="Ciudad Autónoma de Buenos Aires">Ciudad Autónoma de Buenos Aires</option>
                        <option value="Provincia de Buenos Aires">Provincia de Buenos Aires</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSection}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="h-full"
                    >
                      <Editor 
                        activeSection={activeSection}
                        caseData={activeCase}
                        onUpdate={handleUpdateCase}
                        hoveredSection={hoveredSection}
                        onHoverSection={setHoveredSection}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Resize Toggle Button - Positioned at bottom fixed */}
              <button 
                onClick={() => setIsPreviewCollapsed(!isPreviewCollapsed)}
                className="absolute bottom-8 w-8 h-8 bg-white border border-line rounded-full flex items-center justify-center z-40 hover:bg-bg transition-all shadow-md hover:scale-110 active:scale-95"
                style={{ 
                  right: isPreviewCollapsed ? 'calc(25% - 16px)' : 'calc(50% - 16px)',
                  transition: 'right 500ms ease-in-out, transform 200ms ease'
                }}
              >
                {isPreviewCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>

              {/* Preview Section */}
              <div 
                className={`transition-all duration-500 ease-in-out border-l border-line overflow-hidden flex flex-col ${isPreviewCollapsed ? 'w-1/4' : 'w-1/2'}`}
              >
                <Preview 
                  caseData={activeCase}
                  activeSection={activeSection}
                  onSectionSelect={setActiveSection}
                  hoveredSection={hoveredSection}
                  onHoverSection={setHoveredSection}
                  onUpdate={handleUpdateCase}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-24 h-24 border border-line rounded-full flex items-center justify-center mb-6 opacity-20">
                <FolderOpen size={48} />
              </div>
              <h2 className="font-serif italic text-2xl mb-2">Seleccione un expediente</h2>
              <p className="text-sm opacity-50 max-w-xs">
                Elija un caso de la lista lateral o cree uno nuevo para comenzar el proceso de redacción notarial en EscribanIA.
              </p>
              <button onClick={handleNewCase} className="btn-primary mt-8">
                Crear Nuevo Expediente
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function FolderOpen({ size }: { size: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
    </svg>
  );
}
