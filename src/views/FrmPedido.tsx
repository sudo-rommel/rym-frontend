import React, { useState, useEffect } from 'react';
import {
  Pedido,
  Cliente,
  Producto,
  CanalContacto,
  MetodoPago,
  ModalidadEntrega,
  EstadoArte
} from '../types';
import { apiService } from '../services/api';
import { GoldSpinner } from '../components/GoldSpinner';
import {
  ShoppingCart,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Palette,
  Hammer,
  PackageCheck,
  X,
  Trash2,
  Calendar,
  CreditCard
} from 'lucide-react';

interface Props {
  onNavigate?: (view: string) => void;
  onPedidoActualizado?: () => void;
}

const BADGE_ESTADO: Record<string, string> = {
  RECIBIDO: 'bg-slate-100 text-slate-700 border-slate-300',
  EN_DISENO: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  EN_PRODUCCION: 'bg-amber-50 text-amber-800 border-amber-300',
  PRODUCIDO: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  ENTREGADO: 'bg-black text-[#D4AF37] border-[#D4AF37]/50',
  CANCELADO: 'bg-rose-50 text-rose-700 border-rose-200'
};

const BADGE_ARTE: Record<string, string> = {
  SIN_ARTE: 'bg-slate-100 text-slate-600 border-slate-200',
  EN_REVISION: 'bg-amber-50 text-amber-700 border-amber-200',
  APROBADO: 'bg-emerald-50 text-emerald-700 border-emerald-300'
};

export const FrmPedido: React.FC<Props> = ({ onNavigate, onPedidoActualizado }) => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<string>('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  // Modal Nuevo Pedido
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteId, setClienteId] = useState('');
  const [canalOrigen, setCanalOrigen] = useState<CanalContacto>('WHATSAPP');
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('YAPE');
  const [montoAdelanto, setMontoAdelanto] = useState<number>(0);
  const [modalidadEntrega, setModalidadEntrega] = useState<ModalidadEntrega>('RECOJO_TIENDA');
  const [direccionEntrega, setDireccionEntrega] = useState('');
  const [fechaLimite, setFechaLimite] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400000);
    return d.toISOString().split('T')[0];
  });
  const [estadoArteInicial, setEstadoArteInicial] = useState<EstadoArte>('EN_REVISION');
  const [notas, setNotas] = useState('');

  // Líneas del pedido
  const [items, setItems] = useState<{ producto_id: string; cantidad: number; personalizacion: string }[]>([]);
  const [prodSelId, setProdSelId] = useState('');
  const [prodCant, setProdCant] = useState(1);
  const [prodPers, setProdPers] = useState('');

  const [cargandoAccion, setCargandoAccion] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  useEffect(() => {
    cargarTodo();
  }, [filtroEstado]);

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [peds, clis, prods] = await Promise.all([
        apiService.getPedidos(filtroEstado),
        apiService.getClientes(),
        apiService.getProductos()
      ]);
      setPedidos(peds);
      setClientes(clis);
      setProductos(prods);
      if (clis.length > 0 && !clienteId) setClienteId(clis[0].id);
      if (prods.length > 0 && !prodSelId) setProdSelId(prods[0].id);
    } finally {
      setCargando(false);
    }
  };

  const agregarItem = () => {
    if (!prodSelId || prodCant < 1) return;
    setItems(prev => [
      ...prev,
      { producto_id: prodSelId, cantidad: prodCant, personalizacion: prodPers.trim() }
    ]);
    setProdCant(1);
    setProdPers('');
  };

  const totalCalculado = items.reduce((acc, it) => {
    const p = productos.find(pr => pr.id === it.producto_id);
    return acc + (p ? p.precio_base * it.cantidad : 0);
  }, 0);

  const handleCrearPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteId || items.length === 0) {
      setMensaje({ tipo: 'err', texto: 'Seleccione un cliente y agregue al menos un producto.' });
      return;
    }
    if (montoAdelanto > totalCalculado) {
      setMensaje({ tipo: 'err', texto: 'El adelanto no puede ser mayor al total del pedido.' });
      return;
    }

    setCargandoAccion(true);
    try {
      const nuevo = await apiService.crearPedido({
        cliente_id: clienteId,
        canal_origen: canalOrigen,
        metodo_pago: metodoPago,
        monto_adelanto: montoAdelanto,
        pago_confirmado: montoAdelanto > 0,
        fecha_limite_entrega: new Date(fechaLimite + 'T18:00:00Z').toISOString(),
        modalidad_entrega: modalidadEntrega,
        direccion_entrega: modalidadEntrega === 'DELIVERY' ? direccionEntrega : undefined,
        notas,
        estado_arte: estadoArteInicial,
        detalles: items.map(it => ({
          producto_id: it.producto_id,
          cantidad: it.cantidad,
          especificaciones_personalizacion: it.personalizacion ? ({ detalle: it.personalizacion } as Record<string, string>) : undefined
        }))
      });
      setModalAbierto(false);
      setItems([]);
      setNotas('');
      setMontoAdelanto(0);
      setMensaje({ tipo: 'ok', texto: `Pedido ${nuevo.codigo_pedido} registrado correctamente.` });
      await cargarTodo();
      onPedidoActualizado?.();
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      setMensaje({ tipo: 'err', texto: err.message || 'No se pudo registrar el pedido.' });
    } finally {
      setCargandoAccion(false);
    }
  };

  const handleAprobarArte = async (pedido: Pedido) => {
    setCargandoAccion(true);
    try {
      await apiService.actualizarArtePedido(
        pedido.id,
        'APROBADO',
        pedido.arte_final_url || `https://placehold.co/600x400/0A0A0C/D4AF37?text=Arte+${pedido.codigo_pedido}`
      );
      setMensaje({ tipo: 'ok', texto: `Arte de ${pedido.codigo_pedido} aprobado. Listo para Producción.` });
      await cargarTodo();
      setTimeout(() => setMensaje(null), 3500);
    } finally {
      setCargandoAccion(false);
    }
  };

  const pedidosFiltrados = pedidos.filter(p => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      p.codigo_pedido.toLowerCase().includes(q) ||
      (p.cliente_nombre || '').toLowerCase().includes(q) ||
      (p.cliente_documento || '').toLowerCase().includes(q)
    );
  });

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
                Gestión de Pedidos — CU02 / CU03 / CU04
              </span>
              {cargando && <GoldSpinner size="xs" />}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight text-slate-900">
              Registro y Seguimiento de Pedidos
            </h1>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Centralización de pedidos por cliente, personalización, adelantos (Yape/Plin) y aprobación de arte previo a fabricación.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onNavigate && (
              <button
                onClick={() => onNavigate('produccion')}
                className="px-4 py-2.5 bg-black hover:bg-slate-800 text-[#D4AF37] font-bold rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <Hammer className="w-4 h-4" /> Ir a Producción
              </button>
            )}
            <button
              onClick={() => setModalAbierto(true)}
              className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-xl text-xs transition-all shadow-md shadow-[#D4AF37]/25 flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" /> Nuevo Pedido
            </button>
          </div>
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

      {/* Filtros y Buscador */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por código PED-2026-..., cliente o DNI/RUC..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#D4AF37] shadow-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
          {['TODOS', 'RECIBIDO', 'EN_DISENO', 'EN_PRODUCCION', 'PRODUCIDO', 'ENTREGADO'].map(est => (
            <button
              key={est}
              onClick={() => setFiltroEstado(est)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                filtroEstado === est ? 'bg-black text-[#D4AF37]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {est.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Pedidos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {pedidosFiltrados.map(p => (
          <div
            key={p.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#D4AF37] transition-all flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-black text-[#D4AF37]">
                    {p.codigo_pedido}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${BADGE_ESTADO[p.estado] || BADGE_ESTADO.RECIBIDO}`}>
                    {p.estado.replace('_', ' ')}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${BADGE_ARTE[p.estado_arte] || BADGE_ARTE.SIN_ARTE}`}>
                  <Palette className="w-3 h-3" /> Arte: {p.estado_arte.replace('_', ' ')}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="font-extrabold text-sm text-slate-900">{p.cliente_nombre || 'Cliente'}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Canal: <span className="font-semibold text-slate-700">{p.canal_origen}</span> • Entrega:{' '}
                  <span className="font-semibold text-slate-700">{p.modalidad_entrega.replace('_', ' ')}</span>
                </p>
              </div>

              {/* Productos del pedido */}
              <div className="mt-3 bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5">
                {p.detalles.map((d, idx) => (
                  <div key={d.id || idx} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {d.cantidad}x {d.producto_nombre || d.producto_codigo}
                    </span>
                    <span className="font-mono font-bold text-slate-900">S/ {d.subtotal.toFixed(2)}</span>
                  </div>
                ))}
                {p.notas && <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-200">{p.notas}</p>}
              </div>
            </div>

            {/* Footer financiero y acción */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total</span>
                  <span className="font-black text-slate-900">S/ {p.monto_total.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Adelanto ({p.metodo_pago})</span>
                  <span className="font-bold text-emerald-700">S/ {p.monto_adelanto.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Saldo</span>
                  <span className={`font-bold ${p.saldo_pendiente > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
                    S/ {p.saldo_pendiente.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {p.estado_arte !== 'APROBADO' && (p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO') && (
                  <button
                    onClick={() => handleAprobarArte(p)}
                    disabled={cargandoAccion}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar Arte
                  </button>
                )}
                {p.estado_arte === 'APROBADO' && (p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO') && onNavigate && (
                  <button
                    onClick={() => onNavigate('produccion')}
                    className="px-3 py-1.5 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Hammer className="w-3.5 h-3.5" /> Pasar a Taller
                  </button>
                )}
                {p.estado === 'ENTREGADO' && onNavigate && (
                  <button
                    onClick={() => onNavigate('comprobantes')}
                    className="px-3 py-1.5 bg-black text-[#D4AF37] font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <PackageCheck className="w-3.5 h-3.5" /> Facturar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {pedidosFiltrados.length === 0 && !cargando && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700">No hay pedidos con este filtro</p>
        </div>
      )}

      {/* Modal Crear Pedido */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Registrar Nuevo Pedido (CU02)</h3>
                  <p className="text-xs text-slate-500">Asocia cliente, productos del catálogo y pago inicial</p>
                </div>
              </div>
              <button
                onClick={() => setModalAbierto(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCrearPedido} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Cliente *</label>
                  <select
                    value={clienteId}
                    onChange={(e) => setClienteId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    {clientes.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.nombre_completo} ({c.tipo_documento}: {c.numero_documento})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Canal de Origen</label>
                  <select
                    value={canalOrigen}
                    onChange={(e) => setCanalOrigen(e.target.value as CanalContacto)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="FACEBOOK">Facebook</option>
                    <option value="TIKTOK">TikTok</option>
                    <option value="TIENDA_FISICA">Tienda Física</option>
                  </select>
                </div>
              </div>

              {/* Constructor de productos del pedido */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <p className="text-xs font-extrabold text-slate-800">Productos Personalizados</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <select
                    value={prodSelId}
                    onChange={(e) => setProdSelId(e.target.value)}
                    className="sm:col-span-5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    {productos.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} (S/ {p.precio_base.toFixed(2)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={prodCant}
                    onChange={(e) => setProdCant(Math.max(1, Number(e.target.value)))}
                    className="sm:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold"
                    placeholder="Cant."
                  />
                  <input
                    type="text"
                    value={prodPers}
                    onChange={(e) => setProdPers(e.target.value)}
                    className="sm:col-span-3 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    placeholder="Texto / Talla / Color"
                  />
                  <button
                    type="button"
                    onClick={agregarItem}
                    className="sm:col-span-2 px-3 py-2 bg-black text-[#D4AF37] font-bold rounded-xl text-xs cursor-pointer hover:bg-slate-800"
                  >
                    + Añadir
                  </button>
                </div>

                {items.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    {items.map((it, idx) => {
                      const prod = productos.find(p => p.id === it.producto_id);
                      const sub = (prod?.precio_base || 0) * it.cantidad;
                      return (
                        <div key={idx} className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs">
                          <div>
                            <span className="font-bold">{it.cantidad}x {prod?.nombre}</span>
                            {it.personalizacion && <span className="text-slate-500 ml-2">({it.personalizacion})</span>}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold">S/ {sub.toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => setItems(prev => prev.filter((_, i) => i !== idx))}
                              className="text-rose-500 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex justify-end pt-1 text-sm font-black text-slate-900">
                      Total Pedido: S/ {totalCalculado.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    <CreditCard className="w-3 h-3 inline mr-1" />Método de Pago
                  </label>
                  <select
                    value={metodoPago}
                    onChange={(e) => setMetodoPago(e.target.value as MetodoPago)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="YAPE">Yape</option>
                    <option value="PLIN">Plin</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TARJETA">Tarjeta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Adelanto (S/)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.50"
                    value={montoAdelanto}
                    onChange={(e) => setMontoAdelanto(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    <Calendar className="w-3 h-3 inline mr-1" />Fecha Límite
                  </label>
                  <input
                    type="date"
                    value={fechaLimite}
                    onChange={(e) => setFechaLimite(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Modalidad Entrega</label>
                  <select
                    value={modalidadEntrega}
                    onChange={(e) => setModalidadEntrega(e.target.value as ModalidadEntrega)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="RECOJO_TIENDA">Recojo en Tienda (SMP)</option>
                    <option value="DELIVERY">Delivery Lima</option>
                    <option value="ENVIO_AGENCIA">Envío Agencia (Provincia)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Estado de Arte Inicial</label>
                  <select
                    value={estadoArteInicial}
                    onChange={(e) => setEstadoArteInicial(e.target.value as EstadoArte)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="SIN_ARTE">Sin Arte</option>
                    <option value="EN_REVISION">En Revisión</option>
                    <option value="APROBADO">Arte Aprobado</option>
                  </select>
                </div>
              </div>

              {modalidadEntrega !== 'RECOJO_TIENDA' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Dirección de Entrega</label>
                  <input
                    type="text"
                    value={direccionEntrega}
                    onChange={(e) => setDireccionEntrega(e.target.value)}
                    placeholder="Dirección exacta y referencia..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Notas de Personalización</label>
                <textarea
                  rows={2}
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Detalles del diseño, dedicatoria o empaque..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={cargandoAccion || items.length === 0}
                  className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black rounded-xl text-xs shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {cargandoAccion && <GoldSpinner size="xs" />}
                  Registrar Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
