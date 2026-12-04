'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { Printer, Truck, X } from 'lucide-react';

type LabelOrder = { order_number: number; customer_name?: string|null; customer_phone?: string|null; tracking_code?: string|null; shipping_address?: unknown; total?: string|number };

function address(value: unknown) {
  if (!value) return {} as Record<string,string>;
  if (typeof value === 'object') return value as Record<string,string>;
  try { return JSON.parse(String(value)) as Record<string,string>; } catch { return {}; }
}

export function ShippingLabelGenerator({ order, onClose, onShipped }: { order: LabelOrder; onClose: () => void; onShipped?: () => void }) {
  const [tracking, setTracking] = useState(order.tracking_code || '');
  const [service, setService] = useState('CTT Expresso');
  const [busy, setBusy] = useState(false);
  const addr = address(order.shipping_address);
  const reference = `POP-${order.order_number}`;
  async function generate(print: boolean) {
    setBusy(true);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [100, 150] });
    const qr = await QRCode.toDataURL(tracking || reference, { margin: 1, width: 220 });
    pdf.setFillColor(7, 18, 24); pdf.rect(0, 0, 100, 18, 'F');
    pdf.setTextColor(255,255,255); pdf.setFontSize(15); pdf.setFont('helvetica','bold'); pdf.text('POPForge', 7, 11);
    pdf.setFontSize(8); pdf.text(service, 93, 10, { align: 'right' });
    pdf.setTextColor(20,20,20); pdf.setFontSize(8); pdf.text('DESTINATÁRIO', 7, 27);
    pdf.setFontSize(14); pdf.setFont('helvetica','bold'); pdf.text(order.customer_name || 'Cliente', 7, 36);
    pdf.setFontSize(10); pdf.setFont('helvetica','normal');
    const lines = [addr.line1, addr.line2, [addr.postalCode, addr.city].filter(Boolean).join(' '), addr.country, order.customer_phone].filter(Boolean).map(String);
    lines.forEach((line, index) => pdf.text(line, 7, 44 + index * 6));
    pdf.setDrawColor(20,20,20); pdf.line(7, 78, 93, 78); pdf.setFontSize(9); pdf.text(`ENCOMENDA ${reference}`, 7, 87);
    pdf.setFontSize(8); pdf.text('RASTREIO', 7, 95); pdf.setFontSize(11); pdf.setFont('helvetica','bold'); pdf.text(tracking || 'A definir', 7, 102);
    pdf.addImage(qr, 'PNG', 62, 84, 28, 28); pdf.setFontSize(8); pdf.setFont('helvetica','normal'); pdf.text('Obrigado pela sua compra.', 7, 137); pdf.text('Imprimir a 100% · formato 10 × 15 cm', 7, 143);
    if (print) { pdf.autoPrint(); window.open(pdf.output('bloburl'), '_blank', 'noopener,noreferrer'); } else pdf.save(`${reference}-etiqueta.pdf`);
    setBusy(false); onShipped?.();
  }
  return <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/60 p-4"><div className="w-full max-w-lg rounded-2xl bg-background p-6 shadow-2xl"><header className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-cyan-600">Expedição</p><h2 className="text-xl font-semibold">Gerar etiqueta {reference}</h2><p className="mt-1 text-sm text-muted-foreground">Formato térmico 10 × 15 cm com QR Code.</p></div><button onClick={onClose} aria-label="Fechar"><X className="size-5"/></button></header><div className="mt-5 grid gap-3"><label className="grid gap-1 text-sm font-medium">Código de rastreio<input value={tracking} onChange={e=>setTracking(e.target.value)} className="h-10 rounded-lg border bg-background px-3 text-sm" placeholder="Ex.: RR123456789PT"/></label><label className="grid gap-1 text-sm font-medium">Serviço de envio<input value={service} onChange={e=>setService(e.target.value)} className="h-10 rounded-lg border bg-background px-3 text-sm"/></label><div className="rounded-xl border bg-muted/30 p-4 text-sm"><b>{order.customer_name || 'Cliente'}</b><p className="mt-1">{linesPreview(addr)}</p></div></div><div className="mt-5 flex flex-wrap justify-end gap-2"><button onClick={()=>void generate(false)} disabled={busy} className="rounded-lg border px-4 py-2 text-sm font-semibold">Descarregar PDF</button><button onClick={()=>void generate(true)} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950"><Printer className="size-4"/>Imprimir e marcar enviada</button></div></div></div>;
}

function linesPreview(addr: Record<string,string>) { return [addr.line1, addr.line2, [addr.postalCode, addr.city].filter(Boolean).join(' '), addr.country].filter(Boolean).join(' · ') || 'Morada não preenchida'; }
