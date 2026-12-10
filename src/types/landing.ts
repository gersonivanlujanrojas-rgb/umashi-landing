export interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string | null;
  activo: boolean;
}

export interface ComboItem {
  id: string;
  producto_hijo_id: string;
  producto: string;
  cantidad: number;
}

export interface OpcionProducto {
  id: number;
  nombre_grupo: string;
  cantidad_max: number;
  es_fijo: boolean;
  fuente_categoria_id?: number | null;
  fuente_producto_id?: number | null;
  productos_permitidos_ids?: number[];
  categoria_nombre?: string | null;
  producto_nombre?: string | null;
  productos_permitidos_nombres?: string[];
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  categoria: string;
  categoria_id: string;
  es_combo: boolean;
  activo: boolean;
  es_solo_opcion?: boolean;
  imagen_url?: string | null;
  destacado_web?: boolean;
  etiqueta_web?: string | null;
  creado_por_nombre?: string | null;
  actualizado_por_nombre?: string | null;
  creado_en?: string | null;
  actualizado_en?: string | null;
  combo_items?: ComboItem[];
  opciones?: OpcionProducto[];
}

export interface DeliveryLatLng {
  lat: number;
  lng: number;
}

export interface DeliveryZona {
  id: string;
  nombre: string;
  tipo: 'LOCAL' | 'INDRIVE';
  precio: number;
  color: string;
  activo: boolean;
  poligono: DeliveryLatLng[];
}

export interface DeliveryZonasConfig {
  activo: boolean;
  requerir_ubicacion_mapa: boolean;
  local_coords: DeliveryLatLng;
  distancia_indrive_km: number | null;
  nota_indrive: string;
  zonas: DeliveryZona[];
}

export interface DeliveryQuoteResult {
  modalidad: 'LOCAL' | 'INDRIVE';
  costoEnvio: number | null;
  zonaId: string | null;
  zonaNombre: string;
  distanciaKm: number;
  mensaje: string;
  motivoIndrive?: 'DISTANCIA' | 'ZONA_INDRIVE' | 'FUERA_DE_ZONAS';
}

export interface ConfiguracionWeb {
  id?: number;
  abierto_manual: boolean | null;
  horario_texto: string;
  whatsapp_numero: string;
  direccion_texto: string;
  hero_titulo: string;
  hero_subtitulo: string;
  hero_imagen_url?: string | null;
  google_maps_place_url?: string | null;
  google_maps_embed_url?: string | null;
  actualizado_en?: string | null;
  razon_social?: string | null;
  ruc?: string | null;
  correo_legal?: string | null;
  videovigilancia_activa?: boolean | null;
  videovigilancia_dias?: number | null;
  banner_activo?: boolean | null;
  banner_texto?: string | null;
  tiempo_entrega_texto?: string | null;
  hora_apertura?: string | null;
  hora_cierre?: string | null;
  web3forms_access_key?: string | null;
  delivery_zonas_config?: DeliveryZonasConfig | null;
}

export type TipoServicio = 'LOCAL' | 'TAKEAWAY' | 'DELIVERY';

export interface FestividadPublica {
  festividad: 'ANIVERSARIO' | 'NAVIDAD' | 'ANO_NUEVO';
  diasFaltantes: number;
  titulo: string;
  subtitulo: string;
}

export type LegalTopicId =
  | 'libro-reclamaciones'
  | 'terminos-condiciones'
  | 'privacidad-web'
  | 'derechos-arco'
  | 'privacidad-redes'
  | 'videovigilancia';

export type LegalTipoRegistro = 'LIBRO' | 'ARCO';
export type LegalTipoReclamacion =
  | 'RECLAMO'
  | 'QUEJA'
  | 'ACCESO'
  | 'RECTIFICACION'
  | 'CANCELACION'
  | 'OPOSICION';
export type LegalEstado = 'PENDIENTE' | 'EN_PROCESO' | 'RESPONDIDO';

export interface LegalRecord {
  id: number;
  codigo: string;
  tipo_registro: LegalTipoRegistro;
  tipo_reclamacion: LegalTipoReclamacion;
  nombres_completos: string;
  tipo_documento: string;
  numero_documento: string;
  domicilio: string;
  correo: string;
  telefono: string;
  es_menor_edad: boolean;
  apoderado_nombre?: string | null;
  apoderado_documento?: string | null;
  es_representante_legal?: boolean;
  tipo_bien?: 'PRODUCTO' | 'SERVICIO' | null;
  monto_reclamado?: number | null;
  descripcion_bien?: string | null;
  detalle: string;
  pedido_consumidor: string;
  proveedor_razon_social?: string;
  proveedor_ruc?: string;
  proveedor_direccion?: string;
  estado: LegalEstado;
  respuesta_admin?: string | null;
  respondido_en?: string | null;
  creado_en: string;
  fecha_limite_respuesta?: string | null;
}

export interface CreateLibroReclamacionPayload {
  tipo_reclamacion: 'RECLAMO' | 'QUEJA';
  nombres_completos: string;
  tipo_documento: 'DNI' | 'CE' | 'PASAPORTE';
  numero_documento: string;
  domicilio: string;
  correo: string;
  telefono: string;
  es_menor_edad: boolean;
  apoderado_nombre?: string;
  apoderado_documento?: string;
  tipo_bien: 'PRODUCTO' | 'SERVICIO';
  monto_reclamado?: number;
  descripcion_bien: string;
  detalle: string;
  pedido_consumidor: string;
}

export interface CreateDerechosArcoPayload {
  tipo_reclamacion: 'ACCESO' | 'RECTIFICACION' | 'CANCELACION' | 'OPOSICION';
  nombres_completos: string;
  tipo_documento: 'DNI' | 'CE' | 'PASAPORTE';
  numero_documento: string;
  domicilio: string;
  correo: string;
  telefono: string;
  es_menor_edad?: boolean;
  apoderado_nombre?: string;
  apoderado_documento?: string;
  es_representante_legal?: boolean;
  detalle: string;
  pedido_consumidor: string;
}
