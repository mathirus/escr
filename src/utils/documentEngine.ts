import { CaseFile, SectionId } from '../types';

// Utility to convert numbers to Spanish words (simplified for legal use)
function numberToWords(n: number): string {
  const units = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
  const tens = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const teens = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
  const hundreds = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

  if (n === 0) return 'CERO';
  if (n === 100) return 'CIEN';

  function convertGroup(num: number): string {
    let res = '';
    if (num >= 100) {
      res += hundreds[Math.floor(num / 100)] + ' ';
      num %= 100;
    }
    if (num >= 10 && num < 20) {
      res += teens[num - 10] + ' ';
    } else if (num >= 20) {
      res += tens[Math.floor(num / 10)] + (num % 10 > 0 ? ' Y ' + units[num % 10] : '') + ' ';
    } else if (num > 0) {
      res += units[num] + ' ';
    }
    return res.trim();
  }

  let result = '';
  if (n >= 1000000) {
    const millions = Math.floor(n / 1000000);
    result += (millions === 1 ? 'UN MILLON' : convertGroup(millions) + ' MILLONES') + ' ';
    n %= 1000000;
  }
  if (n >= 1000) {
    const thousands = Math.floor(n / 1000);
    result += (thousands === 1 ? 'MIL' : convertGroup(thousands) + ' MIL') + ' ';
    n %= 1000;
  }
  if (n > 0) {
    result += convertGroup(n);
  }

  return result.trim().toUpperCase();
}

export function generateDeedText(caseFile: CaseFile): { section: SectionId; title: string; text: string }[] {
  const sections: { section: SectionId; title: string; text: string }[] = [];

  // 1. Parties
  const sellers = caseFile.parties.filter(p => p.role === 'seller');
  const buyers = caseFile.parties.filter(p => p.role === 'buyer');

  let partiesText = `En la Ciudad Autónoma de Buenos Aires, Capital de la República Argentina, ante mí, el escribano autorizante, COMPARECEN: `;
  
  const formatParty = (p: any, index: number, total: number) => {
    const prefix = total > 1 ? (index === 0 ? "Por una primera parte: " : "Y por una segunda parte: ") : "";
    return `${prefix}${(p.full_name || '').toUpperCase()}, ${p.nationality || 'argentino'}, nacido el ${p.birth_date || '[FECHA NACIMIENTO]'}, con ${p.id_type} número ${p.id_number || '[NÚMERO]'}, C.U.I.T. ${p.cuit || '[CUIT]'}, ${p.marital_status}, ${p.parents_names ? 'hijo de ' + p.parents_names : '[FILIACIÓN]'}, quien manifiesta ${p.union_status === 'none' ? 'no encontrarse en unión convivencial' : 'encontrarse en unión convivencial'}, y domiciliado en la calle ${p.address || '[DOMICILIO]'}`;
  };

  if (sellers.length > 0 || buyers.length > 0) {
    const allParties = [...sellers, ...buyers];
    partiesText += allParties.map((p, i) => formatParty(p, i, allParties.length)).join(".- ") + ".- ";
    partiesText += "Justifico la identidad de los comparecientes por " + (allParties[0].identity_justification === 'knowledge' ? 'ser personas de mi conocimiento' : 'exhibición de sus documentos de identidad') + ".- ";
    partiesText += "Concurren al presente otorgamiento en ejercicio de sus propios derechos, y EXPONEN: ";
  } else {
    partiesText += "[FALTAN DATOS DE COMPARECIENTES]. ";
  }

  sections.push({ section: 'parties', title: 'I. COMPARECENCIA', text: partiesText });

  // 2. Property
  const prop = caseFile.property;
  let propText = `Que ${sellers.map(s => (s.full_name || '').toUpperCase()).join(" y ")} VENDE a ${buyers.map(b => (b.full_name || '').toUpperCase()).join(" y ")}, la UNIDAD FUNCIONAL número ${prop.functional_unit || '[NÚMERO]'}, ubicada en el ${prop.address || '[PISO/UBICACIÓN]'}, con entrada común por el número ${prop.street_number || '[NÚMERO]'} de la calle ${prop.address || '[CALLE]'}, `;
  propText += `compuesta de una superficie cubierta de ${(prop.surface_area || {}).covered || '0'} metros cuadrados, semicubierta de ${(prop.surface_area || {}).semi_covered || '0'} metros cuadrados, y balcón de ${(prop.surface_area || {}).balcony || '0'} metros cuadrados; `;
  propText += `es decir una superficie total de ${((prop.surface_area || {}).total || '').toUpperCase() || '[TOTAL]'} METROS CUADRADOS; correspondiéndole un porcentual del ${prop.percentual || '[%]'}%.- `;
  propText += `Dicha unidad forma parte del inmueble sito en la CIUDAD AUTÓNOMA DE BUENOS AIRES con frente a la calle ${(prop.address || '').toUpperCase() || '[CALLE]'} números ${prop.street_number || '[NÚMEROS]'}, entre las calles ${prop.between_streets || '[ENTRE CALLES]'}; `;
  propText += `NOMENCLATURA CATASTRAL: Circunscripción ${(prop.cadastral_reference || {}).circ || ''}, Sección ${(prop.cadastral_reference || {}).secc || ''}, Manzana ${(prop.cadastral_reference || {}).manz || ''}, Parcela ${(prop.cadastral_reference || {}).parc || ''}, Partida ${(prop.cadastral_reference || {}).partida || ''} DV.${(prop.cadastral_reference || {}).dv || ''}. `;
  propText += `Valuación Fiscal: $${(prop.fiscal_valuation || 0).toLocaleString()}.- Valor Inmobiliario de Referencia (VIR): $${(prop.vir || 0).toLocaleString()}.- `;
  
  if (prop.reglamento_info && prop.reglamento_info.date) {
    propText += `El REGLAMENTO DE COPROPIEDAD Y ADMINISTRACION que rige el inmueble fue otorgado por escritura de fecha ${prop.reglamento_info.date}, pasada por ante el escribano ${prop.reglamento_info.notary}, al folio ${prop.reglamento_info.folio} del registro notarial número ${prop.reglamento_info.registry_number}; inscripta en el Registro de la Propiedad Inmueble en ${prop.reglamento_info.registration_data}.- `;
  }

  if (prop.transcription_clauses) {
    propText += `Del mismo surgen las siguientes cláusulas de transcripción obligatoria: "${prop.transcription_clauses}".- `;
  }
  
  sections.push({ section: 'property', title: 'II. OBJETO', text: propText });

  // 3. Ownership
  let ownText = "LE CORRESPONDE a la parte vendedora, con su mismo estado civil, por compra que hiciera a ";
  if (caseFile.ownership_history.length > 0) {
    const last = caseFile.ownership_history[0];
    ownText += `${(last.previous_owner || '').toUpperCase()}, mediante escritura número ${last.deed_number}, de fecha ${last.deed_date}, pasada al folio ${last.registry_data || '[FOLIO]'} de este mismo registro y protocolo; inscripta su primera copia en el Registro de la Propiedad Inmueble en ${last.registry_data || '[DATOS REGISTRO]'}.`;
  } else {
    ownText += "[FALTA HISTORIAL DE DOMINIO].";
  }
  
  sections.push({ section: 'ownership', title: 'III. CORRESPONDE', text: ownText });

  // 4. Certificates
  let certText = "DE LOS CERTIFICADOS que en copia impresa agrego a la presente, resulta: ";
  if (caseFile.certificates.length > 0) {
    certText += caseFile.certificates.map(c => 
      `que el dominio consta inscripto sin modificaciones a nombre de la parte vendedora, quien no se halla inhibida para disponer de sus bienes (Certificado ${c.type} Nº ${c.id || '[Nº]'} de fecha ${c.issue_date}), y lo deslindado no registra hipoteca, embargo, ni ningún otro gravamen o derecho real.- `
    ).join("");
  } else {
    certText += "No se han agregado certificados aún.";
  }
  
  sections.push({ section: 'certificates', title: 'IV. CERTIFICADOS', text: certText });

  // 5. Price
  const pay = caseFile.payment;
  const amountInWords = numberToWords(pay.amount || 0);
  let payText = `BAJO TALES CONCEPTOS se realiza esta venta por el precio real total y convenido de ${pay.currency === 'USD' ? 'DOLARES ESTADOUNIDENSES' : 'PESOS'} ${amountInWords} (${(pay.amount || 0).toLocaleString()}), `;
  payText += `que la parte compradora abona a la parte vendedora íntegramente en efectivo; y por cuyo importe la parte vendedora le otorga a la parte compradora, recibo y carta de pago en forma.- `;
  payText += "EN CONSECUENCIA la parte vendedora transfiere a la parte compradora todos los derechos de propiedad, posesión y dominio que sobre lo vendido tenía.-";
  
  sections.push({ section: 'payment', title: 'V. PRECIO Y PAGO', text: payText });

  // 6. Taxes
  let taxText = "YO EL ESCRIBANO AUTORIZANTE HAGO CONSTAR: Que en virtud de la aplicación del Código Fiscal y la Ley Tarifaria vigente, ";
  const activeTaxes = caseFile.taxes.filter(t => t.applies);
  if (activeTaxes.length > 0) {
    taxText += "se procede a la retención de los siguientes conceptos: " + activeTaxes.map(t => 
      `${t.tax_type} por la suma de $${(t.amount || 0).toLocaleString()}`
    ).join(", ") + ".- ";
  } else {
    taxText += "la presente operación se encuentra exenta de impuestos de sellos según los montos vigentes.- ";
  }
  
  sections.push({ section: 'taxes', title: 'VI. IMPUESTOS', text: taxText });

  // 7. Closing
  let closingText = "LAS PARTES DEJAN EXPRESA CONSTANCIA: a) Que no se encuentran comprendidos dentro del listado de sujetos obligados de la Ley 26.683.- b) Que en cumplimiento de las disposiciones sobre Lavado de Activos, expresan con carácter de Declaración Jurada que los fondos son de origen lícito.- ";
  closingText += caseFile.closing_clauses || "LEIDA que les fue a los comparecientes la presente escritura, ratifican su contenido y en prueba de conformidad la firman por ante mí, de lo que todo doy fe.-";
  
  sections.push({ section: 'closing', title: 'VII. CIERRE', text: closingText });

  return sections;
}
