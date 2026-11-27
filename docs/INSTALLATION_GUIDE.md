# Installation Guide

This document provides a comprehensive, step-by-step installation and deployment guide for the **AI Smart Crop Disease Detection System**. Follow these instructions to set up the complete environment on a local development machine or production host.

---

## 1. Prerequisites Check

Before commencing installation, ensure your operating environment satisfies the following minimum hardware and software prerequisites:

### Software Requirements
| Tool / Runtime | Minimum Version | Recommended Version | Verification Command |
| :--- | :--- | :--- | :--- |
| **Node.js** | `v18.0.0` | `v20.x` LTS | `node -v` |
| **npm** | `v9.0.0` | `v10.x` | `npm -v` |
| **Python** | `3.10.0` | `3.10.12` or `3.11.x` | `python --version` |
| **PostgreSQL** | `14.0` | `15.x` or `16.x` | `psql --version` |
| **Git** | `2.30.0` | Latest | `git --version` |

### Hardware Requirements
- **RAM**: Minimum 8 GB (16 GB recommended for local deep learning model training).
- **Disk Storage**: At least 5 GB free disk space (15 GB if downloading the full PlantVillage training dataset).
- **GPU (Optional)**: NVIDIA GPU with CUDA 11.8+ and cuDNN 8.6+ for accelerated training and sub-30ms inference. (Standard multi-core CPUs run inference comfortably in ~130ms).

---

## 2. PostgreSQL Setup and Database Creation

### Step 2.1: Start PostgreSQL Service
Ensure the PostgreSQL server daemon is active:

- **On Windows**:
  Press `Win + R`, type `services.msc`, locate `postgresql-x64-15` (or your installed version), and ensure Status is **Running**.
- **On Linux (Ubuntu/Debian)**:
  ```bash
  sudo systemctl start postgresql
  sudo systemctl enable postgresql
  ```

### Step 2.2: Create Database and User
Open your terminal or PostgreSQL CLI (`psql`):

```bash
psql -U postgres
```
*(Enter your postgres superuser password when prompted).*

Execute the following SQL statements to initialize the database:

```sql
-- 1. Create target database
CREATE DATABASE plant_db;

-- 2. Grant permissions
GRANT ALL PRIVILEGES ON DATABASE plant_db TO postgres;

-- 3. Connect to the database to ensure it functions
\c plant_db;

-- 4. Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 5. Exit psql
\q
```

### Step 2.3: Configure Root Environment
Ensure the root `.env` file at `C:\Users\koush\OneDrive\Desktop\AI_Smart_Crop_Disease_Detection\.env` contains your correct database credentials:

```ini
DATABASE_URL="postgresql://postgres:admin@localhost:5432/plant_db"
```
*(Replace `admin` with your actual PostgreSQL password if different).*

---

## 3. ML Service Setup (Python & Flask)

The Machine Learning Service executes tensor preprocessing and runs the EfficientNetB3 deep neural network.

### Step 3.1: Navigate and Create Virtual Environment
Open a terminal in the root project folder:

```bash
cd ml-service
python -m venv .venv
```

### Step 3.2: Activate the Virtual Environment
- **On Windows (PowerShell)**:
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
  *(If you encounter a PowerShell execution policy restriction, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` and re-run the activation script).*
- **On macOS / Linux**:
  ```bash
  source .venv/bin/activate
  ```

### Step 3.3: Upgrade PIP and Install Dependencies
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Verify key libraries are available:
```bash
python -c "import tensorflow as tf; import flask; print('TensorFlow:', tf.__version__, 'Flask:', flask.__version__)"
```

### Step 3.4: Configure ML Service Environment
Create an `.env` file in the `ml-service/` folder:

```ini
PORT=5001
HOST=0.0.0.0
MODEL_PATH=models/efficientnetb3_plantvillage.h5
FALLBACK_DEMO_MODE=true
```

*(Note: `FALLBACK_DEMO_MODE=true` ensures the service operates with realistic algorithmic image diagnosis even before you download or train the full 50MB model weights file).*

### Step 3.5: Start the ML Service
```bash
python src/app.py
```
Expected output:
```text
 * Serving Flask app 'src.app'
 * Debug mode: off
 * Loading EfficientNetB3 inference engine...
 * Running on http://127.0.0.1:5001
 * ML Microservice is ready for inference requests!
```

Keep this terminal active.

---

## 4. Backend Setup (Node.js, Express & Drizzle ORM)

The Backend acts as the API Gateway, handling authentication, image buffering, Drizzle ORM persistence, and routing.

### Step 4.1: Install Node Dependencies
Open a new terminal window:

```bash
cd backend
npm install
```

### Step 4.2: Configure Backend Environment
Create `backend/.env`:

```ini
PORT=5000
DATABASE_URL="postgresql://postgres:admin@localhost:5432/plant_db"
JWT_SECRET="academic_crop_disease_super_secret_jwt_key_2026"
ML_SERVICE_URL="http://localhost:5001"
UPLOAD_DIR="../uploads"
CORS_ORIGIN="http://localhost:3000"
NODE_ENV="development"
```

### Step 4.3: Synchronize Database Schema with Drizzle
Run Drizzle Kit to push the relational schema (`users`, `diseases`, `predictions`) to PostgreSQL:

```bash
npx drizzle-kit push
```
Expected output:
```text
[✓] Changes applied successfully!
  - Created table: users
  - Created table: diseases
  - Created table: predictions
  - Created indexes: users_email_idx, diseases_code_idx, predictions_user_id_idx...
```

### Step 4.4: Seed the Disease Knowledge Base
Seed all 38 verified PlantVillage pathologies, symptoms, and treatment regimens into PostgreSQL:

```bash
npm run db:seed
```
Expected output:
```text
[✓] Seeding complete! 38 crop disease entities successfully inserted into 'diseases'.
```

### Step 4.5: Start the Backend Development Server
```bash
npm run dev
```
Expected output:
```text
[server]: API Gateway initialized on http://localhost:5000
[db]: PostgreSQL connection pool active on plant_db
[ml]: Connected to ML Microservice at http://localhost:5001
```

Keep this terminal active.

---

## 5. Frontend Setup (Vanilla TypeScript & Web Client)

The Frontend is a zero-bloat Single Page Application delivering glassmorphic cards, image upload dropzones, and real-time radar gauges.

### Step 5.1: Install Frontend Dependencies & Tools
Open a third terminal window:

```bash
cd frontend
npm install
```

### Step 5.2: Compile TypeScript Code
Compile the client TypeScript modules into browser-executable JavaScript:

```bash
npm run build
```
*(Or run `npm run watch` to automatically recompile upon saving files).*

### Step 5.3: Start the Web Client Server
Run the local static development server:

```bash
npm run serve
```
*(Or use `npx serve -p 3000` / `npx live-server --port=3000`).*

Expected output:
```text
 Serving!                                
 - Local:    http://localhost:3000       
 - Network:  http://192.168.1.10:3000    
```

Open `http://localhost:3000` in Google Chrome, Microsoft Edge, or Firefox.

---

## 6. Training the Model (Optional)

If you wish to train the **EfficientNetB3** deep neural network from scratch using the full PlantVillage dataset rather than utilizing pre-trained weights or the built-in fallback mode:

### Step 6.1: Obtain the PlantVillage Dataset
1. Download the dataset from Kaggle: [PlantVillage Dataset (54,303 Images)](https://www.kaggle.com/datasets/emmarex/plantdisease).
2. Extract the archive into `ml-service/dataset/` such that the folder hierarchy is organized by class:
   ```text
   ml-service/dataset/
   ├── Apple___Apple_scab/
   ├── Apple___Black_rot/
   ├── Apple___Cedar_apple_rust/
   ├── Apple___healthy/
   ├── ...
   └── Tomato___healthy/
   ```

### Step 6.2: Execute the Two-Phase Training Script
Run the automated transfer learning pipeline:

```bash
cd ml-service
.venv\Scripts\Activate.ps1
python src/train.py --data_dir dataset/ --epochs 25 --batch_size 32 --img_size 300
```

### Training Pipeline Execution Details:
- **Phase 1 (Epochs 1–5)**: Feature extraction with frozen EfficientNetB3 backbone ($\eta = 10^{-3}$).
- **Phase 2 (Epochs 6–25)**: Fine-tuning top 40% of layers with Cosine Annealing learning rate schedule ($\eta = 10^{-4} \to 10^{-6}$).
- **Artifact Serialization**: The best model weights will be saved automatically to:
  `ml-service/models/efficientnetb3_plantvillage.h5`.

Once complete, update `ml-service/.env`:
```ini
FALLBACK_DEMO_MODE=false
```
and restart the ML service.

---

## 7. Verification Steps

Perform this verification sequence to guarantee every subsystem is fully operational:

### 1. ML Service Health Probe
Run this command in a terminal:
```bash
curl http://localhost:5001/ml/health
```
Verify the JSON response returns `"status": "healthy"`.

### 2. Backend Disease Catalog Probe
```bash
curl http://localhost:5000/api/diseases
```
Verify that the output contains 38 diseases with full descriptions.

### 3. User Registration Verification
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test.farmer@agritech.org","password":"Password123!","fullName":"Test Farmer"}'
```
Verify that a `201 Created` status with a JWT token is returned.

### 4. End-to-End Image Diagnosis Test
1. Open `http://localhost:3000` in your browser.
2. Drag and drop any crop leaf image (e.g., a tomato leaf) into the dropzone.
3. Click **Analyze Leaf Sample**.
4. Observe the diagnosis card display the predicted condition, confidence percentage bar, scientific pathogen classification, and cultural/chemical treatment recommendations.
5. In PostgreSQL, verify the diagnosis audit record was saved:
   ```sql
   psql -U postgres -d plant_db -c "SELECT id, confidence, created_at FROM predictions ORDER BY created_at DESC LIMIT 1;"
   ```

---

## 8. Common Issues and Fixes

### Issue 1: `FATAL: password authentication failed for user "postgres"`
- **Cause**: Incorrect database password in your `.env` connection string.
- **Fix**: Open `backend/.env` and root `.env`. Change `postgres:admin` to match your actual PostgreSQL password configured during PostgreSQL installation:
  `DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/plant_db"`

### Issue 2: `UnauthorizedAccess` / Script Execution Error on PowerShell
- **Symptom**: `.venv\Scripts\Activate.ps1 : File cannot be loaded because running scripts is disabled on this system.`
- **Fix**: Run PowerShell as Administrator and execute:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```

### Issue 3: `Error: connect ECONNREFUSED 127.0.0.1:5001`
- **Cause**: Node.js backend cannot reach the Python ML service.
- **Fix**: Verify that Terminal 1 running `python src/app.py` is active and listening on port 5001. Check for firewall blocks on localhost.

### Issue 4: `CUDA out of memory` during training
- **Cause**: The input resolution ($300 \times 300$) with batch size 32 exceeds available GPU VRAM.
- **Fix**: Reduce batch size in `train.py`:
  ```bash
  python src/train.py --batch_size 16
  ```
  or run with `--device cpu`.

### Issue 5: CORS Block in Browser Console
- **Symptom**: `Access to fetch at 'http://localhost:5000/api/...' from origin 'http://localhost:3000' has been blocked by CORS policy.`
- **Fix**: Check `backend/.env`. Ensure `CORS_ORIGIN="http://localhost:3000"` matches the exact origin and port of your frontend client.
