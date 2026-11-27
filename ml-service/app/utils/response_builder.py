"""Standardized API response builders for the ML service."""

from typing import Any, Dict, List, Optional


def success_response(data: Any, message: str = "Success") -> Dict[str, Any]:
    """Build a standard successful response dictionary.

    Args:
        data: Payload data to return.
        message: Optional human-readable message.

    Returns:
        dict: Standardized success JSON structure.
    """
    return {
        "status": "success",
        "message": message,
        "data": data,
    }


def error_response(
    message: str, code: int = 400, details: Optional[Any] = None
) -> Dict[str, Any]:
    """Build a standard error response dictionary.

    Args:
        message: Error explanation string.
        code: HTTP status code or domain error code.
        details: Optional additional error diagnostics.

    Returns:
        dict: Standardized error JSON structure.
    """
    response: Dict[str, Any] = {
        "status": "error",
        "code": code,
        "message": message,
    }
    if details is not None:
        response["details"] = details
    return response


def prediction_response(
    class_name: str,
    confidence: float,
    disease_info: Dict[str, Any],
    top_predictions: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """Build a standardized prediction payload.

    Args:
        class_name: Predicted PlantVillage class label.
        confidence: Prediction probability score (0.0 to 1.0).
        disease_info: Detailed agricultural metadata for the predicted class.
        top_predictions: Top-K predicted classes with confidence scores.

    Returns:
        dict: Standardized prediction response structure.
    """
    return {
        "status": "success",
        "data": {
            "class_name": class_name,
            "confidence": round(float(confidence), 4),
            "disease_info": disease_info,
            "top_predictions": top_predictions,
        },
    }
