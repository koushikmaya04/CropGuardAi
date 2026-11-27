"""Image preprocessing module for AI Crop Disease Detection ML service.

Provides validation, preprocessing for CNN inference (EfficientNetB3),
and image metadata extraction using Pillow and NumPy.
"""

import io
import os
from typing import Dict, Any, Union
import numpy as np
from PIL import Image


class ImageProcessor:
    """Handles image validation, resizing, normalization, and metadata extraction."""

    ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
    ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
    MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
    TARGET_SIZE = (224, 224)

    @classmethod
    def validate_image(cls, file: Any) -> bool:
        """Validate that the given file or bytes object is a supported image within the 10MB limit.

        Args:
            file: FileStorage object, file-like object, or raw bytes.

        Returns:
            bool: True if valid, False otherwise.
        """
        if file is None:
            return False

        try:
            # Handle bytes directly
            if isinstance(file, (bytes, bytearray)):
                raw_bytes = bytes(file)
            elif hasattr(file, "read"):
                pos = file.tell() if hasattr(file, "tell") else 0
                raw_bytes = file.read()
                # Reset stream pointer
                if hasattr(file, "seek"):
                    file.seek(pos)
            else:
                return False

            # Check size
            size_bytes = len(raw_bytes)
            if size_bytes == 0 or size_bytes > cls.MAX_FILE_SIZE_BYTES:
                return False

            # Check filename extension if available (e.g. Flask FileStorage)
            filename = getattr(file, "filename", None)
            if filename:
                ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
                if ext not in cls.ALLOWED_EXTENSIONS:
                    return False

            # Verify image content and format using PIL
            with Image.open(io.BytesIO(raw_bytes)) as img:
                img.verify()
                fmt = (img.format or "").upper()
                if fmt not in cls.ALLOWED_FORMATS:
                    return False

            return True

        except Exception:
            return False

    @classmethod
    def preprocess_for_model(cls, image_bytes: Union[bytes, io.BytesIO, Any]) -> np.ndarray:
        """Convert raw image bytes to a normalized NumPy tensor ready for model inference.

        Processing steps:
        1. Read with PIL
        2. Convert to RGB color mode
        3. Resize to 224x224 using high-quality resampling
        4. Normalize pixel values to [0.0, 1.0]
        5. Expand dimensions to shape (1, 224, 224, 3)

        Args:
            image_bytes: Raw bytes or file-like object containing image data.

        Returns:
            np.ndarray: Batch array with shape (1, 224, 224, 3), dtype float32.

        Raises:
            ValueError: If image cannot be read or processed.
        """
        try:
            if isinstance(image_bytes, (bytes, bytearray)):
                buffer = io.BytesIO(image_bytes)
            elif hasattr(image_bytes, "read"):
                data = image_bytes.read()
                if hasattr(image_bytes, "seek"):
                    image_bytes.seek(0)
                buffer = io.BytesIO(data)
            else:
                raise ValueError("Unsupported image input type; expected bytes or file-like object")

            with Image.open(buffer) as img:
                # Convert color space to standard 3-channel RGB
                rgb_img = img.convert("RGB")
                # Resize to target input dimensions
                resampling_method = getattr(Image, "Resampling", Image).LANCZOS
                resized_img = rgb_img.resize(cls.TARGET_SIZE, resampling_method)
                # Convert to numpy array of float32 in [0, 255] (EfficientNet includes built-in Rescaling)
                arr = np.array(resized_img, dtype=np.float32)
                # Add batch dimension -> (1, 224, 224, 3)
                batched_arr = np.expand_dims(arr, axis=0)

                return batched_arr

        except Exception as exc:
            raise ValueError(f"Failed to preprocess image for model: {str(exc)}") from exc

    @classmethod
    def get_image_info(cls, image_bytes: Union[bytes, io.BytesIO, Any]) -> Dict[str, Any]:
        """Extract metadata (width, height, format, size_bytes) from image data.

        Args:
            image_bytes: Raw image bytes or file-like object.

        Returns:
            dict: {width: int, height: int, format: str, size_bytes: int}
        """
        if isinstance(image_bytes, (bytes, bytearray)):
            raw_bytes = bytes(image_bytes)
        elif hasattr(image_bytes, "read"):
            pos = image_bytes.tell() if hasattr(image_bytes, "tell") else 0
            raw_bytes = image_bytes.read()
            if hasattr(image_bytes, "seek"):
                image_bytes.seek(pos)
        else:
            raise ValueError("Input must be bytes or a file-like stream")

        size_bytes = len(raw_bytes)
        with Image.open(io.BytesIO(raw_bytes)) as img:
            return {
                "width": img.width,
                "height": img.height,
                "format": img.format or "UNKNOWN",
                "size_bytes": size_bytes,
            }
