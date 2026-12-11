import React, { useState, useEffect } from 'react';
import { Comprobante, Pedido, TipoComprobante, TipoDocumentoIdentidad } from '../types';
import { apiService } from '../services/api';
import { GoldSpinner } from '../components/GoldSpinner';
import {
  Receipt,
  Plus,
  CheckCircle2,
  AlertCircle,
  Printer,
  Ban,
  ShieldCheck,
  X
} from 'lucide-react';

export const FrmComprobante: React.FC = () => {
  const [comprobantes, setComprobantes] = useState<Comprobante[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtroTipo, setFiltroTipo] = useState<string>('TODOS');
  const [cargando, setCargando] = useState(true);

  // Modal Emitir Comprobante
  const [modalAbierto, setModalAbierto] = useState(false);
  const [pedidoId, setPedidoId] = useState('');
  const [tipoComp, setTipoComp] = useState<TipoComprobante>('BOLETA');
  const [tipoDoc, setTipoDoc] = useState<TipoDocumentoIdentidad>('DNI');
  const [numDoc, setNumDoc] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [direccion, setDireccion] = useState('');

  // Vista Previa / Boleta Imprimible
  const [comprobanteVista, setComprobanteVista] = useState<Comprobante | null>(null);

  const [cargandoAccion, setCargandoAccion] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  useEffect(() => {
    cargarDatos();
  }, [filtroTipo]);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const [comps, peds] = await Promise.all([
        apiService.getComprobantes(filtroTipo),
        apiService.getPedidos()
      ]);
      setComprobantes(comps);
      setPedidos(peds);
      if (peds.length > 0 && !pedidoId) {
        seleccionarPedido(peds[0]);
      }
    } finally {
      setCargando(false);
    }
  };

  const seleccionarPedido = (p: Pedido) => {
    setPedidoId(p.id);
    const doc = p.cliente_documento || '';
    const esRuc = doc.length === 11;
    setTipoComp(esRuc ? 'FACTURA' : 'BOLETA');
    setTipoDoc(esRuc ? 'RUC' : 'DNI');
    setNumDoc(doc);
    setRazonSocial(p.cliente_nombre || '');
    setDireccion(p.direccion_entrega || 'San Martín de Porres, Lima');
  };

  const pedidoSel = pedidos.find(p => p.id === pedidoId);
  const totalSel = pedidoSel?.monto_total ?? 0;
  const subtotalSel = Math.round((totalSel / 1.18) * 100) / 100;
  const igvSel = Math.round((totalSel - subtotalSel) * 100) / 100;

  const handleEmitir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedidoId) return;

    if (tipoComp === 'FACTURA' && tipoDoc !== 'RUC') {
      setMensaje({ tipo: 'err', texto: 'Para emitir Factura electrónica se requiere RUC.' });
      return;
    }
    if (tipoDoc === 'DNI' && !/^\d{8}$/.test(numDoc.trim())) {
      setMensaje({ tipo: 'err', texto: 'El DNI debe tener exactamente 8 dígitos numéricos (PU-05).' });
      return;
    }
    if (tipoDoc === 'RUC' && (!/^\d{11}$/.test(numDoc.trim()) || !['10', '20', '15', '17'].some(p => numDoc.startsWith(p)))) {
      setMensaje({ tipo: 'err', texto: 'El RUC debe tener 11 dígitos e iniciar con 10, 20, 15 o 17 (PU-06).' });
      return;
    }

    setCargandoAccion(true);
    try {
      const emitido = await apiService.emitirComprobante({
        pedido_id: pedidoId,
        tipo_comprobante: tipoComp,
        cliente_tipo_documento: tipoDoc,
        cliente_numero_documento: numDoc.trim(),
        cliente_razon_social: razonSocial.trim(),
        cliente_direccion: direccion.trim()
      });
      setModalAbierto(false);
      setComprobanteVista(emitido);
      setMensaje({ tipo: 'ok', texto: `Comprobante ${emitido.numero_completo} aceptado por SUNAT (OSE).` });
      await cargarDatos();
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      setMensaje({ tipo: 'err', texto: err.message || 'Error al emitir comprobante.' });
    } finally {
      setCargandoAccion(false);
    }
  };

  const handleAnular = async (comp: Comprobante) => {
    if (!confirm(`¿Desea anular el comprobante ${comp.numero_completo}?`)) return;
    setCargandoAccion(true);
    try {
      await apiService.anularComprobante(comp.id);
      setMensaje({ tipo: 'ok', texto: `Comprobante ${comp.numero_completo} anulado.` });
      await cargarDatos();
      setTimeout(() => setMensaje(null), 3500);
    } finally {
      setCargandoAccion(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-slate-800">
      {/* Cabecera */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-[#D4AF37]/15 text-[#997A15] border border-[#D4AF37]/40 px-3 py-0.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
                Facturación Electrónica — CU08 / CU09
              </span>
              {cargando && <GoldSpinner size="xs" />}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight text-slate-900">
              Comprobantes Electrónicos SUNAT
            </h1>
            <p className="text-slate-600 text-sm mt-1 max-w-2xl">
              Emisión de Boletas (B001) y Facturas (F001) vinculadas a pedidos con desglose automático de IGV (18%) y validación OSE/SUNAT.
            </p>
          </div>
          <button
            onClick={() => setModalAbierto(true)}
            className="px-5 py-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-xl text-xs shadow-md shadow-[#D4AF37]/25 flex items-center gap-2 cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" /> Emitir Comprobante
          </button>
        </div>
      </div>

      {mensaje && (
        <div
          className={`px-4 py-3 rounded-2xl flex items-center gap-2 text-xs font-semibold border shadow-sm ${
            mensaje.tipo === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {mensaje.tipo === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{mensaje.texto}</span>
        </div>
      )}

      {/* Filtros */}
      <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl w-fit shadow-sm">
        {['TODOS', 'BOLETA', 'FACTURA'].map(t => (
          <button
            key={t}
            onClick={() => setFiltroTipo(t)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filtroTipo === t ? 'bg-black text-[#D4AF37]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t === 'TODOS' ? 'Todos' : t}
          </button>
        ))}
      </div>

      {/* Tabla de Comprobantes */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A0A0C] text-[#D4AF37] text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold">Comprobante</th>
                <th className="py-3.5 px-4 font-bold">Pedido</th>
                <th className="py-3.5 px-4 font-bold">Cliente / Documento</th>
                <th className="py-3.5 px-4 font-bold text-right">Subtotal</th>
                <th className="py-3.5 px-4 font-bold text-right">IGV (18%)</th>
                <th className="py-3.5 px-4 font-bold text-right">Total</th>
                <th className="py-3.5 px-4 font-bold text-center">Estado SUNAT</th>
                <th className="py-3.5 px-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {comprobantes.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-black text-slate-900 block">{c.numero_completo}</span>
                    <span className="text-[10px] font-bold text-slate-500">{c.tipo_comprobante}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#997A15]">
                    {c.codigo_pedido || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{c.cliente_razon_social}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {c.cliente_tipo_documento}: {c.cliente_numero_documento}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono">S/ {c.subtotal.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-right font-mono">S/ {c.igv.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900">S/ {c.total.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        c.estado_sunat === 'ACEPTADO'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : c.estado_sunat === 'ANULADO'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" /> {c.estado_sunat}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setComprobanteVista(c)}
                        className="px-2.5 py-1.5 bg-black text-[#D4AF37] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-800"
                      >
                        <Printer className="w-3 h-3" /> Ver CPE
                      </button>
                      {c.estado_sunat !== 'ANULADO' && (
                        <button
                          onClick={() => handleAnular(c)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Anular Comprobante"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {comprobantes.length === 0 && !cargando && (
          <div className="p-10 text-center">
            <Receipt className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No hay comprobantes emitidos</p>
          </div>
        )}
      </div>

      {/* Modal Emitir Comprobante */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Emitir Comprobante Electrónico</h3>
                  <p className="text-xs text-slate-500">Validación DNI/RUC + Cálculo IGV 18%</p>
                </div>
              </div>
              <button
                onClick={() => setModalAbierto(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEmitir} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Pedido Vinculado *</label>
                <select
                  value={pedidoId}
                  onChange={(e) => {
                    const found = pedidos.find(p => p.id === e.target.value);
                    if (found) seleccionarPedido(found);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  {pedidos.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.codigo_pedido} — {p.cliente_nombre} (S/ {p.monto_total.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Tipo Comprobante</label>
                  <select
                    value={tipoComp}
                    onChange={(e) => {
                      const val = e.target.value as TipoComprobante;
                      setTipoComp(val);
                      if (val === 'FACTURA') setTipoDoc('RUC');
                      else setTipoDoc('DNI');
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="BOLETA">BOLETA (B001)</option>
                    <option value="FACTURA">FACTURA (F001)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Tipo Doc.</label>
                  <select
                    value={tipoDoc}
                    onChange={(e) => setTipoDoc(e.target.value as TipoDocumentoIdentidad)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="DNI">DNI (8 dígitos)</option>
                    <option value="RUC">RUC (11 dígitos)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Número Documento *</label>
                  <input
                    type="text"
                    value={numDoc}
                    onChange={(e) => setNumDoc(e.target.value.replace(/\D/g, ''))}
                    maxLength={tipoDoc === 'DNI' ? 8 : 11}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Nombre / Razón Social *</label>
                  <input
                    type="text"
                    value={razonSocial}
                    onChange={(e) => setRazonSocial(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Dirección Fiscal</label>
                <input
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* Resumen Tributario IGV 18% */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Op. Gravada (Subtotal):</span>
                  <span className="font-mono">S/ {subtotalSel.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>IGV (18%):</span>
                  <span className="font-mono">S/ {igvSel.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#D4AF37] font-black text-sm pt-1.5 border-t border-white/10">
                  <span>TOTAL COMPROBANTE:</span>
                  <span className="font-mono">S/ {totalSel.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={cargandoAccion}
                  className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-xl text-xs shadow-md flex items-center gap-2 cursor-pointer"
                >
                  {cargandoAccion && <GoldSpinner size="xs" />}
                  Emitir y Enviar a SUNAT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Vista Previa CPE */}
      {comprobanteVista && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#997A15]">Representación Impresa CPE</p>
                <h3 className="font-black text-lg text-slate-900">R&M PERSONALIZA</h3>
                <p className="text-[11px] text-slate-500">RUC: 20609988771 • San Martín de Porres, Lima</p>
              </div>
              <button
                onClick={() => setComprobanteVista(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <p className="text-xs font-bold text-slate-600">{comprobanteVista.tipo_comprobante} ELECTRÓNICA</p>
              <p className="font-mono font-black text-lg text-slate-900">{comprobanteVista.numero_completo}</p>
            </div>

            <div className="text-xs space-y-1">
              <p><span className="font-bold">Cliente:</span> {comprobanteVista.cliente_razon_social}</p>
              <p><span className="font-bold">{comprobanteVista.cliente_tipo_documento}:</span> {comprobanteVista.cliente_numero_documento}</p>
              {comprobanteVista.cliente_direccion && <p><span className="font-bold">Dirección:</span> {comprobanteVista.cliente_direccion}</p>}
            </div>

            <div className="border-t border-b border-slate-200 py-2 space-y-1 text-xs">
              {comprobanteVista.detalles.map((d, i) => (
                <div key={i} className="flex justify-between">
                  <span>{d.cantidad}x {d.descripcion}</span>
                  <span className="font-mono font-bold">S/ {d.total.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span>Op. Gravada:</span><span className="font-mono">S/ {comprobanteVista.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>IGV (18%):</span><span className="font-mono">S/ {comprobanteVista.igv.toFixed(2)}</span></div>
              <div className="flex justify-between font-black text-sm pt-1 border-t border-slate-200">
                <span>TOTAL:</span><span className="font-mono">S/ {comprobanteVista.total.toFixed(2)}</span>
              </div>
            </div>

            {comprobanteVista.hash_cpe && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[10px] font-mono text-emerald-800 break-all">
                <strong>SUNAT {comprobanteVista.estado_sunat}</strong> • Hash CPE: {comprobanteVista.hash_cpe}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-black text-[#D4AF37] font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir / PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
