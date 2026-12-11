/**
 * Interfaces TypeScript de Dominio - R&M Personaliza
 * Alineadas 1:1 con los esquemas Pydantic del Backend FastAPI
 */

export type RolUsuario = 'ADMINISTRADOR' | 'MARKETING' | 'DISENADOR' | 'OPERADOR';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
  created_at?: string;
}

export type EstadoAlerta = 'NORMAL' | 'ALERTA_AMARILLO' | 'CRITICO_ROJO' | 'CRITICO_AGOTADO';

export interface Insumo {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  unidad_medida: string;
  stock_actual: number;
  stock_minimo: number;
  costo_unitario: number;
  esta_en_alerta: boolean;
  estado_alerta: EstadoAlerta;
  activo: boolean;
  created_at?: string;
}

export interface CrearInsumoDTO {
  codigo?: string;
  nombre: string;
  descripcion?: string;
  unidad_medida: string;
  stock_inicial: number;
  stock_minimo: number;
  costo_unitario: number;
}

export interface AlertaStock {
  id: string;
  codigo: string;
  nombre: string;
  unidad_medida: string;
  stock_actual: number;
  stock_minimo: number;
  estado_alerta: EstadoAlerta;
  mensaje: string;
}

export interface MovimientoKardex {
  id: string;
  insumo_id: string;
  tipo_movimiento: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
  motivo: 'COMPRA' | 'PRODUCCION_PEDIDO' | 'AJUSTE_INVENTARIO' | 'MERMA' | 'INVENTARIO_INICIAL';
  cantidad: number;
  saldo_anterior: number;
  saldo_posterior: number;
  pedido_id?: string;
  observaciones?: string;
  fecha?: string;
}

export interface DashboardMetricas {
  pedidos_pendientes: number;
  pedidos_en_produccion: number;
  pedidos_listos_entrega: number;
  total_alertas_stock: number;
  consultas_pendientes: number;
  total_ventas_mes: number;
}

export type CanalContacto = 'WHATSAPP' | 'FACEBOOK' | 'TIKTOK' | 'PRESENCIAL' | 'OTRO';
export type EstadoConsulta = 'PENDIENTE' | 'ATENDIDA' | 'CANCELADA';

export interface Consulta {
  id: string;
  canal: CanalContacto;
  remitente_nombre: string;
  remitente_contacto: string;
  mensaje: string;
  estado: EstadoConsulta;
  cliente_id?: string;
  pedido_id?: string;
  usuario_atencion_id?: string;
  fecha_recepcion?: string;
  fecha_atencion?: string;
  created_at?: string;
}

export interface CrearConsultaDTO {
  canal: CanalContacto;
  remitente_nombre: string;
  remitente_contacto: string;
  mensaje: string;
  cliente_id?: string;
}

export interface ProductoInsumoItem {
  id?: string;
  insumo_id: string;
  insumo_codigo?: string;
  insumo_nombre?: string;
  unidad_medida?: string;
  costo_unitario?: number;
  cantidad_requerida: number;
}

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  precio_base: number;
  tiempo_estimado_horas: number;
  imagen_url?: string;
  activo: boolean;
  receta: ProductoInsumoItem[];
  costo_insumos_total: number;
  margen_estimado: number;
  created_at?: string;
  updated_at?: string;
}

export interface CrearProductoDTO {
  codigo?: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  precio_base: number;
  tiempo_estimado_horas: number;
  imagen_url?: string;
  receta: { insumo_id: string; cantidad_requerida: number }[];
}

export type TipoDocumentoIdentidad = 'DNI' | 'RUC' | 'CE' | 'PASAPORTE';

export interface Cliente {
  id: string;
  tipo_documento: TipoDocumentoIdentidad;
  numero_documento: string;
  nombres: string;
  apellidos?: string;
  nombre_completo: string;
  telefono: string;
  email?: string;
  direccion?: string;
  canal_frecuente: CanalContacto;
  created_at?: string;
}

export interface CrearClienteDTO {
  tipo_documento: TipoDocumentoIdentidad;
  numero_documento: string;
  nombres: string;
  apellidos?: string;
  telefono: string;
  email?: string;
  direccion?: string;
  canal_frecuente?: CanalContacto;
}

export type EstadoPedido = 'RECIBIDO' | 'EN_DISENO' | 'EN_PRODUCCION' | 'PRODUCIDO' | 'ENTREGADO' | 'CANCELADO';
export type EstadoArte = 'SIN_ARTE' | 'EN_REVISION' | 'APROBADO';
export type MetodoPago = 'YAPE' | 'PLIN' | 'TRANSFERENCIA' | 'EFECTIVO' | 'TARJETA' | 'OTRO';
export type ModalidadEntrega = 'RECOJO_TIENDA' | 'DELIVERY' | 'ENVIO_AGENCIA';

export interface DetallePedidoItem {
  id?: string;
  producto_id: string;
  producto_codigo?: string;
  producto_nombre?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  especificaciones_personalizacion?: Record<string, string>;
  arte_referencia_url?: string;
}

export interface Pedido {
  id: string;
  codigo_pedido: string;
  cliente_id: string;
  cliente_nombre?: string;
  cliente_documento?: string;
  cliente_telefono?: string;
  canal_origen: CanalContacto;
  estado: EstadoPedido;
  estado_arte: EstadoArte;
  arte_final_url?: string;
  pago_confirmado: boolean;
  metodo_pago: MetodoPago;
  monto_adelanto: number;
  monto_total: number;
  saldo_pendiente: number;
  fecha_limite_entrega?: string;
  modalidad_entrega: ModalidadEntrega;
  direccion_entrega?: string;
  notas?: string;
  fecha_produccion?: string;
  fecha_entrega?: string;
  created_at?: string;
  detalles: DetallePedidoItem[];
}

export interface CrearPedidoDTO {
  cliente_id: string;
  canal_origen: CanalContacto;
  metodo_pago: MetodoPago;
  monto_adelanto: number;
  pago_confirmado: boolean;
  fecha_limite_entrega: string;
  modalidad_entrega: ModalidadEntrega;
  direccion_entrega?: string;
  notas?: string;
  estado_arte: EstadoArte;
  arte_final_url?: string;
  detalles: {
    producto_id: string;
    cantidad: number;
    precio_unitario?: number;
    especificaciones_personalizacion?: Record<string, string>;
  }[];
}

export type TipoComprobante = 'BOLETA' | 'FACTURA';
export type EstadoSunat = 'PENDIENTE' | 'EMITIDO' | 'ACEPTADO' | 'RECHAZADO' | 'ANULADO';

export interface DetalleComprobanteItem {
  id: string;
  descripcion: string;
  cantidad: number;
  valor_unitario: number;
  precio_unitario: number;
  subtotal: number;
  igv: number;
  total: number;
}

export interface Comprobante {
  id: string;
  pedido_id: string;
  codigo_pedido?: string;
  tipo_comprobante: TipoComprobante;
  serie: string;
  correlativo: number;
  numero_completo: string;
  cliente_tipo_documento: TipoDocumentoIdentidad;
  cliente_numero_documento: string;
  cliente_razon_social: string;
  cliente_direccion?: string;
  fecha_emision?: string;
  subtotal: number;
  igv: number;
  total: number;
  estado_sunat: EstadoSunat;
  hash_cpe?: string;
  respuesta_sunat?: string;
  detalles: DetalleComprobanteItem[];
}

export interface CrearComprobanteDTO {
  pedido_id: string;
  tipo_comprobante: TipoComprobante;
  cliente_tipo_documento: TipoDocumentoIdentidad;
  cliente_numero_documento: string;
  cliente_razon_social: string;
  cliente_direccion?: string;
}
