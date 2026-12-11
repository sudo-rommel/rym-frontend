import React, { useState, useEffect } from 'react';
import { Pedido } from '../types';
import { apiService } from '../services/api';
import { GoldSpinner } from '../components/GoldSpinner';
import {
  Hammer,
  Palette,
  CheckCircle2,
  AlertTriangle,
  Play,
  PackageCheck,
  Truck,
  Sparkles
} from 'lucide-react';

interface Props {
  onNavigate?: (view: string) => void;
  onKardexActualizado?: () => void;
}

export const FrmProduccion: React.FC<Props> = ({ onKardexActualizado }) => {
  const [cola, setCola] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [alerta, setAlerta] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  useEffect(() => {
    cargarCola();
  }, []);

  const cargarCola = async () => {
    setCargando(true);
    try {
      const data = await apiService.getColaProduccion();
      setCola(data);
    } finally {
      setCargando(false);
    }
  };

  const handleAprobarArte = async (p: Pedido) => {
    setProcesandoId(p.id);
    setAlerta(null);
    try {
      await apiService.actualizarArtePedido(p.id, 'APROBADO');
      setAlerta({ tipo: 'ok', texto: `Arte de ${p.codigo_pedido} aprobado. Ya puede iniciar fabricación.` });
      await cargarCola();
    } catch (err: any) {
      setAlerta({ tipo: 'err', texto: err.message || 'Error al aprobar arte.' });
    } finally {
      setProcesandoId(null);
    }
  };

  const handleIniciarProduccion = async (p: Pedido) => {
    setProcesandoId(p.id);
    setAlerta(null);
    try {
      const res = await apiService.iniciarProduccion(p.id);
      setAlerta({ tipo: 'ok', texto: res.mensaje });
      await cargarCola();
      onKardexActualizado?.();
    } catch (err: any) {
      setAlerta({ tipo: 'err', texto: err.message || 'Stock insuficiente para iniciar producción.' });
    } finally {
      setProcesandoId(null);
    }
  };

  const handleFinalizar = async (p: Pedido) => {
    setProcesandoId(p.id);
    setAlerta(null);
    try {
      await apiService.finalizarProduccion(p.id);
      setAlerta({ tipo: 'ok', texto: `${p.codigo_pedido} pasó Control de Calidad y está PRODUCIDO.` });
      await cargarCola();
    } catch (err: any) {
      setAlerta({ tipo: 'err', texto: err.message || 'Error al finalizar producción.' });
    } finally {
      setProcesandoId(null);
    }
  };

  const handleEntregar = async (p: Pedido) => {
    setProcesandoId(p.id);
    setAlerta(null);
    try {
      await apiService.entregarPedido(p.id);
      setAlerta({ tipo: 'ok', texto: `${p.codigo_pedido} marcado como ENTREGADO al cliente.` });
      await cargarCola();
    } catch (err: any) {
      setAlerta({ tipo: 'err', texto: err.message || 'Error al entregar pedido.' });
    } finally {
      setProcesandoId(null);
    }
  };

  const porDisenar = cola.filter(p => p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO');
  const enTaller = cola.filter(p => p.estado === 'EN_PRODUCCION');
  const listosEntrega = cola.filter(p => p.estado === 'PRODUCIDO');

  const renderTarjeta = (p: Pedido) => {
    const ocupado = procesandoId === p.id;
    return (
      <div
        key={p.id}
        className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-[#D4AF37] transition-all space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-black text-[#D4AF37]">
            {p.codigo_pedido}
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
              p.estado_arte === 'APROBADO'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            Arte: {p.estado_arte.replace('_', ' ')}
          </span>
        </div>

        <div>
          <h4 className="font-extrabold text-xs text-slate-900">{p.cliente_nombre}</h4>
          <p className="text-[11px] text-slate-500 mt-0.5">{p.modalidad_entrega.replace('_', ' ')}</p>
        </div>

        <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-2.5 space-y-1">
          {p.detalles.map((d, i) => (
            <p key={i} className="text-[11px] font-semibold text-slate-700">
              • {d.cantidad}x {d.producto_nombre || d.producto_codigo}
            </p>
          ))}
          {p.notas && <p className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-200">{p.notas}</p>}
        </div>

        {/* Acciones según fase */}
        <div className="pt-1 flex flex-col gap-2">
          {(p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO') && p.estado_arte !== 'APROBADO' && (
            <button
              onClick={() => handleAprobarArte(p)}
              disabled={ocupado}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {ocupado ? <GoldSpinner size="xs" /> : <Palette className="w-3.5 h-3.5" />}
              Aprobar Arte Final
            </button>
          )}

          {(p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO') && p.estado_arte === 'APROBADO' && (
            <button
              onClick={() => handleIniciarProduccion(p)}
              disabled={ocupado}
              className="w-full py-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              {ocupado ? <GoldSpinner size="xs" /> : <Play className="w-3.5 h-3.5" />}
              Iniciar Producción (Descuenta Kardex)
            </button>
          )}

          {p.estado === 'EN_PRODUCCION' && (
            <button
              onClick={() => handleFinalizar(p)}
              disabled={ocupado}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {ocupado ? <GoldSpinner size="xs" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              Aprobar Calidad y Finalizar
            </button>
          )}

          {p.estado === 'PRODUCIDO' && (
            <button
              onClick={() => handleEntregar(p)}
              disabled={ocupado}
              className="w-full py-2 bg-black hover:bg-slate-800 text-[#D4AF37] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {ocupado ? <GoldSpinner size="xs" /> : <Truck className="w-3.5 h-3.5" />}
              Marcar como Entregado
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-slate-800">
      {/* Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-[#D4AF37]/15 text-[#997A15] border border-[#D4AF37]/40 px-3 py-0.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
                Taller y Control de Calidad — CU05
              </span>
              {cargando && <GoldSpinner size="xs" />}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight text-slate-900">
              Panel Kanban de Producción
            </h1>
            <p className="text-slate-600 text-sm mt-1 max-w-2xl">
              Al pasar un pedido con arte aprobado a <span className="font-bold text-slate-900">En Producción</span>, el sistema ejecuta automáticamente el descuento de insumos en el Kardex (PU-01 / PU-02).
            </p>
          </div>
        </div>
      </div>

      {alerta && (
        <div
          className={`px-4 py-3 rounded-2xl flex items-center gap-2 text-xs font-semibold border shadow-sm ${
            alerta.tipo === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {alerta.tipo === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{alerta.texto}</span>
        </div>
      )}

      {/* Columnas Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Columna 1: Diseño y Por Producir */}
        <div className="bg-slate-100/70 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" /> Diseño / Por Iniciar
            </h3>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white border border-slate-200">
              {porDisenar.length}
            </span>
          </div>
          {porDisenar.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Sin pedidos en cola de diseño</p>
          ) : (
            porDisenar.map(renderTarjeta)
          )}
        </div>

        {/* Columna 2: En Producción (Kardex descontado) */}
        <div className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-amber-200">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <Hammer className="w-4 h-4 text-[#D4AF37]" /> En Producción (Taller)
            </h3>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white border border-amber-200">
              {enTaller.length}
            </span>
          </div>
          {enTaller.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Ningún pedido fabricándose</p>
          ) : (
            enTaller.map(renderTarjeta)
          )}
        </div>

        {/* Columna 3: Producido / Control de Calidad OK */}
        <div className="bg-emerald-50/40 border border-emerald-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4 text-emerald-600" /> Listo para Entrega
            </h3>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white border border-emerald-200">
              {listosEntrega.length}
            </span>
          </div>
          {listosEntrega.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Sin pedidos listos para entrega</p>
          ) : (
            listosEntrega.map(renderTarjeta)
          )}
        </div>
      </div>
    </div>
  );
};
