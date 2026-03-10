import React, { useState, useEffect, useRef } from 'react';
import { CaseFile, SectionId } from '../types';
import { generateDeedText } from '../utils/documentEngine';
import { validateCase, ValidationIssue } from '../utils/validation';
import { AlertTriangle, XCircle, CheckCircle2, Download, Sparkles, Wand2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PreviewProps {
  caseData: CaseFile;
  activeSection: SectionId;
  onSectionSelect: (section: SectionId) => void;
  hoveredSection: SectionId | null;
  onHoverSection: (section: SectionId | null) => void;
  onUpdate: (updates: Partial<CaseFile>) => void;
}

export const Preview: React.FC<PreviewProps> = ({ 
  caseData, 
  activeSection, 
  onSectionSelect,
  hoveredSection,
  onHoverSection,
  onUpdate
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [displayedSections, setDisplayedSections] = useState<any[]>([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(-1);
  const [currentText, setCurrentText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const deedSections = generateDeedText(caseData);
  const issues = validateCase(caseData);

  useEffect(() => {
    if (isGenerating && currentSectionIndex < deedSections.length) {
      const section = deedSections[currentSectionIndex];
      let charIndex = 0;
      const fullText = section.text;
      
      const interval = setInterval(() => {
        if (charIndex <= fullText.length) {
          setCurrentText(fullText.substring(0, charIndex));
          charIndex += 12; // Slightly slower for better readability while maintaining "wow" effect
          
          if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          }
        } else {
          clearInterval(interval);
          setDisplayedSections(prev => [...prev, { ...section, text: fullText }]);
          setCurrentText("");
          setCurrentSectionIndex(prev => prev + 1);
        }
      }, 20);

      return () => clearInterval(interval);
    } else if (isGenerating && currentSectionIndex >= deedSections.length) {
      setIsGenerating(false);
      onUpdate({ is_generated: true });
    }
  }, [isGenerating, currentSectionIndex]);

  const startGeneration = () => {
    setIsGenerating(true);
    setDisplayedSections([]);
    setCurrentSectionIndex(0);
    setCurrentText("");
  };
  
  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');

  const handleExport = () => {
    const confirm = window.confirm("ATENCIÓN: Este documento requiere validación legal profesional antes de ser utilizado. ¿Desea continuar con la exportación?");
    if (confirm) {
      const text = deedSections.map(s => `${s.title}\n\n${s.text}`).join('\n\n');
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${caseData.title || 'escritura'}.txt`;
      a.click();
    }
  };

  return (
    <div className="preview-container flex-1 min-w-0 flex flex-col h-full bg-white overflow-hidden transition-all duration-500 ease-in-out">
      <div className="p-4 border-b border-line flex justify-between items-center bg-white/80 backdrop-blur-sm">
        <h2 className="col-header">Vista Previa Escritura</h2>
        <div className="flex items-center gap-2">
          {!caseData.is_generated && !isGenerating && (
            <button 
              onClick={startGeneration}
              className="btn-primary flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 border-none"
            >
              <Sparkles size={12} /> Generar Borrador
            </button>
          )}
          <button 
            onClick={handleExport}
            disabled={errors.length > 0 || !caseData.is_generated}
            className="btn-primary flex items-center gap-2"
          >
            <Download size={12} /> Exportar
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-12 font-serif text-base leading-relaxed space-y-8 bg-[#FCFCFA] relative">
        <AnimatePresence>
          {!caseData.is_generated && !isGenerating && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FCFCFA] p-8 text-center"
            >
              <div className="w-20 h-20 bg-white border border-line rounded-full flex items-center justify-center mb-8 text-ink/20 shadow-sm">
                <Wand2 size={40} />
              </div>
              <h3 className="font-serif italic text-3xl mb-4">Redacción Inteligente</h3>
              <p className="text-sm opacity-60 max-w-sm mb-10 leading-relaxed">
                Nuestro motor de IA procesará los datos cargados para redactar la estructura completa de la escritura pública siguiendo los protocolos notariales vigentes.
              </p>
              <button 
                onClick={startGeneration}
                className="btn-primary flex items-center gap-3 px-10 py-4 text-sm bg-ink text-bg hover:scale-105 transition-transform"
              >
                <Sparkles size={18} /> COMENZAR REDACCIÓN
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Only render content if generated or generating */}
        {caseData.is_generated || isGenerating ? (
          <>
            <div className="text-center mb-12">
              <p className="uppercase tracking-[0.3em] text-[9px] opacity-40 mb-3 font-sans">Protocolo Notarial</p>
              <h3 className="text-2xl font-bold tracking-tight">ESCRITURA PÚBLICA</h3>
              <div className="w-12 h-px bg-ink/20 mx-auto mt-6" />
            </div>

            <div className="max-w-2xl mx-auto space-y-8">
              {(caseData.is_generated ? deedSections : displayedSections).map((s, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => onSectionSelect(s.section)}
                  onMouseEnter={() => onHoverSection(s.section)}
                  onMouseLeave={() => onHoverSection(null)}
                  className={`cursor-pointer p-4 transition-all border-l-2 ${activeSection === s.section ? 'border-ink bg-white shadow-sm' : 'border-transparent hover:bg-white/50'}`}
                >
                  <h4 className="font-bold mb-3 text-[10px] uppercase tracking-[0.2em] opacity-40 font-sans">{s.title}</h4>
                  <p className="text-justify indent-12 text-ink/90 leading-[1.8]">
                    {s.text.split('[FALTA').map((part: string, i: number) => {
                      if (i === 0) return part;
                      const [missing, rest] = part.split(']');
                      return (
                        <React.Fragment key={i}>
                          <span className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded-sm font-mono text-[10px] border border-red-100">[FALTA{missing}]</span>
                          {rest}
                        </React.Fragment>
                      );
                    })}
                  </p>
                </motion.div>
              ))}

              {isGenerating && currentSectionIndex < deedSections.length && (
                <div className="p-4 border-l-2 border-emerald-500 bg-emerald-50/30">
                  <h4 className="font-bold mb-3 text-[10px] uppercase tracking-[0.2em] text-emerald-600 font-sans flex items-center gap-2">
                    <Loader2 size={10} className="animate-spin" /> Redactando: {deedSections[currentSectionIndex].title}
                  </h4>
                  <p className="text-justify indent-12 text-ink/70 leading-[1.8]">
                    {currentText}
                    <span className="inline-block w-1.5 h-4 bg-emerald-500 ml-1 animate-pulse align-middle" />
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Empty state placeholder to maintain layout height if needed, though absolute overlay covers it */
          <div className="h-full w-full" />
        )}
      </div>

      <div className="p-6 border-t border-line bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="col-header">Validación Jurídica</h3>
          {errors.length === 0 && warnings.length === 0 ? (
            <div className="flex items-center gap-1.5 text-emerald-600 text-[9px] font-mono uppercase tracking-widest">
              <CheckCircle2 size={12} /> Listo para revisión
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {errors.length > 0 && (
                <div className="flex items-center gap-1.5 text-red-600 text-[9px] font-mono uppercase tracking-widest">
                  <XCircle size={12} /> {errors.length} Críticos
                </div>
              )}
              {warnings.length > 0 && (
                <div className="flex items-center gap-1.5 text-amber-600 text-[9px] font-mono uppercase tracking-widest">
                  <AlertTriangle size={12} /> {warnings.length} Advertencias
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto pr-2">
          {issues.map((issue, idx) => (
            <div 
              key={idx}
              onClick={() => onSectionSelect(issue.section as SectionId)}
              className={`p-3 text-[10px] font-mono border rounded-sm cursor-pointer transition-all flex items-start gap-3 ${issue.type === 'error' ? 'border-red-100 bg-red-50/50 text-red-700 hover:bg-red-50' : 'border-amber-100 bg-amber-50/50 text-amber-700 hover:bg-amber-50'}`}
            >
              <div className={`w-1 h-1 rounded-full mt-1.5 shrink-0 ${issue.type === 'error' ? 'bg-red-500' : 'bg-amber-500'}`} />
              {issue.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
