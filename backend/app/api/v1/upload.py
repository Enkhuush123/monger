import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Response
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import UploadedImage

router = APIRouter()

ALLOWED_MIME_BY_EXT = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB


@router.post("/image")
async def upload_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Утас эсвэл компьютерээс зураг шууд хуулж баазад хадгалах API
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Файлын нэр олдсонгүй")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_MIME_BY_EXT:
        raise HTTPException(
            status_code=400,
            detail=f"Зөвшөөрөгдөөгүй файлын төрөл: {ext}. Зөвхөн JPG, PNG, WEBP, GIF зөвшөөрөгдөнө."
        )

    unique_filename = f"{uuid.uuid4().hex[:12]}_{file.filename.replace(' ', '_')}"
    content_type = file.content_type or ALLOWED_MIME_BY_EXT[ext]
    if not content_type.startswith("image/"):
        content_type = ALLOWED_MIME_BY_EXT[ext]

    try:
        content = await file.read()
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="Файлын хэмжээ 15MB-аас хэтрэхгүй байх ёстой.")

        db_img = UploadedImage(
            filename=unique_filename,
            content_type=content_type,
            data=content,
        )
        db.add(db_img)
        db.commit()
        db.refresh(db_img)

        return {
            "success": True,
            "id": db_img.id,
            "filename": unique_filename,
            "url": f"/api/v1/upload/image/{db_img.id}",
            "size": len(content),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Зураг хадгалахад алдаа гарлаа: {str(e)}")


@router.get("/image/{image_id}")
def get_uploaded_image(image_id: int, db: Session = Depends(get_db)):
    img = db.query(UploadedImage).filter(UploadedImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Зураг олдсонгүй")

    return Response(
        content=img.data,
        media_type=img.content_type or "image/jpeg",
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )
