# EduAI

**Campus educativo virtual con un tutor de IA que responde solo con el material de cada materia.**

Plataforma web para alumnos, docentes y administradores. El tutor usa RAG (búsqueda semántica sobre el material que sube el docente), así que no inventa ni se apoya en fuentes externas. Además corrige entregas con rúbricas, genera simulacros de examen y le da al docente un panel con el seguimiento de la clase.

**Demo en línea:** https://eduai.srv695732.hstgr.cloud

Proyecto de equipo de la Tecnicatura Superior en Desarrollo de Software (Instituto de Estudios Superiores de Santa Fe, Práctica Profesionalizante 2).

---

## Qué hace

**Alumno**
- Consulta al tutor de IA con respuestas basadas en el material de la materia, con las fuentes citadas y en streaming.
- Modos de estudio: pistas sin revelar la solución y método socrático.
- Resume documentos (material de la cátedra, texto pegado o un archivo propio) y descarga el resumen en PDF.
- Genera simulacros de examen y los corrige con feedback por pregunta.
- Entrega actividades (opción múltiple, desarrollo, archivo o código) y ve su feedback y sus estadísticas.

**Docente**
- Organiza la materia en unidades y clases, y sube PDF, DOCX, PPTX, imágenes (con OCR) o texto. El material se indexa solo en segundo plano.
- Define actividades y rúbricas. La IA deja un borrador de corrección y **nada llega al alumno hasta que el docente lo revisa y lo publica**.
- Dashboard de clase con alertas de riesgo académico y dudas frecuentes detectadas por IA. Registra notas y asistencia.
- Genera material de clase con IA.

**Administrador**
- Gestiona usuarios, materias, asignación de profesores y claves de matriculación.

Los 26 casos de uso están implementados y contrastados con el código y las pruebas en [`docs/MATRIZ_CASOS_DE_USO.md`](docs/MATRIZ_CASOS_DE_USO.md).

## Arquitectura

```
Navegador ──► Frontend (React + Vite) ──► Backend (Node.js + Express) ──► ai-service (FastAPI)
                                              │                              │ RAG · tutor · corrección
                                              ├── PostgreSQL + pgvector ◄────┤
                                              └── Redis (caché)              └── Gemini (LLM y embeddings)
```

- El frontend solo habla con el backend. El servicio de IA no se expone a internet y se llama por red interna con un token compartido, por lo que todos los permisos se deciden en un único lugar.
- Si el servicio de IA se cae, el resto de la plataforma sigue funcionando y los endpoints de IA devuelven errores claros.
- Si ningún fragmento del material es suficientemente relevante, el tutor responde que no tiene información en lugar de inventar, y sin gastar una llamada al LLM.

Más detalle (flujo RAG, modelo de datos, seguridad, rendimiento, limitaciones) en [`docs/DOCUMENTACION_TECNICA.md`](docs/DOCUMENTACION_TECNICA.md).

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Query, React Router |
| Backend | Node.js, Express 5, TypeScript, Prisma, Zod, JWT + bcrypt |
| Servicio de IA | Python, FastAPI, Gemini (`google-genai`) |
| Datos | PostgreSQL con pgvector, Redis |
| Archivos y OCR | Disco local o Cloudflare R2, Tesseract |
| Infraestructura | Docker Compose, GitHub Actions (CI y deploy automático a un VPS) |
| Pruebas | Jest + Supertest, Vitest + Testing Library, pytest, `node:test` (E2E) |

## Ejecutarlo en local

Solo requiere Docker.

```bash
cp .env.example .env              # completar JWT_SECRET y GEMINI_API_KEY
docker compose up --build         # frontend :5173 · API :3000 · ai-service :8000
npm install && npm run db:seed --workspace backend   # datos de prueba (borra los existentes)
```

Para dejar la base lista para una demo (seed + material indexado en el RAG), con el stack levantado:

```bash
npm run demo:reset --workspace backend
```

Usuarios de prueba (contraseña `Clave1234`): `admin@ies.edu`, `profe1@ies.edu`, `alumno1@ies.edu`.

## Pruebas y calidad

```bash
npm test                  # backend + servicio de IA + frontend
npm run e2e               # flujo completo punta a punta
npm run benchmark:tutor   # tiempo de respuesta del tutor
npm run lint
```

Cada push dispara el CI, y los push a `develop` se despliegan automáticamente al VPS.

## Equipo

Matías Oliver, Máximo Rojas, Lautaro Acevedo y Manuel Canello. Los cuatro trabajamos en todas las partes del proyecto: frontend, backend, servicio de IA, base de datos, pruebas y despliegue.

## Documentación

| Documento | Contenido |
| --- | --- |
| [Manual de usuario](docs/MANUAL_USUARIO.md) | Paso a paso para alumnos, docentes y administradores |
| [Documentación técnica](docs/DOCUMENTACION_TECNICA.md) | Arquitectura, modelo de datos, seguridad, pruebas, rendimiento |
| [Matriz de casos de uso](docs/MATRIZ_CASOS_DE_USO.md) | Estado de los 26 casos de uso contra el código y las pruebas |
| [Endpoints de la API](docs/API_ENDPOINTS.md) | Listado generado desde el código (`npm run docs:api`) |
| [Plan de proyecto](docs/PLAN_DE_PROYECTO.md) | Documento académico original: problema, Scrum, estimaciones, casos de uso |
