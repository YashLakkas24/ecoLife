from fastapi import APIRouter,UploadFile,File
from pathlib import Path
import shutil

router = APIRouter(
    prefix="/food",
    tags=["Food"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@router.post("/analyze")
async def analyze_food(image:UploadFile=File(...)):
    file_path=UPLOAD_DIR/image.filename

    with open(file_path,"wb")as buffer:
        shutil.copyfileobj(image.file,buffer)

    return {
        "success": True,
        "filename": image.filename,
        "content_type": image.content_type,
        "message": "Image uploaded successfully"
    }