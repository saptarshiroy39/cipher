from fastapi import APIRouter
from fastapi.responses import PlainTextResponse

from app.routes._helpers import FileUpload, get_name, read_file
from app.services.report.compare import compare

router = APIRouter(tags=["Report"])

ALGO_SUFFIXES = ("_CC_", "_PC_", "_VC_", "_PFC_", "_HC_", "_DC_", "_AES_", "_RC5_")


@router.post("/report")
async def report_route(original: FileUpload, recovered: FileUpload):
    report = compare(await read_file(original), await read_file(recovered))
    name = get_name(original)
    recovered_name = (recovered.filename or "").upper()
    suffix = next((s.strip("_") for s in ALGO_SUFFIXES if s in recovered_name), "")
    report_name = f"{name}_{suffix}_Report.txt" if suffix else f"{name}_Report.txt"
    return PlainTextResponse(
        content=report,
        headers={"Content-Disposition": f'attachment; filename="{report_name}"'},
    )
