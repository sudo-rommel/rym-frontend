/**
 * Cliente HTTP y Servicio de Integración con Backend FastAPI
 * Incluye fallback inteligente para pruebas frontend autónomas.
 */
import { Insumo, AlertaStock, MovimientoKardex, DashboardMetricas, Usuario, CrearInsumoDTO, Consulta, CrearConsultaDTO, Producto, ProductoInsumoItem, CrearProductoDTO, Cliente, CrearClienteDTO, Pedido, CrearPedidoDTO, EstadoArte, Comprobante, CrearComprobanteDTO } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// Insumos iniciales de demostración si el backend aún no está encendido
const DEMO_INSUMOS: Insumo[] = [
  {
    id: "22222222-2222-2222-2222-222222222201",
    codigo: "INS-TAZ-01",
    nombre: "Taza de Cerámica Blanca 11oz",
    unidad_medida: "UND",
    stock_actual: 25.0,
    stock_minimo: 10.0,
    costo_unitario: 4.50,
    descripcion: "Taza lisa para sublimación",
    esta_en_alerta: false,
    estado_alerta: "NORMAL",
    activo: true
  },
  {
    id: "22222222-2222-2222-2222-222222222202",
    codigo: "INS-TAZ-02",
    nombre: "Taza Mágica Negra 11oz",
    unidad_medida: "UND",
    stock_actual: 8.0,
    stock_minimo: 10.0,
    costo_unitario: 8.00,
    descripcion: "Taza sensible al calor",
    esta_en_alerta: true,
    estado_alerta: "ALERTA_AMARILLO",
    activo: true
  },
  {
    id: "22222222-2222-2222-2222-222222222206",
    codigo: "INS-POL-01",
    nombre: "Polo Algodón 20/1 Blanco Talla M",
    unidad_medida: "UND",
    stock_actual: 3.0,
    stock_minimo: 6.0,
    costo_unitario: 12.00,
    descripcion: "Prenda base estampada",
    esta_en_alerta: true,
    estado_alerta: "CRITICO_ROJO",
    activo: true
  }
];

// Consultas iniciales de demostración
const DEMO_CONSULTAS: Consulta[] = [
  {
    id: "44444444-4444-4444-4444-444444444401",
    canal: "WHATSAPP",
    remitente_nombre: "Lucero Falcon",
    remitente_contacto: "+51944556677",
    mensaje: "Hola, buenas tardes, quisiera cotizar 3 tazas mágicas para aniversario con fotos familiares.",
    estado: "PENDIENTE",
    fecha_recepcion: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "44444444-4444-4444-4444-444444444402",
    canal: "FACEBOOK",
    remitente_nombre: "Marcos Benitez",
    remitente_contacto: "fb.me/mbenitez99",
    mensaje: "Buenas, hacen envíos a San Martín de Porres hoy mismo si pido una taza blanca?",
    estado: "PENDIENTE",
    fecha_recepcion: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: "44444444-4444-4444-4444-444444444403",
    canal: "TIKTOK",
    remitente_nombre: "kary_crafts",
    remitente_contacto: "@kary_crafts",
    mensaje: "Hola vi su video en TikTok del polo con foto de perrito, cuánto demora la entrega?",
    estado: "ATENDIDA",
    fecha_recepcion: new Date(Date.now() - 3600000 * 24).toISOString(),
    fecha_atencion: new Date(Date.now() - 3600000 * 20).toISOString()
  }
];

// Productos y recetas iniciales de demostración
const DEMO_PRODUCTOS: Producto[] = [
  {
    id: "33333333-3333-3333-3333-333333333301",
    codigo: "PROD-TAZ-01",
    nombre: "Taza Mágica Personalizada 11oz",
    descripcion: "Taza de cerámica que revela diseño con calor",
    categoria: "SUBLIMADOS",
    precio_base: 22.00,
    tiempo_estimado_horas: 24,
    activo: true,
    costo_insumos_total: 9.20,
    margen_estimado: 12.80,
    receta: [
      {
        id: "pi-001",
        insumo_id: "22222222-2222-2222-2222-222222222202",
        insumo_codigo: "INS-TAZ-02",
        insumo_nombre: "Taza Mágica Negra 11oz",
        unidad_medida: "UND",
        costo_unitario: 8.00,
        cantidad_requerida: 1.0
      },
      {
        id: "pi-002",
        insumo_id: "22222222-2222-2222-2222-222222222205",
        insumo_codigo: "INS-CAJ-01",
        insumo_nombre: "Caja Cartón Microcorrugado Taza",
        unidad_medida: "UND",
        costo_unitario: 1.20,
        cantidad_requerida: 1.0
      }
    ]
  },
  {
    id: "33333333-3333-3333-3333-333333333302",
    codigo: "PROD-POL-01",
    nombre: "Polo Estampado Algodón 20/1",
    descripcion: "Prenda personalizada con vinil o transfer DTF",
    categoria: "PRENDAS",
    precio_base: 35.00,
    tiempo_estimado_horas: 48,
    activo: true,
    costo_insumos_total: 12.00,
    margen_estimado: 23.00,
    receta: [
      {
        id: "pi-003",
        insumo_id: "22222222-2222-2222-2222-222222222206",
        insumo_codigo: "INS-POL-01",
        insumo_nombre: "Polo Algodón 20/1 Blanco Talla M",
        unidad_medida: "UND",
        costo_unitario: 12.00,
        cantidad_requerida: 1.0
      }
    ]
  }
];

const DEMO_CLIENTES: Cliente[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    tipo_documento: "DNI",
    numero_documento: "72849102",
    nombres: "Rommel Eduardo",
    apellidos: "Navarro Domínguez",
    nombre_completo: "Rommel Eduardo Navarro Domínguez",
    telefono: "987654321",
    email: "rommel.navarro@gmail.com",
    direccion: "Av. Perú 2450, San Martín de Porres, Lima",
    canal_frecuente: "WHATSAPP",
    created_at: new Date().toISOString()
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    tipo_documento: "DNI",
    numero_documento: "45678912",
    nombres: "María Elena",
    apellidos: "Vásquez Cornejo",
    nombre_completo: "María Elena Vásquez Cornejo",
    telefono: "912345678",
    email: "maria.vasquez@outlook.com",
    direccion: "Jr. Las Gardenias 123, Los Olivos, Lima",
    canal_frecuente: "WHATSAPP",
    created_at: new Date().toISOString()
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    tipo_documento: "RUC",
    numero_documento: "20601234567",
    nombres: "Inversiones & Eventos Perú S.A.C.",
    apellidos: "",
    nombre_completo: "Inversiones & Eventos Perú S.A.C.",
    telefono: "998877665",
    email: "contacto@eventosperu.pe",
    direccion: "Av. Universitaria 3450, San Martín de Porres, Lima",
    canal_frecuente: "WHATSAPP",
    created_at: new Date().toISOString()
  }
];

const DEMO_PEDIDOS: Pedido[] = [
  {
    id: "55555555-5555-5555-5555-555555555501",
    codigo_pedido: "PED-2026-0001",
    cliente_id: "11111111-1111-1111-1111-111111111101",
    cliente_nombre: "Rommel Eduardo Navarro Domínguez",
    cliente_documento: "72849102",
    cliente_telefono: "987654321",
    canal_origen: "WHATSAPP",
    estado: "EN_DISENO",
    estado_arte: "APROBADO",
    arte_final_url: "https://placehold.co/600x400/0A0A0C/D4AF37?text=Arte+Taza+Aniversario",
    pago_confirmado: true,
    metodo_pago: "YAPE",
    monto_adelanto: 25.00,
    monto_total: 50.00,
    saldo_pendiente: 25.00,
    fecha_limite_entrega: new Date(Date.now() + 2 * 86400000).toISOString(),
    modalidad_entrega: "RECOJO_TIENDA",
    notas: "2 tazas blancas personalizadas con foto familiar y texto dorado.",
    created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    detalles: [
      {
        id: "dp-001",
        producto_id: "33333333-3333-3333-3333-333333333301",
        producto_codigo: "PROD-TAZ-01",
        producto_nombre: "Taza Personalizada Clásica 11oz",
        cantidad: 2,
        precio_unitario: 25.00,
        subtotal: 50.00,
        especificaciones_personalizacion: { color: "Blanco", texto: "Feliz Aniversario" }
      }
    ]
  },
  {
    id: "55555555-5555-5555-5555-555555555502",
    codigo_pedido: "PED-2026-0002",
    cliente_id: "11111111-1111-1111-1111-111111111102",
    cliente_nombre: "María Elena Vásquez Cornejo",
    cliente_documento: "45678912",
    cliente_telefono: "912345678",
    canal_origen: "FACEBOOK",
    estado: "RECIBIDO",
    estado_arte: "EN_REVISION",
    pago_confirmado: true,
    metodo_pago: "PLIN",
    monto_adelanto: 20.00,
    monto_total: 35.00,
    saldo_pendiente: 15.00,
    fecha_limite_entrega: new Date(Date.now() + 3 * 86400000).toISOString(),
    modalidad_entrega: "DELIVERY",
    direccion_entrega: "Jr. Las Gardenias 123, Los Olivos",
    notas: "Polo talla M con diseño de mascota.",
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    detalles: [
      {
        id: "dp-002",
        producto_id: "33333333-3333-3333-3333-333333333302",
        producto_codigo: "PROD-POL-01",
        producto_nombre: "Polo Estampado Algodón 20/1",
        cantidad: 1,
        precio_unitario: 35.00,
        subtotal: 35.00,
        especificaciones_personalizacion: { talla: "M", color: "Blanco" }
      }
    ]
  },
  {
    id: "55555555-5555-5555-5555-555555555503",
    codigo_pedido: "PED-2026-0003",
    cliente_id: "11111111-1111-1111-1111-111111111103",
    cliente_nombre: "Inversiones & Eventos Perú S.A.C.",
    cliente_documento: "20601234567",
    cliente_telefono: "998877665",
    canal_origen: "WHATSAPP",
    estado: "ENTREGADO",
    estado_arte: "APROBADO",
    pago_confirmado: true,
    metodo_pago: "TRANSFERENCIA",
    monto_adelanto: 250.00,
    monto_total: 250.00,
    saldo_pendiente: 0.00,
    fecha_limite_entrega: new Date(Date.now() - 86400000).toISOString(),
    fecha_produccion: new Date(Date.now() - 2 * 86400000).toISOString(),
    fecha_entrega: new Date(Date.now() - 86400000).toISOString(),
    modalidad_entrega: "RECOJO_TIENDA",
    notas: "10 tazas corporativas con logo de empresa.",
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    detalles: [
      {
        id: "dp-003",
        producto_id: "33333333-3333-3333-3333-333333333301",
        producto_codigo: "PROD-TAZ-01",
        producto_nombre: "Taza Personalizada Clásica 11oz",
        cantidad: 10,
        precio_unitario: 25.00,
        subtotal: 250.00,
        especificaciones_personalizacion: { logo: "Corporativo" }
      }
    ]
  }
];

const DEMO_COMPROBANTES: Comprobante[] = [
  {
    id: "66666666-6666-6666-6666-666666666601",
    pedido_id: "55555555-5555-5555-5555-555555555503",
    codigo_pedido: "PED-2026-0003",
    tipo_comprobante: "FACTURA",
    serie: "F001",
    correlativo: 1,
    numero_completo: "F001-000001",
    cliente_tipo_documento: "RUC",
    cliente_numero_documento: "20601234567",
    cliente_razon_social: "Inversiones & Eventos Perú S.A.C.",
    cliente_direccion: "Av. Universitaria 3450, San Martín de Porres, Lima",
    fecha_emision: new Date(Date.now() - 86400000).toISOString(),
    subtotal: 211.86,
    igv: 38.14,
    total: 250.00,
    estado_sunat: "ACEPTADO",
    hash_cpe: "A94F8C2109B3E114D2A77C5012EA",
    respuesta_sunat: "La Factura F001-000001 ha sido aceptada por SUNAT (Simulación OSE).",
    detalles: [
      {
        id: "dc-001",
        descripcion: "Taza Personalizada Clásica 11oz",
        cantidad: 10,
        valor_unitario: 21.19,
        precio_unitario: 25.00,
        subtotal: 211.86,
        igv: 38.14,
        total: 250.00
      }
    ]
  }
];

export const apiService = {
  // Insumos y Kardex (CU06, CU07)
  async getInsumos(): Promise<Insumo[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/kardex/insumos`);
      if (res.ok) return await res.json();
    } catch {
      // Backend offline: usar datos demo
    }
    return DEMO_INSUMOS;
  },

  async crearInsumo(data: CrearInsumoDTO): Promise<Insumo> {
    try {
      const res = await fetch(`${API_BASE_URL}/kardex/insumos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback local
    }

    // Autogeneración de código en frontend si backend no responde
    const palabras = data.nombre.replace(/[^a-zA-Z0-9\s]/g, '').toUpperCase().split(/\s+/).filter(w => w.length >= 3);
    const prefix = palabras.length > 0 ? palabras[0].substring(0, 3) : 'GEN';
    const existentes = DEMO_INSUMOS.filter(i => i.codigo.startsWith(`INS-${prefix}-`));
    const nextNum = existentes.length + 1;
    const codigoFinal = data.codigo?.trim() || `INS-${prefix}-${String(nextNum).padStart(2, '0')}`;

    const stockInicial = Number(data.stock_inicial || 0);
    const stockMinimo = Number(data.stock_minimo || 5);
    const estadoAlerta = stockInicial === 0
      ? 'CRITICO_AGOTADO'
      : (stockInicial <= stockMinimo / 2 ? 'CRITICO_ROJO' : (stockInicial <= stockMinimo ? 'ALERTA_AMARILLO' : 'NORMAL'));

    const nuevo: Insumo = {
      id: `demo-${Date.now()}`,
      codigo: codigoFinal,
      nombre: data.nombre.trim(),
      unidad_medida: data.unidad_medida,
      stock_actual: stockInicial,
      stock_minimo: stockMinimo,
      costo_unitario: Number(data.costo_unitario || 0),
      descripcion: data.descripcion,
      esta_en_alerta: stockInicial <= stockMinimo,
      estado_alerta: estadoAlerta,
      activo: true,
      created_at: new Date().toISOString()
    };
    DEMO_INSUMOS.push(nuevo);
    return nuevo;
  },

  async eliminarInsumo(insumoId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/kardex/insumos/${insumoId}`, {
        method: 'DELETE'
      });
      if (res.ok) return true;
    } catch {
      // Fallback
    }

    const idx = DEMO_INSUMOS.findIndex(i => i.id === insumoId);
    if (idx !== -1) {
      DEMO_INSUMOS.splice(idx, 1);
      return true;
    }
    return false;
  },

  async getAlertas(): Promise<AlertaStock[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/kardex/alertas`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_INSUMOS
      .filter(i => i.esta_en_alerta)
      .map(i => ({
        id: i.id,
        codigo: i.codigo,
        nombre: i.nombre,
        unidad_medida: i.unidad_medida,
        stock_actual: i.stock_actual,
        stock_minimo: i.stock_minimo,
        estado_alerta: i.estado_alerta,
        mensaje: i.estado_alerta === 'CRITICO_ROJO'
          ? `¡CRÍTICO! Saldo (${i.stock_actual}) por debajo del 50% del stock mínimo.`
          : `Alerta: Saldo (${i.stock_actual}) llegó al stock mínimo (${i.stock_minimo}).`
      }));
  },

  async registrarMovimiento(data: {
    insumo_id: string;
    tipo_movimiento: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    motivo: string;
    cantidad: number;
    observaciones?: string;
  }): Promise<MovimientoKardex> {
    const res = await fetch(`${API_BASE_URL}/kardex/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Error al registrar movimiento' }));
      throw new Error(err.detail || 'Error en kardex');
    }
    return await res.json();
  },

  async getMetricasDashboard(): Promise<DashboardMetricas> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/dashboard/metricas`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback dinámico calculado sobre datos locales
    }

    const pendientes = DEMO_PEDIDOS.filter(p => p.estado === 'RECIBIDO' || p.estado === 'EN_DISENO').length;
    const enProd = DEMO_PEDIDOS.filter(p => p.estado === 'EN_PRODUCCION').length;
    const listos = DEMO_PEDIDOS.filter(p => p.estado === 'PRODUCIDO').length;
    const alertas = DEMO_INSUMOS.filter(i => i.stock_actual <= i.stock_minimo).length;
    const ventas = DEMO_PEDIDOS.filter(p => p.estado !== 'CANCELADO').reduce((acc, p) => acc + p.monto_total, 0);

    return {
      pedidos_pendientes: pendientes,
      pedidos_en_produccion: enProd,
      pedidos_listos_entrega: listos,
      total_alertas_stock: alertas,
      consultas_pendientes: 2,
      total_ventas_mes: round2(ventas)
    };
  },

  // Autenticación (ModSeguridad)
  async login(correo: string, password: string): Promise<{ access_token: string; usuario: Usuario }> {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Backend offline: fallback a usuarios mock por rol
    }

    // Fallback de usuarios oficiales para demostración
    const rolMap: Record<string, { nombre: string; rol: any }> = {
      'admin@rympersonaliza.pe': { nombre: 'Rommel Navarro (Admin)', rol: 'ADMINISTRADOR' },
      'marketing@rympersonaliza.pe': { nombre: 'Valeria Rios (Marketing)', rol: 'MARKETING' },
      'diseno@rympersonaliza.pe': { nombre: 'Carlos Mendez (Diseñador)', rol: 'DISENADOR' },
      'produccion@rympersonaliza.pe': { nombre: 'Jorge Lopez (Operador)', rol: 'OPERADOR' }
    };

    const userMock = rolMap[correo.toLowerCase()] || {
      nombre: 'Usuario Demostración',
      rol: 'ADMINISTRADOR'
    };

    return {
      access_token: 'demo-jwt-token-rym',
      usuario: {
        id: '00000000-0000-0000-0000-000000000001',
        nombre: userMock.nombre,
        correo: correo,
        rol: userMock.rol,
        activo: true
      }
    };
  },

  // Consultas Multicanal (CU01)
  async getConsultas(canal?: string, estado?: string): Promise<Consulta[]> {
    try {
      const params = new URLSearchParams();
      if (canal && canal !== 'TODOS') params.append('canal', canal);
      if (estado && estado !== 'TODOS') params.append('estado', estado);
      const url = `${API_BASE_URL}/consultas${params.toString() ? '?' + params.toString() : ''}`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    let resultado = [...DEMO_CONSULTAS];
    if (canal && canal !== 'TODOS') {
      resultado = resultado.filter(c => c.canal.toUpperCase() === canal.toUpperCase());
    }
    if (estado && estado !== 'TODOS') {
      resultado = resultado.filter(c => c.estado.toUpperCase() === estado.toUpperCase());
    }
    return resultado;
  },

  async crearConsulta(data: CrearConsultaDTO): Promise<Consulta> {
    try {
      const res = await fetch(`${API_BASE_URL}/consultas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const nueva: Consulta = {
      id: `cons-${Date.now()}`,
      canal: data.canal,
      remitente_nombre: data.remitente_nombre.trim(),
      remitente_contacto: data.remitente_contacto.trim(),
      mensaje: data.mensaje.trim(),
      estado: 'PENDIENTE',
      cliente_id: data.cliente_id,
      fecha_recepcion: new Date().toISOString(),
      created_at: new Date().toISOString()
    };
    DEMO_CONSULTAS.unshift(nueva);
    return nueva;
  },

  async actualizarEstadoConsulta(id: string, nuevoEstado: 'PENDIENTE' | 'ATENDIDA' | 'CANCELADA'): Promise<Consulta> {
    try {
      const res = await fetch(`${API_BASE_URL}/consultas/${id}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const c = DEMO_CONSULTAS.find(item => item.id === id);
    if (c) {
      c.estado = nuevoEstado;
      if (nuevoEstado === 'ATENDIDA') {
        c.fecha_atencion = new Date().toISOString();
      }
      return c;
    }
    throw new Error('Consulta no encontrada');
  },

  async convertirConsultaAPedido(id: string): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/consultas/${id}/convertir`, {
        method: 'POST'
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const c = DEMO_CONSULTAS.find(item => item.id === id);
    if (c) {
      c.estado = 'ATENDIDA';
      c.fecha_atencion = new Date().toISOString();
      return {
        mensaje: 'Consulta convertida a pedido con éxito',
        consulta_id: c.id,
        cliente_sugerido: {
          nombres: c.remitente_nombre,
          telefono: c.remitente_contacto,
          canal_contacto: c.canal
        },
        detalle_pedido_sugerido: {
          canal_origen: c.canal,
          notas: `Pedido generado desde consulta: ${c.mensaje}`
        }
      };
    }
    throw new Error('Consulta no encontrada');
  },

  // Catálogo de Productos y Recetas (Fase 2)
  async getProductos(categoria?: string): Promise<Producto[]> {
    try {
      const params = new URLSearchParams();
      if (categoria && categoria !== 'TODOS') params.append('categoria', categoria);
      const url = `${API_BASE_URL}/productos${params.toString() ? '?' + params.toString() : ''}`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    let resultado = DEMO_PRODUCTOS.filter(p => p.activo !== false);
    if (categoria && categoria !== 'TODOS') {
      resultado = resultado.filter(p => p.categoria.toUpperCase() === categoria.toUpperCase());
    }
    return resultado;
  },

  async crearProducto(data: CrearProductoDTO): Promise<Producto> {
    try {
      const res = await fetch(`${API_BASE_URL}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    // Autogeneración en frontend si backend no responde
    const palabras = data.nombre.replace(/[^a-zA-Z0-9\s]/g, '').toUpperCase().split(/\s+/).filter(w => w.length >= 3);
    const prefix = palabras.length > 0 ? palabras[0].substring(0, 3) : 'GEN';
    const existentes = DEMO_PRODUCTOS.filter(p => p.codigo.startsWith(`PROD-${prefix}-`));
    const nextNum = existentes.length + 1;
    const codigoFinal = data.codigo?.trim() || `PROD-${prefix}-${String(nextNum).padStart(2, '0')}`;

    // Mapear insumos en la receta
    const recetaMapeada: ProductoInsumoItem[] = data.receta.map((r, idx) => {
      const insumo = DEMO_INSUMOS.find(i => i.id === r.insumo_id);
      return {
        id: `pi-${Date.now()}-${idx}`,
        insumo_id: r.insumo_id,
        insumo_codigo: insumo?.codigo || 'INS-GEN',
        insumo_nombre: insumo?.nombre || 'Insumo',
        unidad_medida: insumo?.unidad_medida || 'UND',
        costo_unitario: insumo?.costo_unitario || 0.0,
        cantidad_requerida: Number(r.cantidad_requerida)
      };
    });

    const costoInsumos = recetaMapeada.reduce((acc, it) => acc + (it.costo_unitario || 0) * it.cantidad_requerida, 0);

    const nuevo: Producto = {
      id: `prod-${Date.now()}`,
      codigo: codigoFinal,
      nombre: data.nombre.trim(),
      descripcion: data.descripcion?.trim(),
      categoria: data.categoria.toUpperCase(),
      precio_base: Number(data.precio_base),
      tiempo_estimado_horas: Number(data.tiempo_estimado_horas || 24),
      imagen_url: data.imagen_url,
      activo: true,
      receta: recetaMapeada,
      costo_insumos_total: round2(costoInsumos),
      margen_estimado: round2(Number(data.precio_base) - costoInsumos),
      created_at: new Date().toISOString()
    };
    DEMO_PRODUCTOS.push(nuevo);
    return nuevo;
  },

  async actualizarRecetaProducto(id: string, items: { insumo_id: string; cantidad_requerida: number }[]): Promise<Producto> {
    try {
      const res = await fetch(`${API_BASE_URL}/productos/${id}/receta`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const p = DEMO_PRODUCTOS.find(prod => prod.id === id);
    if (p) {
      p.receta = items.map((r, idx) => {
        const insumo = DEMO_INSUMOS.find(i => i.id === r.insumo_id);
        return {
          id: `pi-${Date.now()}-${idx}`,
          insumo_id: r.insumo_id,
          insumo_codigo: insumo?.codigo || 'INS-GEN',
          insumo_nombre: insumo?.nombre || 'Insumo',
          unidad_medida: insumo?.unidad_medida || 'UND',
          costo_unitario: insumo?.costo_unitario || 0.0,
          cantidad_requerida: Number(r.cantidad_requerida)
        };
      });
      const costo = p.receta.reduce((acc, it) => acc + (it.costo_unitario || 0) * it.cantidad_requerida, 0);
      p.costo_insumos_total = round2(costo);
      p.margen_estimado = round2(p.precio_base - costo);
      return p;
    }
    throw new Error('Producto no encontrado');
  },

  async eliminarProducto(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/productos/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return true;
    } catch {
      // Fallback
    }

    const idx = DEMO_PRODUCTOS.findIndex(p => p.id === id);
    if (idx !== -1) {
      DEMO_PRODUCTOS.splice(idx, 1);
      return true;
    }
    return false;
  },

  // Directorio de Clientes (Fase 2)
  async getClientes(busqueda?: string): Promise<Cliente[]> {
    try {
      const url = new URL(`${API_BASE_URL}/clientes`);
      if (busqueda && busqueda.trim()) url.searchParams.set('q', busqueda.trim());
      const res = await fetch(url.toString());
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    if (!busqueda || !busqueda.trim()) return DEMO_CLIENTES;
    const q = busqueda.trim().toLowerCase();
    return DEMO_CLIENTES.filter(c =>
      c.numero_documento.toLowerCase().includes(q) ||
      c.nombres.toLowerCase().includes(q) ||
      (c.apellidos && c.apellidos.toLowerCase().includes(q)) ||
      c.telefono.toLowerCase().includes(q)
    );
  },

  async getClientePorDocumento(tipo: string, numero: string): Promise<Cliente | null> {
    try {
      const url = new URL(`${API_BASE_URL}/clientes/buscar/documento`);
      url.searchParams.set('tipo', tipo);
      url.searchParams.set('numero', numero);
      const res = await fetch(url.toString());
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const c = DEMO_CLIENTES.find(cli => cli.tipo_documento.toUpperCase() === tipo.toUpperCase() && cli.numero_documento === numero.trim());
    return c || null;
  },

  async crearCliente(data: CrearClienteDTO): Promise<Cliente> {
    try {
      const res = await fetch(`${API_BASE_URL}/clientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const nombreCompleto = data.apellidos && data.apellidos.trim()
      ? `${data.nombres.trim()} ${data.apellidos.trim()}`
      : data.nombres.trim();

    const nuevo: Cliente = {
      id: `cli-${Date.now()}`,
      tipo_documento: data.tipo_documento,
      numero_documento: data.numero_documento.trim(),
      nombres: data.nombres.trim(),
      apellidos: data.apellidos?.trim() || '',
      nombre_completo: nombreCompleto,
      telefono: data.telefono.trim(),
      email: data.email?.trim() || undefined,
      direccion: data.direccion?.trim() || undefined,
      canal_frecuente: data.canal_frecuente || 'WHATSAPP',
      created_at: new Date().toISOString()
    };
    DEMO_CLIENTES.unshift(nuevo);
    return nuevo;
  },

  async actualizarCliente(id: string, data: Partial<CrearClienteDTO>): Promise<Cliente> {
    try {
      const res = await fetch(`${API_BASE_URL}/clientes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const c = DEMO_CLIENTES.find(cli => cli.id === id);
    if (c) {
      if (data.nombres) c.nombres = data.nombres;
      if (data.apellidos !== undefined) c.apellidos = data.apellidos;
      if (data.telefono) c.telefono = data.telefono;
      if (data.email !== undefined) c.email = data.email;
      if (data.direccion !== undefined) c.direccion = data.direccion;
      if (data.canal_frecuente) c.canal_frecuente = data.canal_frecuente;
      c.nombre_completo = c.apellidos ? `${c.nombres} ${c.apellidos}` : c.nombres;
      return c;
    }
    throw new Error('Cliente no encontrado');
  },

  async eliminarCliente(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/clientes/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return true;
    } catch {
      // Fallback
    }

    const idx = DEMO_CLIENTES.findIndex(c => c.id === id);
    if (idx !== -1) {
      DEMO_CLIENTES.splice(idx, 1);
      return true;
    }
    return false;
  },

  // Pedidos y Producción (Fase 3: CU02 - CU05)
  async getPedidos(estado?: string): Promise<Pedido[]> {
    try {
      const url = new URL(`${API_BASE_URL}/pedidos`);
      if (estado && estado !== 'TODOS') url.searchParams.set('estado', estado);
      const token = localStorage.getItem('rym_token');
      const res = await fetch(url.toString(), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    if (!estado || estado === 'TODOS') return [...DEMO_PEDIDOS];
    return DEMO_PEDIDOS.filter(p => p.estado === estado);
  },

  async crearPedido(data: CrearPedidoDTO): Promise<Pedido> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json();
        throw new Error(err.detail || 'Error al crear pedido');
      }
    } catch (e: any) {
      if (e?.message && !e.message.includes('Failed to fetch')) throw e;
    }

    const cliente = DEMO_CLIENTES.find(c => c.id === data.cliente_id);
    let total = 0;
    const detalles = data.detalles.map((d, idx) => {
      const prod = DEMO_PRODUCTOS.find(p => p.id === d.producto_id);
      const precio = d.precio_unitario ?? prod?.precio_base ?? 0;
      const subtotal = round2(precio * d.cantidad);
      total += subtotal;
      return {
        id: `dp-${Date.now()}-${idx}`,
        producto_id: d.producto_id,
        producto_codigo: prod?.codigo || 'PROD-GEN',
        producto_nombre: prod?.nombre || 'Producto Personalizado',
        cantidad: d.cantidad,
        precio_unitario: precio,
        subtotal,
        especificaciones_personalizacion: d.especificaciones_personalizacion || {}
      };
    });

    const num = DEMO_PEDIDOS.length + 1;
    const nuevo: Pedido = {
      id: `ped-${Date.now()}`,
      codigo_pedido: `PED-2026-${String(num).padStart(4, '0')}`,
      cliente_id: data.cliente_id,
      cliente_nombre: cliente?.nombre_completo || 'Cliente Registrado',
      cliente_documento: cliente?.numero_documento,
      cliente_telefono: cliente?.telefono,
      canal_origen: data.canal_origen,
      estado: 'RECIBIDO',
      estado_arte: data.estado_arte,
      arte_final_url: data.arte_final_url,
      pago_confirmado: data.pago_confirmado,
      metodo_pago: data.metodo_pago,
      monto_adelanto: data.monto_adelanto,
      monto_total: round2(total),
      saldo_pendiente: round2(Math.max(0, total - data.monto_adelanto)),
      fecha_limite_entrega: data.fecha_limite_entrega,
      modalidad_entrega: data.modalidad_entrega,
      direccion_entrega: data.direccion_entrega,
      notas: data.notas,
      created_at: new Date().toISOString(),
      detalles
    };
    DEMO_PEDIDOS.unshift(nuevo);
    return nuevo;
  },

  async actualizarArtePedido(id: string, estado_arte: EstadoArte, arte_final_url?: string): Promise<Pedido> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/pedidos/${id}/arte`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ estado_arte, arte_final_url })
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const p = DEMO_PEDIDOS.find(ped => ped.id === id);
    if (!p) throw new Error('Pedido no encontrado');
    p.estado_arte = estado_arte;
    if (arte_final_url) p.arte_final_url = arte_final_url;
    if (p.estado === 'RECIBIDO' && (estado_arte === 'EN_REVISION' || estado_arte === 'APROBADO')) {
      p.estado = 'EN_DISENO';
    }
    return { ...p };
  },

  async getColaProduccion(): Promise<Pedido[]> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/produccion/cola`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return DEMO_PEDIDOS.filter(p => ['RECIBIDO', 'EN_DISENO', 'EN_PRODUCCION', 'PRODUCIDO'].includes(p.estado));
  },

  async iniciarProduccion(pedidoId: string): Promise<{ mensaje: string; insumos_descontados: number; pedido: Pedido }> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/produccion/${pedidoId}/iniciar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json();
        throw new Error(err.detail || 'No se pudo iniciar producción');
      }
    } catch (e: any) {
      if (e?.message && !e.message.includes('Failed to fetch')) throw e;
    }

    const p = DEMO_PEDIDOS.find(ped => ped.id === pedidoId);
    if (!p) throw new Error('Pedido no encontrado');
    if (p.estado_arte !== 'APROBADO') {
      throw new Error(`El arte del pedido ${p.codigo_pedido} debe estar APROBADO antes de iniciar producción.`);
    }

    // Calcular consumo y validar stock en DEMO_INSUMOS (PU-01 / PU-02)
    const consumo: Record<string, number> = {};
    for (const det of p.detalles) {
      const prod = DEMO_PRODUCTOS.find(pr => pr.id === det.producto_id);
      if (prod?.receta) {
        for (const r of prod.receta) {
          consumo[r.insumo_id] = (consumo[r.insumo_id] || 0) + r.cantidad_requerida * det.cantidad;
        }
      }
    }

    for (const [insumoId, cant] of Object.entries(consumo)) {
      const insumo = DEMO_INSUMOS.find(i => i.id === insumoId);
      if (insumo && insumo.stock_actual < cant) {
        throw new Error(`Stock insuficiente para '${insumo.nombre}'. Saldo actual: ${insumo.stock_actual}, Requerido: ${cant}`);
      }
    }

    let movs = 0;
    for (const [insumoId, cant] of Object.entries(consumo)) {
      const insumo = DEMO_INSUMOS.find(i => i.id === insumoId);
      if (insumo) {
        insumo.stock_actual = round2(insumo.stock_actual - cant);
        insumo.esta_en_alerta = insumo.stock_actual <= insumo.stock_minimo;
        insumo.estado_alerta = insumo.stock_actual === 0
          ? 'CRITICO_AGOTADO'
          : (insumo.stock_actual <= insumo.stock_minimo / 2 ? 'CRITICO_ROJO' : (insumo.stock_actual <= insumo.stock_minimo ? 'ALERTA_AMARILLO' : 'NORMAL'));
        movs++;
      }
    }

    p.estado = 'EN_PRODUCCION';
    p.fecha_produccion = new Date().toISOString();
    return {
      mensaje: `Producción iniciada para ${p.codigo_pedido}. Kardex descontado (${movs} insumos).`,
      insumos_descontados: movs,
      pedido: { ...p }
    };
  },

  async finalizarProduccion(pedidoId: string): Promise<Pedido> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/produccion/${pedidoId}/finalizar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const p = DEMO_PEDIDOS.find(ped => ped.id === pedidoId);
    if (!p) throw new Error('Pedido no encontrado');
    p.estado = 'PRODUCIDO';
    return { ...p };
  },

  async entregarPedido(pedidoId: string): Promise<Pedido> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/produccion/${pedidoId}/entregar`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const p = DEMO_PEDIDOS.find(ped => ped.id === pedidoId);
    if (!p) throw new Error('Pedido no encontrado');
    p.estado = 'ENTREGADO';
    p.fecha_entrega = new Date().toISOString();
    return { ...p };
  },

  // Facturación Electrónica SUNAT (Fase 4: CU08, CU09)
  async getComprobantes(tipo?: string): Promise<Comprobante[]> {
    try {
      const url = new URL(`${API_BASE_URL}/comprobantes`);
      if (tipo && tipo !== 'TODOS') url.searchParams.set('tipo', tipo);
      const token = localStorage.getItem('rym_token');
      const res = await fetch(url.toString(), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    if (!tipo || tipo === 'TODOS') return [...DEMO_COMPROBANTES];
    return DEMO_COMPROBANTES.filter(c => c.tipo_comprobante === tipo);
  },

  async emitirComprobante(data: CrearComprobanteDTO): Promise<Comprobante> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/comprobantes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json();
        throw new Error(err.detail || 'Error de validación SUNAT');
      }
    } catch (e: any) {
      if (e?.message && !e.message.includes('Failed to fetch')) throw e;
    }

    const pedido = DEMO_PEDIDOS.find(p => p.id === data.pedido_id);
    if (!pedido) throw new Error('Pedido no encontrado');

    const serie = data.tipo_comprobante === 'FACTURA' ? 'F001' : 'B001';
    const existentes = DEMO_COMPROBANTES.filter(c => c.serie === serie);
    const correlativo = existentes.length + 1;
    const numero_completo = `${serie}-${String(correlativo).padStart(6, '0')}`;
    const total = round2(pedido.monto_total);
    const subtotal = round2(total / 1.18);
    const igv = round2(total - subtotal);

    const nuevo: Comprobante = {
      id: `comp-${Date.now()}`,
      pedido_id: pedido.id,
      codigo_pedido: pedido.codigo_pedido,
      tipo_comprobante: data.tipo_comprobante,
      serie,
      correlativo,
      numero_completo,
      cliente_tipo_documento: data.cliente_tipo_documento,
      cliente_numero_documento: data.cliente_numero_documento,
      cliente_razon_social: data.cliente_razon_social,
      cliente_direccion: data.cliente_direccion,
      fecha_emision: new Date().toISOString(),
      subtotal,
      igv,
      total,
      estado_sunat: 'ACEPTADO',
      hash_cpe: `OSE${Date.now().toString(16).toUpperCase()}CPE`,
      respuesta_sunat: `Comprobante ${numero_completo} aceptado por SUNAT (Simulación OSE).`,
      detalles: pedido.detalles.map((d, idx) => {
        const dSub = round2(d.subtotal / 1.18);
        return {
          id: `dc-${Date.now()}-${idx}`,
          descripcion: d.producto_nombre || 'Artículo personalizado',
          cantidad: d.cantidad,
          valor_unitario: round2(d.precio_unitario / 1.18),
          precio_unitario: d.precio_unitario,
          subtotal: dSub,
          igv: round2(d.subtotal - dSub),
          total: d.subtotal
        };
      })
    };
    DEMO_COMPROBANTES.unshift(nuevo);
    return nuevo;
  },

  async anularComprobante(id: string): Promise<Comprobante> {
    try {
      const token = localStorage.getItem('rym_token');
      const res = await fetch(`${API_BASE_URL}/comprobantes/${id}/anular`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const c = DEMO_COMPROBANTES.find(comp => comp.id === id);
    if (!c) throw new Error('Comprobante no encontrado');
    c.estado_sunat = 'ANULADO';
    c.respuesta_sunat = 'Comprobante anulado por el usuario.';
    return { ...c };
  }
};

function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
