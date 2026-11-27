# System Architecture

## Architecture Overview

The **AI Smart Crop Disease Detection System** is engineered as a decoupled, multi-tiered microservices architecture designed to satisfy strict performance, scalability, security, and maintainability requirements in agricultural settings. The platform divides responsibilities into distinct functional planes:

1. **Client Presentation Layer**: A lightweight, responsive Single Page Application (SPA) constructed in Vanilla TypeScript, HTML5, and CSS3. It provides intuitive foliar image capture (file dropzone and web camera access), live diagnostic visualizations, disease encyclopedias, and historical trend dashboards.
2. **Application API Gateway Layer**: A high-throughput Node.js / Express service written in TypeScript. It handles client authentication, role-based authorization, request throttling, image ingestion and validation, persistence via Drizzle ORM, and resilient proxy orchestration to the inference layer.
3. **Machine Learning Inference Microservice**: An isolated Python 3.10+ Flask microservice hosting the pre-trained **EfficientNetB3** deep neural network. It operates independently of the database, dedicated entirely to high-speed tensor transformations, batch/single inference, top-K confidence ranking, and fallback heuristic synthesis.
4. **Relational Persistence Layer**: A PostgreSQL 14+ database providing ACID-compliant relational storage for user accounts, complete scientific disease profiles, cultural/chemical intervention protocols, and diagnostic audit logs.
5. **Transient Storage Layer**: A controlled disk buffer for uploaded leaf images, organized with randomized UUID paths and scoped access controls.

---

## Component Diagram

### ASCII Component Blueprint

```
+---------------------------------------------------------------------------------------+
|                                    CLIENT BROWSER                                     |
|  +---------------------+   +-----------------------+   +---------------------------+  |
|  |  Image Capture &    |   |  Diagnosis Results &  |   |  Disease Encyclopedia &   |  |
|  |  Dropzone Uploader  |   |  Confidence Gauges    |   |  Outbreak Analytics Map   |  |
|  +----------+----------+   +-----------^-----------+   +-------------^-------------+  |
+-------------|--------------------------|-----------------------------|----------------+
              | Multipart Image          | JSON Diagnostic Report      | JSON Metadata
              | POST /api/detection      | HTTP 200                    | GET /api/diseases
              v                          |                             |
+----------------------------------------+-----------------------------+----------------+
|                             NODE.JS EXPRESS API GATEWAY                               |
|                                                                                       |
|  +--------------------+   +-----------------------+   +----------------------------+  |
|  | CORS & Rate Limit  |-->| JWT Auth Middleware   |-->| Multer Storage & Validation|  |
|  +--------------------+   +-----------------------+   +--------------+-------------+  |
|                                                                      |                |
|  +-------------------------------------------------------------------+-------------+  |
|  | Controllers: AuthController | DetectionController | DiseaseController           |  |
|  +--------------------+------------------------------------+-----------------------+  |
|                       |                                    |                          |
|                       v Internal HTTP                      v Drizzle ORM              |
|        +------------------------------+     +-------------------------------+         |
|        | ML Proxy Service (Axios)     |     | Database Client Service       |         |
|        +--------------+---------------+     +---------------+---------------+         |
+-----------------------|-------------------------------------|-------------------------+
                        |                                     |
           HTTP POST    | Binary Image Payload   SQL Queries  | Pool Connections
           Port 5001    v                        Port 5432    v
+---------------------------------------+   +-------------------------------------------+
|          ML INFERENCE ENGINE          |   |           POSTGRESQL DATABASE             |
|          (Python / Flask)             |   |                                           |
|  +---------------------------------+  |   |  +-------------------------------------+  |
|  | Flask WSGI Request Handler      |  |   |  | Table: users (Auth, Roles, Dates)   |  |
|  +----------------+----------------+  |   |  +-------------------------------------+  |
|                   v                   |   |  +-------------------------------------+  |
|  +---------------------------------+  |   |  | Table: diseases (Pathology, Rx)     |  |
|  | Bilinear Resize & Normalizer    |  |   |  +-------------------------------------+  |
|  | (300 x 300 x 3 RGB Tensor)      |  |   |  +-------------------------------------+  |
|  +----------------+----------------+  |   |  | Table: predictions (Audit Logs)     |  |
|                   v                   |   |  +-------------------------------------+  |
|  +---------------------------------+  |   +-------------------------------------------+
|  | EfficientNetB3 Keras Engine     |  |
|  | (ImageNet Base + 38 Class Head) |  |   +-------------------------------------------+
|  +----------------+----------------+  |   |           LOCAL FILE SYSTEM               |
|                   v                   |   |                                           |
|  +---------------------------------+  |   |  uploads/                                 |
|  | Softmax Top-K & Heuristics      |  |   |  └── [uuid]-leaf-sample.jpg               |
|  +---------------------------------+  |   +-------------------------------------------+
+---------------------------------------+
```

### Mermaid Architecture Topology

```mermaid
graph TD
    subgraph Client["Client Tier (Web SPA)"]
        UI["TypeScript / Modern UI SPA"]
        Upload["File Drag & Drop / Camera"]
        Charts["Analytics & Radar Gauges"]
    end

    subgraph Gateway["API Gateway Tier (Node.js / Express)"]
        Router["Express Routing & Middleware"]
        AuthMid["JWT Auth & Throttling"]
        Multer["Multer File Ingestion & Sniffing"]
        Controller["Detection Controller"]
        MLProxy["ML Proxy Service (Axios)"]
        Drizzle["Drizzle ORM Connection Pool"]
    end

    subgraph MLService["Inference Tier (Python / Flask)"]
        Flask["Flask REST API"]
        Preproc["Bilinear Preprocessing (300x300x3)"]
        Model["EfficientNetB3 Model Singleton"]
        TopK["Top-3 Softmax Ranker"]
    end

    subgraph Persistence["Storage Tier"]
        PG[("PostgreSQL 14+ Database")]
        Disk[("Local Uploads Disk Buffer")]
    end

    Upload -->|Multipart POST /api/detection/predict| Router
    Charts -->|GET /api/dashboard/stats| Router
    Router --> AuthMid
    AuthMid --> Multer
    Multer -->|Store File Buffer| Disk
    Multer --> Controller
    Controller --> MLProxy
    MLProxy -->|HTTP POST /predict| Flask
    Flask --> Preproc
    Preproc --> Model
    Model --> TopK
    TopK -->|JSON Diagnosis & Scores| MLProxy
    Controller --> Drizzle
    Drizzle -->|Insert Prediction Record| PG
    Drizzle -->|Fetch Treatment Protocol| PG
    Controller -->|Consolidated Diagnostic Response| UI
```

---

## Service Communication Flow

The diagnostic journey follows a strict synchronous request-response sequence guaranteed by end-to-end transaction integrity:

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as User / Agronomist
    participant SPA as Web Frontend (TypeScript)
    participant API as Node.js Gateway (Port 5000)
    participant Disk as Upload Storage (/uploads)
    participant ML as ML Service (Port 5001)
    participant DB as PostgreSQL (Port 5432)

    Farmer->>SPA: Select / Drop Leaf Photograph
    SPA->>SPA: Client-side validation (Size <= 10MB, MIME check)
    SPA->>API: POST /api/detection/predict (multipart/form-data, Bearer Token)
    API->>API: Verify JWT token & check rate limits
    API->>Disk: Stream binary buffer to uploads/[uuid].jpg
    API->>ML: POST /predict (multipart forward with stream)
    ML->>ML: Decode image, resize to 300x300, normalize RGB
    ML->>ML: Execute EfficientNetB3 forward pass
    ML->>ML: Extract top-3 predicted classes & confidence scores
    ML-->>API: 200 OK: { class: "Tomato___Early_blight", confidence: 0.986, top3: [...] }
    API->>DB: SELECT * FROM diseases WHERE disease_code = 'Tomato___Early_blight'
    DB-->>API: Return biological profile, symptoms & treatment protocols
    API->>DB: INSERT INTO predictions (user_id, disease_id, confidence, image_path, created_at)
    DB-->>API: Return prediction_id
    API-->>SPA: 200 OK: Complete Diagnostic Dossier (Disease, Confidence, Symptoms, Treatments)
    SPA->>Farmer: Render Diagnosis Card, Probability Breakdown & Action Plan
```

---

## Frontend Architecture

The frontend is architected as an ultra-fast, zero-dependency Single Page Application leveraging native TypeScript compiled to ES2022 JavaScript:

1. **Modular UI Component Pattern**:
   - `NavbarComponent`: Navigation state, authentication status, dark mode toggling.
   - `UploadZoneComponent`: Drag-and-drop listener, paste buffer listener, file selection input, and camera capture interface with instant image preview.
   - `DiagnosisResultComponent`: Dynamic card rendering prediction outcome, severity level badge (Low, Moderate, Critical), confidence percentage dial, and interactive treatment tabs (Cultural vs Chemical control).
   - `DiseaseCatalogComponent`: Searchable and filterable grid of all 38 supported crop pathologies with botanical details.
   - `DashboardComponent`: Real-time scan statistics, historical diagnosis table, and distribution graphs.

2. **Design System & Styling**:
   - Native Vanilla CSS with CSS custom properties (`--primary`, `--bg-dark`, `--card-surface`, `--accent-green`, `--glass-blur`).
   - Glassmorphic translucent panels with backdrop blur filters (`backdrop-filter: blur(16px)`).
   - Responsive flexbox and CSS grid layouts tailored for mobile smartphones in the field up to multi-monitor agronomist workstations.

3. **Client-Side State & API Layer**:
   - `apiClient.ts`: Strongly-typed `fetch` wrapper handling base URLs, automated Bearer token attachment, multipart uploads, and standardized JSON error extraction.
   - Session storage persistence for JWT authentication tokens and cached disease metadata.

---

## Backend Architecture

The API Gateway is constructed on Node.js utilizing Express and TypeScript, configured for high I/O throughput:

1. **Controller-Service-Repository Pattern**:
   - **Controllers**: Parse HTTP requests, validate input shapes, invoke corresponding domain services, and return typed HTTP responses (`authController.ts`, `detectionController.ts`, `diseaseController.ts`, `dashboardController.ts`).
   - **Services**: Encapsulate business logic. `mlProxyService.ts` handles communication with the Flask engine with configured timeouts (15s) and automatic error translation. `diseaseService.ts` executes relational lookups.
   - **Data Access**: Powered directly by Drizzle ORM, combining TypeScript type inference with zero runtime query overhead.

2. **Middleware Pipeline**:
   - `corsMiddleware`: Restricts cross-origin requests to configured client domains.
   - `rateLimiter`: Protects against brute-force attacks and denial-of-service spikes (e.g., max 100 requests per 15-minute window for standard APIs, 20 requests per minute for inference).
   - `authMiddleware`: Extracts the `Authorization: Bearer <token>` header, verifies the cryptographic signature with `jsonwebtoken`, and attaches the authenticated user payload to `req.user`.
   - `uploadMiddleware`: Utilizes Multer with disk storage. Validates file MIME types (`image/jpeg`, `image/png`, `image/webp`), enforces 10 MB file size boundaries, and sanitizes filenames into UUIDv4 identifiers.
   - `errorHandler`: Global exception boundary capturing unhandled errors, logging stack traces, and formatting RFC 7807 compliant JSON error bodies.

---

## ML Service Architecture

The Machine Learning Microservice is built with Python 3.10+, Flask, and TensorFlow/Keras:

1. **Singleton Inference Lifecycle**:
   - Deep learning models require substantial memory allocation and GPU initialization. The model weights (`.h5` file) are loaded once during Flask application startup into a process-level Singleton instance.
   - Incoming HTTP requests share the loaded graph, enabling concurrent, low-latency prediction threads without reloading weights from disk.

2. **Inference Pipeline (`inference.py`)**:
   - **Image Ingestion**: Reads binary stream into `io.BytesIO`.
   - **Decoding**: Utilizes `PIL.Image.open()` to decode formats, automatically converting CMYK, Grayscale, or RGBA buffers into 3-channel RGB.
   - **Resampling**: Applies bilinear interpolation to resize inputs to exactly $300 \times 300$ pixels.
   - **Normalization**: Scales intensities to $[0, 1]$ and applies ImageNet standard mean and variance shifts.
   - **Forward Execution**: Passes tensor to `model.predict(batch_tensor, verbose=0)`.
   - **Distribution Ranking**: Computes softmax probabilities, extracts the argmax class, and ranks the top-3 candidate diagnoses with associated floating-point confidences.

3. **Fallback Simulation Engine**:
   - For educational deployment or development environments lacking downloaded GPU weights (~50MB), the ML service includes a high-fidelity synthetic fallback mode (`FALLBACK_DEMO_MODE=true`).
   - The fallback mode performs genuine perceptual image analysis (color histogram extraction and green chlorophyll vs necrotic brown ratio) to deterministically map test images to realistic diagnostic outputs, ensuring the full web application stack remains 100% operational out of the box.

---

## Database Architecture

The persistence layer uses PostgreSQL 14+ managed through Drizzle ORM:

1. **Relational Schema**:
   - `users`: Stores user identity, bcrypt-hashed credentials, role (`farmer`, `agronomist`, `admin`), and timestamps.
   - `diseases`: Catalogs all 38 PlantVillage classes, storing scientific names, crop species, symptom descriptions, preventive cultural practices, and recommended chemical controls.
   - `predictions`: Records every diagnostic event, linking `user_id` (foreign key) and `disease_id` (foreign key), preserving the confidence score, top-3 candidates JSON, image URL/path, and geographic metadata.

2. **Connection Pooling**:
   - Managed via the PostgreSQL native driver (`pg`) connection pool with configurable min/max connection thresholds (default: 2 min, 10 max connections).
   - Connection lifetime management prevents database resource exhaustion during traffic spikes.

---

## Security Considerations

1. **Authentication & Token Lifecycle**:
   - Passwords hashed with BCrypt using an adaptive work factor of 10 salt rounds.
   - JSON Web Tokens (JWT) signed with HMAC-SHA256, carrying an expiration lifespan of 24 hours.
   - Passwords and sensitive hash strings are strictly omitted from database select projections.

2. **File Ingestion Security**:
   - **MIME & Magic Byte Verification**: Uploads are validated against magic number signatures (e.g., `FF D8 FF` for JPEG, `89 50 4E 47` for PNG) rather than trusting client-submitted file extensions.
   - **Disk Isolation**: Uploaded files are written with non-executable permissions (`chmod 644`) to dedicated storage paths outside the web server's static execution roots.
   - **UUID Sanitization**: Filenames are discarded immediately upon arrival and replaced with cryptographically random UUIDv4 strings to eliminate directory traversal (`../`) vulnerabilities.

3. **Database Security**:
   - Drizzle ORM enforces parameterized SQL queries across all operations, completely preventing SQL injection vulnerabilities.
   - Foreign key constraints with `ON DELETE CASCADE` or `ON DELETE RESTRICT` enforce relational consistency.

4. **Network & Transport Security**:
   - API endpoints enforce HTTPS in production environments.
   - Cross-Origin Resource Sharing (CORS) headers restrict API access to authorized frontend origins.
   - Helmet security headers inject `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and strict Content Security Policies (CSP).

---

## Deployment Considerations

1. **Containerized Multi-Service Composition**:
   - The entire stack can be orchestrated via `docker-compose.yml`, provisioning:
     - `frontend`: Nginx serving static assets on port 3000.
     - `backend`: Node.js container exposing port 5000.
     - `ml-service`: Python/Gunicorn container exposing port 5001.
     - `postgres`: Official PostgreSQL 14 alpine image on port 5432.

2. **Reverse Proxy Configuration (Production Nginx)**:
   - Client traffic hits a unified Nginx ingress on port 80/443.
   - Nginx routes `/api/*` to Node.js backend (`http://backend:5000`).
   - Nginx routes `/uploads/*` directly to static image disk storage with caching headers (`Cache-Control: public, max-age=86400`).
   - The ML service is kept strictly internal within the Docker bridge network, shielded from direct external internet access.

3. **Horizontal Scaling**:
   - The Node.js gateway is stateless and can be scaled horizontally behind a round-robin load balancer.
   - The Python ML service can be replicated across multiple worker nodes or deployed to dedicated GPU compute instances (e.g., AWS ECS or Google Cloud Run) during peak harvesting seasons.
