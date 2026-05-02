import asyncio
import json
import logging
import os

import redis.asyncio as redis
import uvicorn
from fastapi import FastAPI

from jobs.process_document import process_document

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(title="Financial AI Worker")

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
QUEUE_KEY = "bull:document-processing:wait"
DATA_PREFIX = "bull:document-processing:"


@app.get("/health")
async def health():
    return {"status": "ok"}


async def poll_queue():
    """Poll BullMQ queue for jobs and process them."""
    client = redis.from_url(REDIS_URL)
    logger.info("Worker polling started on queue: %s", QUEUE_KEY)

    while True:
        try:
            # BullMQ stores job IDs in a list; pop from the right (FIFO)
            result = await client.brpop(QUEUE_KEY, timeout=5)
            if result is None:
                continue

            _, job_id = result
            job_id = job_id.decode() if isinstance(job_id, bytes) else job_id

            # Fetch job data from Redis
            job_data_raw = await client.get(f"{DATA_PREFIX}{job_id}")
            if not job_data_raw:
                logger.warning("Job %s has no data, skipping", job_id)
                continue

            job_data = json.loads(job_data_raw)
            payload = job_data.get("data", {})

            logger.info("Processing job %s for document %s", job_id, payload.get("documentId"))
            await process_document(payload)

        except Exception:
            logger.exception("Error processing job")
            await asyncio.sleep(2)


@app.on_event("startup")
async def startup():
    asyncio.create_task(poll_queue())


if __name__ == "__main__":
    port = int(os.getenv("WORKER_PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
