# API Documentation

## Base URL

| Environment | Base URL | Service |
| :--- | :--- | :--- |
| **Development (API Gateway)** | `http://localhost:5000/api` | Node.js Express Gateway |
| **Development (ML Service)** | `http://localhost:5001` | Python Flask Inference Engine |
| **Production** | `https://api.cropscan.agritech.org/api` | Production Ingress / Gateway |

---

## Authentication

Authentication is handled via **JSON Web Tokens (JWT)**. 

To access protected endpoints, clients must include the token in the HTTP `Authorization` request header formatted as a Bearer token:

```http
Authorization: Bearer <your_jwt_token_here>
```

- **Algorithm**: HMAC-SHA256 (`HS256`)
- **Lifespan**: 24 hours from issuance (`86400` seconds)
- **Token Payload Claims**:
  ```json
  {
    "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "email": "farmer.koushik@agritech.org",
    "role": "farmer",
    "iat": 1774512000,
    "exp": 1774598400
  }
  ```

---

## Standard Response Format

All responses from the API Gateway adhere to a unified JSON contract:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_STRING",
    "message": "Human-readable explanation of error.",
    "details": null
  }
}
```

---

## Auth Endpoints (`/api/auth`)

### 1. Register User
- **Method**: `POST`
- **Path**: `/api/auth/register`
- **Auth Required**: No

#### Request Body (`application/json`)
```json
{
  "email": "farmer.koushik@agritech.org",
  "password": "SuperSecretPassword123!",
  "fullName": "Koushik Agronomist",
  "role": "farmer"
}
```

#### Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      "email": "farmer.koushik@agritech.org",
      "fullName": "Koushik Agronomist",
      "role": "farmer",
      "createdAt": "2026-11-25T07:15:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

---

### 2. Login User
- **Method**: `POST`
- **Path**: `/api/auth/login`
- **Auth Required**: No

#### Request Body (`application/json`)
```json
{
  "email": "farmer.koushik@agritech.org",
  "password": "SuperSecretPassword123!"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      "email": "farmer.koushik@agritech.org",
      "fullName": "Koushik Agronomist",
      "role": "farmer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Authentication successful"
}
```

---

### 3. Logout User
- **Method**: `POST`
- **Path**: `/api/auth/logout`
- **Auth Required**: Yes

#### Headers
```http
Authorization: Bearer <token>
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully"
}
```

---

### 4. Get Current Profile
- **Method**: `GET`
- **Path**: `/api/auth/profile`
- **Auth Required**: Yes

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      "email": "farmer.koushik@agritech.org",
      "fullName": "Koushik Agronomist",
      "role": "farmer",
      "createdAt": "2026-11-25T07:15:00.000Z"
    }
  }
}
```

---

## Detection Endpoints (`/api/detection`)

### 1. Submit Leaf Image for Diagnosis
- **Method**: `POST`
- **Path**: `/api/detection/predict`
- **Content-Type**: `multipart/form-data`
- **Auth Required**: Optional (Associates record with `userId` if token is provided)

#### Form Fields
| Field Name | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `image` | Binary File | Yes | Foliar image (JPEG, PNG, WebP). Max 10MB. |
| `notes` | String | No | Optional farmer observations or field notes. |

#### cURL Example
```bash
curl -X POST http://localhost:5000/api/detection/predict \
  -H "Authorization: Bearer eyJhbGciOi..." \
  -F "image=@/path/to/tomato_early_blight.jpg" \
  -F "notes=Observed concentric brown rings on lower leaves"
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "predictionId": "e3b0c442-98fc-1c14-9afb-4c8996fb9242",
    "crop": "Tomato",
    "disease": "Early Blight",
    "scientificName": "Alternaria solani",
    "pathogenType": "fungal",
    "confidence": 0.9862,
    "severity": "moderate",
    "top3": [
      {
        "class": "Tomato___Early_blight",
        "crop": "Tomato",
        "condition": "Early Blight",
        "probability": 0.9862
      },
      {
        "class": "Tomato___Target_Spot",
        "crop": "Tomato",
        "condition": "Target Spot",
        "probability": 0.0094
      },
      {
        "class": "Tomato___Late_blight",
        "crop": "Tomato",
        "condition": "Late Blight",
        "probability": 0.0031
      }
    ],
    "biologicalDescription": "Early blight is a destructive fungal pathogen affecting foliage, stems, and fruit. It overwinters in crop debris and infects plants during warm, humid conditions.",
    "symptoms": "Dark brown to black necrotic spots with concentric rings resembling a target board. Lower foliage typically shows symptoms first with surrounding chlorotic yellow halos.",
    "treatment": {
      "cultural": "Prune lower infected leaves immediately. Water at the base of plants via drip irrigation to avoid leaf wetness. Implement 3-year crop rotation away from Solanaceae species.",
      "chemical": "Apply preventative protective fungicides containing Chlorothalonil or Mancozeb. In severe cases, alternate with systemic fungicides like Azoxystrobin or Difenoconazole according to local label rates."
    },
    "imageUrl": "/uploads/e3b0c442-98fc-1c14-9afb-4c8996fb9242.jpg",
    "createdAt": "2026-11-25T07:20:00.000Z"
  },
  "message": "Diagnosis generated successfully"
}
```

---

### 2. Retrieve Diagnostic History
- **Method**: `GET`
- **Path**: `/api/detection/history`
- **Auth Required**: Yes

#### Query Parameters
- `limit` (optional, default: `20`): Maximum records to retrieve.
- `offset` (optional, default: `0`): Pagination offset.

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "total": 45,
    "limit": 20,
    "offset": 0,
    "items": [
      {
        "id": "e3b0c442-98fc-1c14-9afb-4c8996fb9242",
        "cropName": "Tomato",
        "diseaseName": "Early Blight",
        "confidence": 0.9862,
        "severity": "moderate",
        "imagePath": "/uploads/e3b0c442-98fc-1c14-9afb-4c8996fb9242.jpg",
        "createdAt": "2026-11-25T07:20:00.000Z"
      }
    ]
  }
}
```

---

### 3. Retrieve Single Diagnosis Dossier
- **Method**: `GET`
- **Path**: `/api/detection/history/:id`
- **Auth Required**: Yes

#### Response (`200 OK`)
Returns the complete diagnostic record matching the structure returned by `POST /predict`.

---

## Disease Endpoints (`/api/diseases`)

### 1. List All Recognized Pathologies
- **Method**: `GET`
- **Path**: `/api/diseases`
- **Auth Required**: No

#### Query Parameters
- `crop` (optional): Filter by host crop name (e.g., `Tomato`, `Apple`, `Corn`).
- `type` (optional): Filter by pathogen type (`fungal`, `bacterial`, `viral`, `healthy`).

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "count": 38,
    "diseases": [
      {
        "id": 1,
        "diseaseCode": "Apple___Apple_scab",
        "cropName": "Apple",
        "diseaseName": "Apple Scab",
        "scientificName": "Venturia inaequalis",
        "pathogenType": "fungal",
        "severityLevel": "moderate"
      },
      {
        "id": 29,
        "diseaseCode": "Tomato___Early_blight",
        "cropName": "Tomato",
        "diseaseName": "Early Blight",
        "scientificName": "Alternaria solani",
        "pathogenType": "fungal",
        "severityLevel": "moderate"
      }
    ]
  }
}
```

---

### 2. Get Disease Details by ID
- **Method**: `GET`
- **Path**: `/api/diseases/:id`
- **Auth Required**: No

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": 29,
    "diseaseCode": "Tomato___Early_blight",
    "cropName": "Tomato",
    "diseaseName": "Early Blight",
    "scientificName": "Alternaria solani",
    "pathogenType": "fungal",
    "description": "Early blight is a destructive fungal pathogen affecting foliage, stems, and fruit...",
    "symptoms": "Dark brown to black necrotic spots with concentric rings resembling a target board...",
    "culturalTreatment": "Prune lower infected leaves immediately. Water at base...",
    "chemicalTreatment": "Apply preventative protective fungicides containing Chlorothalonil...",
    "severityLevel": "moderate"
  }
}
```

---

## Dashboard Endpoints (`/api/dashboard`)

### 1. Retrieve Farm Analytics & Summary Statistics
- **Method**: `GET`
- **Path**: `/api/dashboard/stats`
- **Auth Required**: Optional

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "totalScans": 1284,
    "healthyCount": 412,
    "infectedCount": 872,
    "meanConfidence": 0.974,
    "topDetectedPathogens": [
      { "crop": "Tomato", "disease": "Early Blight", "count": 218 },
      { "crop": "Corn (Maize)", "disease": "Common Rust", "count": 145 },
      { "crop": "Potato", "disease": "Late Blight", "count": 132 }
    ],
    "scansByCrop": [
      { "crop": "Tomato", "count": 482 },
      { "crop": "Potato", "count": 290 },
      { "crop": "Corn (Maize)", "count": 215 },
      { "crop": "Apple", "count": 174 },
      { "crop": "Grape", "count": 123 }
    ]
  }
}
```

---

## ML Service Internal Endpoints

These endpoints operate natively on the Python Flask service (port `5001`):

### 1. Health Probe
- **Method**: `GET`
- **Path**: `/ml/health` (or `/health`)

#### Response (`200 OK`)
```json
{
  "status": "healthy",
  "model_loaded": true,
  "model_architecture": "EfficientNetB3",
  "input_shape": [null, 300, 300, 3],
  "device": "CUDA:0 (NVIDIA RTX 4080)",
  "classes_supported": 38,
  "fallback_demo_mode": false
}
```

---

### 2. Deep Learning Inference
- **Method**: `POST`
- **Path**: `/ml/predict` (or `/predict`)
- **Content-Type**: `multipart/form-data`

#### Form Fields
- `file`: Raw image binary.

#### Response (`200 OK`)
```json
{
  "prediction": "Tomato___Early_blight",
  "confidence": 0.9862,
  "top3": [
    {
      "class": "Tomato___Early_blight",
      "probability": 0.9862
    },
    {
      "class": "Tomato___Target_Spot",
      "probability": 0.0094
    },
    {
      "class": "Tomato___Late_blight",
      "probability": 0.0031
    }
  ],
  "inference_time_ms": 24.8
}
```

---

## Error Codes

| HTTP Status | Error Code String | Description | Resolution |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_INPUT` | Missing required parameters or malformed JSON. | Check request body formatting. |
| `400` | `INVALID_FILE_TYPE` | Uploaded file is not a supported image. | Upload a valid `.jpg`, `.png`, or `.webp` file. |
| `400` | `FILE_TOO_LARGE` | Image size exceeds the 10 MB limit. | Compress or downscale image before upload. |
| `401` | `UNAUTHORIZED` | Missing or invalid JWT Bearer token. | Authenticate via `/api/auth/login` and attach token. |
| `403` | `FORBIDDEN` | Insufficient role permissions. | Ensure account possesses required role. |
| `404` | `NOT_FOUND` | Requested disease, report, or resource does not exist.| Verify resource ID. |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Non-multipart request sent to upload endpoint. | Set `Content-Type: multipart/form-data`. |
| `429` | `RATE_LIMIT_EXCEEDED` | Request threshold breached. | Back off and retry after 60 seconds. |
| `502` | `ML_SERVICE_UNAVAILABLE` | Node.js gateway unable to reach Flask engine. | Ensure Flask service is running on port 5001. |
| `500` | `INTERNAL_SERVER_ERROR`| Unhandled server exception. | Inspect backend server error logs. |
