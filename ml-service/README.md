# AI Smart Crop Disease Detection - Machine Learning Service

This microservice provides deep learning-based crop disease identification for 38 disease and healthy crop classes using transfer learning with an **EfficientNetB3** convolutional neural network trained on the benchmark **PlantVillage** dataset.

---

## Architecture Overview

- **Framework**: Python 3.10+, Flask, TensorFlow 2.x, Keras
- **Backbone**: EfficientNetB3 pre-trained on ImageNet
- **Input Dimensions**: 224 x 224 x 3 (RGB, normalized to [0, 1])
- **Classification Output**: 38 PlantVillage classes (Softmax)
- **Fallback / Demo Mode**: Automatic graceful fallback to demo mode when `.h5` model weights have not yet been placed in the `models/` folder, allowing frontend and API integration testing immediately.

---

## Directory Structure

```
ml-service/
├── .env.example                     # Sample environment configuration
├── README.md                        # Documentation and guides
├── requirements.txt                 # Python package dependencies
├── app.py                           # Flask app server entrypoint
├── app/
│   ├── __init__.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── disease_info.py          # Complete 38-class agricultural database
│   ├── preprocessing/
│   │   ├── __init__.py
│   │   └── image_processor.py       # Validation, PIL conversion, and normalization
│   ├── routes/
│   │   ├── __init__.py
│   │   └── prediction.py            # /ml/health and /ml/predict endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   └── prediction_service.py    # Singleton managing inference and demo mode
│   └── utils/
│       ├── __init__.py
│       └── response_builder.py      # Standardized JSON response formatters
├── models/
│   └── .gitkeep                     # Directory for efficientnetb3_plantvillage.h5
└── training/
    ├── __init__.py
    ├── train.py                     # Two-phase transfer learning training script
    └── evaluate.py                  # Evaluation, confusion matrix, and metrics
```

---

## 1. Installation

Create and activate a virtual environment, then install dependencies:

### On Windows (PowerShell):
```powershell
cd ml-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

### On Linux / macOS:
```bash
cd ml-service
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

### Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default parameters:
- `ML_PORT`: 5000
- `MODEL_PATH`: `models/efficientnetb3_plantvillage.h5`

---

## 2. Dataset Preparation

Download the **PlantVillage** dataset (e.g. from Kaggle or official open sources). Ensure the folder structure has the 38 standard subdirectories:

```
PlantVillage/
  Apple___Apple_scab/
  Apple___Black_rot/
  Apple___Cedar_apple_rust/
  Apple___healthy/
  Blueberry___healthy/
  Cherry_(including_sour)___Powdery_mildew/
  Cherry_(including_sour)___healthy/
  Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot/
  Corn_(maize)___Common_rust_/
  Corn_(maize)___Northern_Leaf_Blight/
  Corn_(maize)___healthy/
  Grape___Black_rot/
  Grape___Esca_(Black_Measles)/
  Grape___Leaf_blight_(Isariopsis_Leaf_Spot)/
  Grape___healthy/
  Orange___Haunglongbing_(Citrus_greening)/
  Peach___Bacterial_spot/
  Peach___healthy/
  Pepper,_bell___Bacterial_spot/
  Pepper,_bell___healthy/
  Potato___Early_blight/
  Potato___Late_blight/
  Potato___healthy/
  Raspberry___healthy/
  Soybean___healthy/
  Squash___Powdery_mildew/
  Strawberry___Leaf_scorch/
  Strawberry___healthy/
  Tomato___Bacterial_spot/
  Tomato___Early_blight/
  Tomato___Late_blight/
  Tomato___Leaf_Mold/
  Tomato___Septoria_leaf_spot/
  Tomato___Spider_mites Two-spotted_spider_mite/
  Tomato___Target_Spot/
  Tomato___Tomato_Yellow_Leaf_Curl_Virus/
  Tomato___Tomato_mosaic_virus/
  Tomato___healthy/
```

---

## 3. Training the Model

Run the training pipeline with transfer learning:

```bash
python training/train.py --dataset_path /path/to/PlantVillage --epochs 30 --batch_size 32
```

### Training Pipeline Details:
1. **Phase 1 (Epochs 1-5)**: Frozen EfficientNetB3 backbone, Adam optimizer ($\text{lr} = 10^{-3}$), training top dense classification layers with Dropout ($0.3$) and Batch Normalization.
2. **Phase 2 (Epochs 6-30)**: Fine-tuning top 30 backbone layers, Adam optimizer ($\text{lr} = 10^{-4}$), with `EarlyStopping` (patience 5) and `ReduceLROnPlateau`.
3. **Artifacts Produced**:
   - Model saved to: `models/efficientnetb3_plantvillage.h5`
   - Learning curves plotted to: `models/training_history.png`

---

## 4. Model Evaluation & Benchmarking

Evaluate a saved model against a test set or validation directory:

```bash
python training/evaluate.py --dataset_path /path/to/PlantVillage --model_path models/efficientnetb3_plantvillage.h5
```

Outputs:
- Confusion matrix heatmap: `models/confusion_matrix.png`
- Detailed classification report: `models/classification_report.txt` and `models/classification_report.csv`
- Macro and weighted Precision, Recall, and F1 scores printed in the console.

---

## 5. Running the Flask ML Service

Start the Flask server:

```bash
python app.py
```

The server binds to `http://0.0.0.0:5000`.

---

## 6. API Endpoints Documentation

### 1. Root / Service Info
- **URL**: `GET /`
- **Response**:
  ```json
  {
    "service": "AI Crop Disease Detection ML Service",
    "version": "1.0.0",
    "status": "running",
    "endpoints": {
      "health": "/ml/health",
      "predict": "/ml/predict [POST, multipart/form-data 'image']"
    }
  }
  ```

---

### 2. Service Health & Diagnostics
- **URL**: `GET /ml/health`
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Prediction service is healthy and operational.",
    "data": {
      "is_loaded": true,
      "model_path": "C:\\path\\models\\efficientnetb3_plantvillage.h5",
      "num_classes": 38,
      "class_names": [
        "Apple___Apple_scab",
        "Apple___Black_rot",
        "..."
      ]
    }
  }
  ```

---

### 3. Predict Crop Disease
- **URL**: `POST /ml/predict`
- **Content-Type**: `multipart/form-data`
- **Form Field**: `image` (binary image file: `.jpg`, `.jpeg`, `.png`, or `.webp`, $\le 10\text{MB}$)

#### Example cURL:
```bash
curl -X POST http://localhost:5000/ml/predict \
  -F "image=@/path/to/leaf_photo.jpg"
```

#### Example Success Response (HTTP 200):
```json
{
  "status": "success",
  "data": {
    "class_name": "Tomato___Early_blight",
    "confidence": 0.9421,
    "top_predictions": [
      { "class": "Tomato___Early_blight", "confidence": 0.9421 },
      { "class": "Tomato___Target_Spot", "confidence": 0.0384 },
      { "class": "Tomato___Late_blight", "confidence": 0.0121 },
      { "class": "Tomato___Septoria_leaf_spot", "confidence": 0.0051 },
      { "class": "Tomato___Leaf_Mold", "confidence": 0.0023 }
    ],
    "disease_info": {
      "crop": "Tomato",
      "disease": "Early Blight",
      "is_healthy": false,
      "description": "Tomato early blight is caused by the fungal pathogen Alternaria linariae...",
      "symptoms": [
        "Circular brown lesions with concentric rings initiating on oldest bottom leaves",
        "Surrounding tissue chlorosis leading to progressive yellowing and leaf collapse upward",
        "Dark, sunken, leathery lesions at the stem end of green and ripe tomato fruits"
      ],
      "causes": "Alternaria fungus persisting in soil debris and nightshade weeds...",
      "treatment": [
        "Apply protective fungicides (chlorothalonil, mancozeb, copper) starting at transplanting",
        "Use translaminar fungicides (difenoconazole, azoxystrobin) during high disease pressure",
        "Prune lowest 12-18 inches of foliage once plant is established"
      ],
      "prevention": [
        "Select tolerant or resistant tomato cultivars",
        "Apply thick organic or plastic mulch around the plant base",
        "Rotate crops on a 3-year cycle with non-solanaceous vegetables"
      ],
      "severity": "Medium",
      "affected_parts": ["Leaves", "Stems", "Fruit"]
    }
  }
}
```

#### Example Error Response (HTTP 400):
```json
{
  "status": "error",
  "code": 400,
  "message": "Invalid image. Supported formats are JPG, JPEG, PNG, WEBP, and file size must be under 10MB."
}
```
