"""
Loan Application Service - Manages loan applications database
"""
import json
import os
from datetime import datetime
import uuid

# Path to loan applications database
DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'loan_applications.json')

def load_applications():
    """Load all loan applications from database"""
    try:
        with open(DB_PATH, 'r') as f:
            data = json.load(f)
            return data.get('applications', [])
    except Exception as e:
        print(f"Error loading applications: {e}")
        return []

def save_applications(applications):
    """Save loan applications to database"""
    try:
        with open(DB_PATH, 'w') as f:
            json.dump({"applications": applications}, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving applications: {e}")
        return False

def create_loan_application(application_data: dict) -> dict:
    """
    Create a new loan application
    """
    applications = load_applications()
    
    # Generate unique application ID
    app_id = f"LA{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:8].upper()}"
    
    # Create application record
    new_application = {
        "application_id": app_id,
        "user_id": application_data.get('applicant_id'),
        "user_name": application_data.get('user_name', 'Unknown'),
        "loan_type": application_data.get('loan_type'),
        "loan_amount": application_data.get('loan_amount'),
        "monthly_income": application_data.get('monthly_income'),
        "employment_type": application_data.get('employment_type'),
        
        # Scores
        "cibil_score": application_data.get('cibil_score'),
        "finvision_score": application_data.get('finvision_score'),
        "eligibility_score": application_data.get('eligibility_score'),
        
        # AI Decision
        "ai_decision": application_data.get('ai_decision'),
        "ai_approved_amount": application_data.get('ai_approved_amount'),
        "ai_interest_rate": application_data.get('ai_interest_rate'),
        "ai_reasons": application_data.get('ai_reasons', []),
        "npa_risk": application_data.get('npa_risk'),
        
        # Application Status
        "status": "Pending",  # Pending, Approved, Rejected
        "banker_decision": None,
        "banker_comments": None,
        "banker_name": None,
        
        # Timestamps
        "applied_date": datetime.now().isoformat(),
        "decision_date": None,
        
        # Additional info
        "compliance": application_data.get('compliance'),
        "suggestions": application_data.get('suggestions', [])
    }
    
    # Add to database
    applications.append(new_application)
    save_applications(applications)
    
    return new_application

def get_all_applications():
    """Get all loan applications"""
    return load_applications()

def get_applications_by_user(user_id: str):
    """Get all applications for a specific user"""
    applications = load_applications()
    return [app for app in applications if app.get('user_id') == user_id]

def get_application_by_id(app_id: str):
    """Get a specific application by ID"""
    applications = load_applications()
    for app in applications:
        if app.get('application_id') == app_id:
            return app
    return None

def update_application_status(app_id: str, banker_decision: str, banker_name: str, comments: str = None):
    """
    Update application status (Banker approval/rejection)
    """
    applications = load_applications()
    
    for i, app in enumerate(applications):
        if app.get('application_id') == app_id:
            applications[i]['status'] = banker_decision  # "Approved" or "Rejected"
            applications[i]['banker_decision'] = banker_decision
            applications[i]['banker_name'] = banker_name
            applications[i]['banker_comments'] = comments
            applications[i]['decision_date'] = datetime.now().isoformat()
            
            save_applications(applications)
            return applications[i]
    
    return None

def get_pending_applications():
    """Get all pending applications (for banker dashboard)"""
    applications = load_applications()
    return [app for app in applications if app.get('status') == 'Pending']

def get_approved_applications():
    """Get all approved applications"""
    applications = load_applications()
    return [app for app in applications if app.get('status') == 'Approved']

def get_rejected_applications():
    """Get all rejected applications"""
    applications = load_applications()
    return [app for app in applications if app.get('status') == 'Rejected']

def get_application_stats():
    """Get statistics for banker dashboard"""
    applications = load_applications()
    
    total = len(applications)
    pending = len([a for a in applications if a.get('status') == 'Pending'])
    approved = len([a for a in applications if a.get('status') == 'Approved'])
    rejected = len([a for a in applications if a.get('status') == 'Rejected'])
    
    total_amount_requested = sum([a.get('loan_amount', 0) for a in applications])
    total_amount_approved = sum([a.get('ai_approved_amount', 0) for a in applications if a.get('status') == 'Approved'])
    
    return {
        "total_applications": total,
        "pending": pending,
        "approved": approved,
        "rejected": rejected,
        "approval_rate": f"{(approved/total*100):.1f}%" if total > 0 else "0%",
        "total_amount_requested": total_amount_requested,
        "total_amount_approved": total_amount_approved
    }
