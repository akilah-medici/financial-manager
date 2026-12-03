from fastapi import APIRouter, FastAPI
from routes import route_files

from .route_files import *

router = APIRouter()

router.include_router(route_files.files_router)
