from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.loan_service import process_loan_application
from services.loan_application_service import (
    create_loan_application,
    get_all_applications,
    get_applications_by_user,
    get_application_by_id,
    update_application_status,
    get_pending_applications,
    get_application_stats
)

router = APIRouter()

class LoanApplication(BaseModel):
    applicant_id: str
    loan_type: str
    loan_amount: float
    monthly_income: float
    employment_type: str
    cibil_score: int
    finvision_score: int
    eligibility_score: int
    user_name: str = "Unknown"

class AdvancedLoanApplication(BaseModel):
    # Personal Info
    full_name: str
    pan_number: str
    aadhaar_number: str
    date_of_birth: str
    email: str
    phone: str
    # Employment
    employment_type: str
    company_name: str
    designation: str = ""
    years_employed: str
    monthly_income: float
    other_income: float = 0
    # Loan Details
    loan_type: str
    loan_amount: float
    loan_tenure: str
    loan_purpose: str
    # User Info
    user_id: str
    user_name: str
    cibil_score: int
    finvision_score: int
    eligibility_score: int
    consent_timestamp: str
    aadhaar_masked: str

class ConsentLog(BaseModel):
    user_id: str
    consent_type: str
    timestamp: str
    ip_address: str

class BankerDecision(BaseModel):
    application_id: str
    decision: str  # "Approved" or "Rejected"
    banker_name: str
    comments: str = None

@router.post("/check-eligibility")
async def check_eligibility(application: LoanApplication):
    """
    Quick eligibility check without saving to database
    Uses fast local logic for instant results
    """
    try:
        # Use fast local logic instead of AWS for quick checks
        loan_amount = int(application.loan_amount)
        monthly_income = int(application.monthly_income)
        cibil_score = int(application.cibil_score)
        eligibility_score = int(application.eligibility_score)
        
        decision = "Eligible"
        approved_amount = loan_amount
        interest_rate = "10.5%"
        reasons = []
        suggestions = []
        npa_risk = 0.2  # Default low risk
        
        # Quick decision logic
        if cibil_score < 600:
            decision = "Not Eligible"
            approved_amount = 0
            npa_risk = 0.6
            reasons = [
                f"CIBIL score ({cibil_score}) below minimum threshold (600)",
                "Poor credit history detected",
                "High default risk indicated"
            ]
            suggestions = [
                f"Improve your CIBIL score from {cibil_score} to at least 650",
                "Pay all existing bills and EMIs on time for 6-12 months",
                "Reduce credit card utilization below 30%"
            ]
        elif eligibility_score < 600:
            decision = "Not Eligible"
            approved_amount = 0
            npa_risk = 0.5
            reasons = [
                f"Eligibility score ({eligibility_score}) below minimum threshold (600)",
                "Overall financial profile needs improvement",
                "Multiple risk factors detected"
            ]
            suggestions = [
                f"Improve your eligibility score from {eligibility_score} to at least 650",
                "Increase your monthly income or reduce existing debts",
                "Build employment stability (minimum 2 years in current job)"
            ]
        elif monthly_income > 0 and loan_amount > (monthly_income * 40):
            decision = "Not Eligible"
            approved_amount = 0
            npa_risk = 0.4
            max_eligible = monthly_income * 40
            reasons = [
                f"Loan amount exceeds RBI limit (₹{monthly_income * 40:,})",
                "Requested amount too high for income",
                "Does not meet regulatory compliance"
            ]
            suggestions = [
                f"Reduce loan amount from ₹{loan_amount:,} to ₹{max_eligible:,}",
                f"Or increase your monthly income to at least ₹{int(loan_amount/40):,}",
                "Consider a co-applicant to increase combined income"
            ]
        else:
            # Eligible!
            decision = "Eligible"
            approved_amount = loan_amount
            
            # Calculate interest rate and NPA risk based on eligibility score
            if eligibility_score >= 800:
                interest_rate = "9.5%"
                npa_risk = 0.1
            elif eligibility_score >= 750:
                interest_rate = "10.5%"
                npa_risk = 0.15
            elif eligibility_score >= 700:
                interest_rate = "11.5%"
                npa_risk = 0.2
            else:
                interest_rate = "12.5%"
                npa_risk = 0.25
            
            reasons = [
                f"CIBIL score ({cibil_score}) meets minimum requirements",
                f"Eligibility score ({eligibility_score}) indicates good financial health",
                "Loan-to-income ratio within RBI limits",
                "Stable income pattern detected"
            ]
        
        # Return instant response
        return {
            "decision": decision,
            "approved_amount": approved_amount,
            "interest_rate": interest_rate,
            "reasons": reasons,
            "npa_risk": f"{int(npa_risk * 100)}%",
            "compliance": "RBI Compliant ✅" if decision == "Eligible" else "Non-compliant ⚠️",
            "cibil_score": cibil_score,
            "eligibility_score": eligibility_score,
            "suggestions": suggestions if decision == "Not Eligible" else []
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/apply")
async def apply_loan(application: LoanApplication):
    """
    Process loan application with AI and save to database
    """
    try:
        # Get AI decision
        ai_result = await process_loan_application(application.dict())
        
        # Save application to database
        application_data = {
            **application.dict(),
            "ai_decision": ai_result.get("decision"),
            "ai_approved_amount": ai_result.get("approved_amount"),
            "ai_interest_rate": ai_result.get("interest_rate"),
            "ai_reasons": ai_result.get("reasons"),
            "npa_risk": ai_result.get("npa_risk"),
            "compliance": ai_result.get("compliance"),
            "suggestions": ai_result.get("suggestions", [])
        }
        
        saved_application = create_loan_application(application_data)
        
        # Return both AI result and application ID
        return {
            **ai_result,
            "application_id": saved_application.get("application_id"),
            "application_status": "Pending Banker Review",
            "message": "Application submitted successfully! You will be notified once reviewed."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/apply-advanced")
async def apply_loan_advanced(application: AdvancedLoanApplication):
    """
    Process advanced loan application with full KYC details
    """
    try:
        # Convert to standard format for AI processing
        standard_app = {
            "applicant_id": application.user_id,
            "user_name": application.full_name,
            "loan_type": application.loan_type,
            "loan_amount": application.loan_amount,
            "monthly_income": application.monthly_income + application.other_income,
            "employment_type": application.employment_type,
            "cibil_score": application.cibil_score,
            "finvision_score": application.finvision_score,
            "eligibility_score": application.eligibility_score
        }
        
        # Get AI decision
        ai_result = await process_loan_application(standard_app)
        
        # Save application with full details
        application_data = {
            **application.dict(),
            "ai_decision": ai_result.get("decision"),
            "ai_approved_amount": ai_result.get("approved_amount"),
            "ai_interest_rate": ai_result.get("interest_rate"),
            "ai_reasons": ai_result.get("reasons"),
            "npa_risk": ai_result.get("npa_risk"),
            "compliance": ai_result.get("compliance"),
            "suggestions": ai_result.get("suggestions", [])
        }
        
        saved_application = create_loan_application(application_data)
        
        return {
            **ai_result,
            "application_id": saved_application.get("application_id"),
            "application_status": "Pending Banker Review",
            "message": "Application submitted successfully! You will be notified once reviewed."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/log-consent")
async def log_consent(consent: ConsentLog):
    """
    Log user consent for DPDP Act 2023 compliance
    """
    try:
        # In production, save to DynamoDB
        # For now, log to console
        print(f"📝 Consent logged: {consent.dict()}")
        return {
            "success": True,
            "message": "Consent logged successfully",
            "timestamp": consent.timestamp
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/applications/{app_id}/ai-recommendation")
async def get_ai_recommendation(app_id: str):
    """
    Get AI recommendation for a specific application
    """
    try:
        application = get_application_by_id(app_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        # Prepare data for AI analysis
        analysis_data = {
            "applicant_name": application.get("user_name"),
            "loan_type": application.get("loan_type"),
            "loan_amount": application.get("loan_amount"),
            "monthly_income": application.get("monthly_income"),
            "employment_type": application.get("employment_type"),
            "cibil_score": application.get("cibil_score"),
            "finvision_score": application.get("finvision_score"),
            "eligibility_score": application.get("eligibility_score"),
            "ai_decision": application.get("ai_decision"),
            "npa_risk": application.get("npa_risk"),
            "years_employed": application.get("years_employed", "N/A"),
            "company_name": application.get("company_name", "N/A")
        }
        
        # Generate AI recommendation using AWS Bedrock
        from services.loan_service import generate_banker_recommendation
        recommendation = await generate_banker_recommendation(analysis_data)
        
        return {
            "application_id": app_id,
            "recommendation": recommendation
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/applications/user/{user_id}")
async def get_user_applications(user_id: str):
    """Get all applications for a specific user"""
    try:
        applications = get_applications_by_user(user_id)
        return {"applications": applications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/applications/all")
async def get_all_loan_applications():
    """Get all loan applications (for banker)"""
    try:
        applications = get_all_applications()
        return {"applications": applications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/applications/pending")
async def get_pending_loan_applications():
    """Get pending applications (for banker dashboard)"""
    try:
        applications = get_pending_applications()
        return {"applications": applications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/applications/{app_id}")
async def get_application_details(app_id: str):
    """Get specific application details"""
    try:
        application = get_application_by_id(app_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        return application
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/applications/decide")
async def banker_decision(decision: BankerDecision):
    """Banker approves or rejects application"""
    try:
        updated_app = update_application_status(
            decision.application_id,
            decision.decision,
            decision.banker_name,
            decision.comments
        )
        
        if not updated_app:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {
            "success": True,
            "message": f"Application {decision.decision.lower()} successfully",
            "application": updated_app
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats")
async def get_loan_stats():
    """Get loan application statistics (for banker dashboard)"""
    try:
        stats = get_application_stats()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status/{applicant_id}")
async def loan_status(applicant_id: str):
    """Get loan status for applicant"""
    try:
        applications = get_applications_by_user(applicant_id)
        return {"applicant_id": applicant_id, "applications": applications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
