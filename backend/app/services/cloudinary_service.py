import logging
import os
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

try:
    import cloudinary
    import cloudinary.uploader
    import cloudinary.api
    CLOUDINARY_AVAILABLE = True
except ImportError:
    cloudinary = None
    CLOUDINARY_AVAILABLE = False
    logger.warning("Cloudinary package not installed. Cloud image upload features are disabled.")

from app.core.config import settings

# Configure Cloudinary
if CLOUDINARY_AVAILABLE and cloudinary:
    if settings.cloudinary_url:
        os.environ["CLOUDINARY_URL"] = settings.cloudinary_url
        cloudinary.reset_config()

    if settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret:
        cloudinary.config(
            cloud_name=settings.cloudinary_cloud_name,
            api_key=settings.cloudinary_api_key,
            api_secret=settings.cloudinary_api_secret,
            secure=True
        )


class CloudinaryService:
    @staticmethod
    def is_configured() -> bool:
        """Check if Cloudinary credentials are set up."""
        if not CLOUDINARY_AVAILABLE or not cloudinary:
            return False
        config = cloudinary.config()
        return bool(config.cloud_name and config.api_key and config.api_secret)

    @staticmethod
    def ping() -> bool:
        """Verify connectivity to Cloudinary."""
        if not CLOUDINARY_AVAILABLE or not cloudinary:
            return False
        try:
            res = cloudinary.api.ping()
            return res.get("status") == "ok"
        except Exception as e:
            logger.error("Cloudinary ping failed: %s", e)
            return False

    @staticmethod
    def upload_image(
        file: Any,
        folder: str = "avatars",
        public_id: Optional[str] = None,
        overwrite: bool = True
    ) -> Dict[str, Any]:
        """
        Upload an image (avatar, thumbnail, diagram) to Cloudinary.
        Accepts a file-like object, bytes, or file path.
        """
        upload_params: Dict[str, Any] = {
            "folder": f"exam_prep_platform/{folder}",
            "resource_type": "image",
            "overwrite": overwrite,
        }
        if public_id:
            upload_params["public_id"] = public_id

        result = cloudinary.uploader.upload(file, **upload_params)
        return {
            "public_id": result.get("public_id"),
            "url": result.get("secure_url") or result.get("url"),
            "format": result.get("format"),
            "width": result.get("width"),
            "height": result.get("height"),
            "bytes": result.get("bytes"),
        }

    @staticmethod
    def upload_document(
        file: Any,
        folder: str = "resources",
        public_id: Optional[str] = None,
        overwrite: bool = True
    ) -> Dict[str, Any]:
        """
        Upload a document (PDF, question paper, notes) to Cloudinary.
        """
        upload_params: Dict[str, Any] = {
            "folder": f"exam_prep_platform/{folder}",
            "resource_type": "auto",
            "overwrite": overwrite,
        }
        if public_id:
            upload_params["public_id"] = public_id

        result = cloudinary.uploader.upload(file, **upload_params)
        return {
            "public_id": result.get("public_id"),
            "url": result.get("secure_url") or result.get("url"),
            "format": result.get("format"),
            "bytes": result.get("bytes"),
            "resource_type": result.get("resource_type"),
        }

    @staticmethod
    def delete_asset(public_id: str, resource_type: str = "image") -> bool:
        """Delete an asset from Cloudinary by its public_id."""
        try:
            res = cloudinary.uploader.destroy(public_id, resource_type=resource_type)
            return res.get("result") == "ok"
        except Exception as e:
            logger.error("Failed to delete Cloudinary asset %s: %s", public_id, e)
            return False


cloudinary_service = CloudinaryService()
