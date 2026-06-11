from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.user_service import authenticate_user, get_user_profile, register_new_user
from services.bank_account_service import verify_account_pan
from datetime import datetime

router = APIRouter()

class LoginRequest(BaseModel):
    username: str
    password: str

class RegistrationRequest(BaseModel):
    account_number: str
    pan_number: str
    username: str
    password: str

class VerifyAccountRequest(BaseModel):
    account_number: str
    pan_number: str

@router.post("/login")
async def login(request: LoginRequest):
    """Authenticate user and return profile with eligibility score"""
    user_profile = authenticate_user(request.username, request.password)
    
    if not user_profile:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    return {
        "success": True,
        "message": "Login successful",
        "user": user_profile
    }

@router.get("/profile/{username}")
async def get_profile(username: str):
    """Get user profile with eligibility score"""
    profile = get_user_profile(username)
    
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    
    return profile

@router.post("/verify-account")
async def verify_account(request: VerifyAccountRequest):
    """Verify account number and PAN number match"""
    result = verify_account_pan(request.account_number, request.pan_number)
    
    if not result['success']:
        raise HTTPException(status_code=400, detail=result['message'])
    
    return result

@router.post("/register")
async def register(request: RegistrationRequest):
    """Register new user with account verification"""
    user_data = {
        "account_number": request.account_number,
        "pan_number": request.pan_number,
        "username": request.username,
        "password": request.password,
        "registered_date": datetime.now().isoformat()
    }
    
    result = register_new_user(user_data)
    
    if not result['success']:
        raise HTTPException(status_code=400, detail=result['message'])
    
    return result

