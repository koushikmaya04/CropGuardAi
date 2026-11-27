"""Flask routes for crop disease prediction and health diagnostics."""

import logging
from flask import Blueprint, request, jsonify
from app.preprocessing.image_processor import ImageProcessor
from app.services.prediction_service import PredictionService
from app.utils.response_builder import (
    success_response,
    error_response,
    prediction_response,
)

logger = logging.getLogger(__name__)

prediction_bp = Blueprint("prediction_bp", __name__, url_prefix="/ml")


@prediction_bp.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint providing status of the ML prediction service."""
    try:
        service = PredictionService.get_instance()
        status = service.get_status()
        return jsonify(
            success_response(
                data=status,
                message="Prediction service is healthy and operational.",
            )
        ), 200
    except Exception as exc:
        logger.error("Health check error: %s", str(exc))
        return jsonify(
            error_response(
                message="Health check failed.",
                code=500,
                details=str(exc),
            )
        ), 500


@prediction_bp.route("/predict", methods=["POST"])
def predict():
    """Predict crop disease from an uploaded leaf image.

    Expects:
        multipart/form-data with an 'image' (or 'file') file field.

    Returns:
        JSON response with predicted class, confidence, top predictions,
        and full agricultural disease info.
    """
    # Accept both 'image' and 'file' field names for flexibility
    file = None
    if "image" in request.files:
        file = request.files["image"]
    elif "file" in request.files:
        file = request.files["file"]

    if file is None:
        return jsonify(
            error_response(
                message="Missing 'image' field in multipart/form-data request.",
                code=400,
            )
        ), 400

    if file.filename == "":
        return jsonify(
            error_response(
                message="No selected file provided.",
                code=400,
            )
        ), 400

    # Read image bytes early so both validate and preprocess use the same data
    image_bytes = file.read()
    
    if len(image_bytes) == 0:
        return jsonify(
            error_response(
                message="Uploaded file is empty.",
                code=400,
            )
        ), 400

    # Validate image format and size
    if not ImageProcessor.validate_image(image_bytes):
        return jsonify(
            error_response(
                message=(
                    "Invalid image. Supported formats are JPG, JPEG, PNG, WEBP, "
                    "and file size must be under 10MB."
                ),
                code=400,
            )
        ), 400

    try:
        # Preprocess image into normalized batch tensor (1, 224, 224, 3)
        tensor = ImageProcessor.preprocess_for_model(image_bytes)

        # Execute prediction via PredictionService
        service = PredictionService.get_instance()
        prediction = service.predict(tensor)

        return jsonify(
            prediction_response(
                class_name=prediction["class_name"],
                confidence=prediction["confidence"],
                disease_info=prediction["disease_info"],
                top_predictions=prediction["top_predictions"],
            )
        ), 200

    except ValueError as val_err:
        logger.warning("Image processing error: %s", str(val_err))
        return jsonify(
            error_response(
                message=str(val_err),
                code=422,
            )
        ), 422
    except Exception as exc:
        logger.exception("Unexpected error during disease prediction: %s", str(exc))
        return jsonify(
            error_response(
                message="Internal server error during prediction.",
                code=500,
                details=str(exc),
            )
        ), 500
