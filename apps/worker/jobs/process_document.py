import asyncio
import logging
import os

import httpx

logger = logging.getLogger(__name__)

API_URL = os.getenv("API_URL", "http://localhost:3001")

PIPELINE_STEPS = [
    ("classifying", "Classifying document type", 20),
    ("ocr", "Running OCR on scanned pages", 40),
    ("extracting", "Extracting financial data", 60),
    ("normalizing", "Normalizing extracted values", 80),
    ("validating", "Validating data integrity", 95),
]


async def update_status(document_id: str, status: str, step: str, progress: int):
    """Report status back to the API (best-effort)."""
    try:
        async with httpx.AsyncClient() as client:
            await client.patch(
                f"{API_URL}/documents/{document_id}/job-status",
                json={"status": status, "step": step, "progress": progress},
                timeout=5.0,
            )
    except Exception:
        logger.debug("Could not update status for %s (API may not support this yet)", document_id)


async def process_document(payload: dict):
    """Simulate the document processing pipeline."""
    document_id = payload.get("documentId", "unknown")
    filename = payload.get("filename", "unknown")

    logger.info("=== Starting pipeline for %s (%s) ===", document_id, filename)

    for status, description, progress in PIPELINE_STEPS:
        logger.info("[%s] Step: %s - %s (%d%%)", document_id, status, description, progress)
        await update_status(document_id, status, description, progress)
        # Simulate processing time
        await asyncio.sleep(2)

    logger.info("[%s] Step: completed - Pipeline finished (100%%)", document_id)
    await update_status(document_id, "completed", "Done", 100)

    logger.info("=== Completed pipeline for %s ===", document_id)
    return {"documentId": document_id, "status": "completed"}
