from fastapi import APIRouter
from pydantic import BaseModel
from services.advice_service import get_financial_advice

router = APIRouter()

class AdviceRequest(BaseModel):
    user_id: str
    question: str

@router.post("/ask")
async def ask_advice(request: AdviceRequest):
    advice = await get_financial_advice(request.user_id, request.question)
    return {"advice": advice}
