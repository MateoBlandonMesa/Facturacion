# Facturación Electrónica - PoC Arquitectura por capas

Prueba de concepto **real** que ejemplifica una **arquitectura por capas** tipo SAP: sistema de facturación electrónica con generación de **PDF** y **XML**, base de datos **PostgreSQL en la nube (Neon)** e interfaz web.

## Qué incluye esta PoC

- **Capa de presentación**: Interfaz web (HTML/JS) + API REST (Express).
- **Capa de aplicación**: Lógica de negocio (FacturaService, ClienteService) y generación de documentos (PDF con PDFKit, XML para factura electrónica).
- **Capa de datos**: Repositorios (FacturaRepository, ClienteRepository) y **PostgreSQL** vía `pg` (Neon u otro proveedor).
- **Dominio**: Entidades Cliente, Factura, LineItem.

Funcionalidad: crear facturas (emisor, receptor, líneas), listarlas, emitirlas, descargar **PDF** y **XML**.

## Base de datos: Neon (PostgreSQL)

La aplicación usa **Neon** (PostgreSQL serverless) u otro Postgres configurado con una URL de conexión.

1. Crea una cuenta en [neon.tech](https://neon.tech) y un proyecto.
2. En el panel de Neon, copia la **Connection string** (por ejemplo: `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`).
3. En la raíz del proyecto crea un archivo `.env`:

```env
DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
```

4. Al arrancar, la app crea las tablas y los clientes de ejemplo si no existen.

Puedes usar otro proveedor PostgreSQL (Supabase, Railway, etc.) usando su `DATABASE_URL` en `.env`.

## Estructura del proyecto

```
src/
├── domain/           # Entidades: Cliente, Factura, LineItem
├── data/             # Conexión pg (Neon), repositorios
├── application/      # FacturaService, ClienteService, generadores PDF/XML
├── presentation/     # Express, controladores, rutas
└── index.ts
public/
└── index.html        # UI: listar facturas, crear factura, descargar PDF/XML
```

## Cómo ejecutar

```bash
cd facturacion-electronica-poc
cp .env.example .env
# Edita .env y pon tu DATABASE_URL (Neon)
npm install
npm run dev
```

- Abre **http://localhost:3000**.
- Desde la UI: elige emisor y receptor, añade líneas, crea la factura; luego descarga **PDF** o **XML** y opcionalmente **Emitir**.

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/clientes` | Lista de clientes |
| GET | `/api/clientes/:id` | Cliente por ID |
| GET | `/api/facturas` | Lista de facturas |
| GET | `/api/facturas/:id` | Factura por ID |
| POST | `/api/facturas` | Crear factura (body: emisorId, receptorId, lineas[]) |
| POST | `/api/facturas/:id/emitir` | Pasar factura a estado EMITIDA |
| GET | `/api/facturas/:id/pdf` | Descargar factura en PDF |
| GET | `/api/facturas/:id/xml` | Descargar factura en XML |

## Tecnologías

- **Node.js + TypeScript**
- **Express** (API y servir UI)
- **pg** (PostgreSQL, compatible con Neon)
- **dotenv** (variables de entorno)
- **PDFKit** (generación de PDF)
- XML generado como string (formato factura electrónica simplificado)
