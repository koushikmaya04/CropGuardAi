"""Prediction Service module for AI Smart Crop Disease Detection.

Implements the PredictionService singleton managing model lifecycle,
inference on preprocessed tensors, top-k prediction generation,
and demo-mode fallback when weights are not yet present.
"""

import logging
import os
import random
from typing import Any, Dict, List, Optional
import numpy as np

from app.models.disease_info import DISEASE_INFO

logger = logging.getLogger(__name__)


# Exact 38 PlantVillage classes
PLANTVILLAGE_CLASSES: List[str] = sorted([
    "Apple___Apple_scab",
    "Apple___Black_rot",
    "Apple___Cedar_apple_rust",
    "Apple___healthy",
    "Blueberry___healthy",
    "Cherry_(including_sour)___Powdery_mildew",
    "Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
    "Corn_(maize)___Common_rust_",
    "Corn_(maize)___Northern_Leaf_Blight",
    "Corn_(maize)___healthy",
    "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    "Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)",
    "Peach___Bacterial_spot",
    "Peach___healthy",
    "Pepper,_bell___Bacterial_spot",
    "Pepper,_bell___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch",
    "Strawberry___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy",
])


class PredictionService:
    """Singleton service for crop disease predictions using EfficientNetB3."""

    _instance: Optional["PredictionService"] = None

    def __init__(self) -> None:
        if PredictionService._instance is not None:
            raise RuntimeError(
                "PredictionService is a singleton. Call PredictionService.get_instance() instead."
            )

        self.model = None
        # Must be in sorted alphabetical order matching TensorFlow dataset conventions
        self.class_names: List[str] = list(PLANTVILLAGE_CLASSES)
        default_model_path = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
            "models",
            "efficientnetb3_plantvillage.h5",
        )
        self.model_path: str = os.environ.get("MODEL_PATH", default_model_path)
        self.is_loaded: bool = False

    @classmethod
    def get_instance(cls) -> "PredictionService":
        """Retrieve the singleton instance of PredictionService."""
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def load_model(self) -> bool:
        """Attempt to load the Keras/TensorFlow model from disk.

        If the file does not exist or fails to load, gracefully falls back to demo mode.

        Returns:
            bool: True if loaded successfully, False if using demo mode.
        """
        if not os.path.exists(self.model_path):
            logger.warning("Model not found at %s. Using demo mode.", self.model_path)
            self.model = None
            self.is_loaded = False
            return False

        try:
            import tensorflow as tf

            logger.info("Loading TensorFlow model from: %s", self.model_path)
            self.model = tf.keras.models.load_model(self.model_path, compile=False)
            self.is_loaded = True
            logger.info("Model loaded successfully.")
            return True
        except Exception as exc:
            logger.warning(
                "Model failed to load from %s: %s. Using demo mode.",
                self.model_path,
                str(exc),
            )
            self.model = None
            self.is_loaded = False
            return False

    def predict(self, image_array: np.ndarray) -> Dict[str, Any]:
        """Perform disease prediction on preprocessed image array (shape: 1, 224, 224, 3).

        Args:
            image_array: Normalized numpy array ready for inference.

        Returns:
            dict containing:
                - class_name (str)
                - confidence (float)
                - top_predictions (list of dicts)
                - disease_info (dict)
        """
        if self.is_loaded and self.model is not None:
            try:
                # Perform real inference
                predictions = self.model.predict(image_array, verbose=0)
                scores = predictions[0]

                # Top-5 indices sorted by highest probability
                top_indices = np.argsort(scores)[::-1][:5]

                top_predictions = [
                    {
                        "class": self.class_names[idx],
                        "confidence": round(float(scores[idx]), 4),
                    }
                    for idx in top_indices
                ]

                primary_idx = int(top_indices[0])
                predicted_class = self.class_names[primary_idx]
                confidence = float(scores[primary_idx])

                info = DISEASE_INFO.get(predicted_class, {})

                return {
                    "class_name": predicted_class,
                    "confidence": round(confidence, 4),
                    "top_predictions": top_predictions,
                    "disease_info": info,
                }
            except Exception as exc:
                logger.error("Inference failure, falling back to demo mode: %s", str(exc))

        # Demo mode fallback: pick a class with fake confidence 0.87
        demo_class = random.choice(self.class_names)
        fake_confidence = 0.87

        # Pick 4 other distinct classes for top-5
        other_classes = [c for c in self.class_names if c != demo_class]
        sampled_others = random.sample(other_classes, 4)
        remaining_scores = [0.06, 0.04, 0.02, 0.01]

        top_predictions = [{"class": demo_class, "confidence": fake_confidence}]
        for cls_name, score in zip(sampled_others, remaining_scores):
            top_predictions.append({"class": cls_name, "confidence": score})

        info = DISEASE_INFO.get(demo_class, {})

        return {
            "class_name": demo_class,
            "confidence": fake_confidence,
            "top_predictions": top_predictions,
            "disease_info": info,
        }

    def get_status(self) -> Dict[str, Any]:
        """Return diagnostic health and status information about the model."""
        return {
            "is_loaded": self.is_loaded,
            "model_path": self.model_path,
            "num_classes": len(self.class_names),
            "class_names": self.class_names,
        }
