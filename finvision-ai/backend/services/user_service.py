"""
User Service - Manages user profiles and authentication
"""
import json
import os
from services.eligibility_calculator import calculate_eligibility_score
from services.bank_account_service import verify_account_pan, get_account_credit_profile

# Load user database
def load_users_database():
    """Load users from JSON database"""
    db_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'users_database.json')
    try:
        with open(db_path, 'r') as f:
            data = json.load(f)
            return data.get('users', {})
    except Exception as e:
        print(f"Error loading users database: {e}")
        return {}

USERS_DB = load_users_database()

def save_users_database(users_data):
    """Save users to JSON database"""
    db_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'users_database.json')
    try:
        with open(db_path, 'w') as f:
            json.dump({"users": users_data}, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving users database: {e}")
        return False

def register_new_user(user_data: dict) -> dict:
    """
    Register a new user with account number and PAN verification
    """
    account_number = user_data.get('account_number')
    pan_number = user_data.get('pan_number')
    username = user_data.get('username')
    password = user_data.get('password')
    
    # Step 1: Verify account number and PAN match
    verification = verify_account_pan(account_number, pan_number)
    
    if not verification['success']:
        return verification
    
    # Step 2: Check if username already exists
    if username in USERS_DB:
        return {
            "success": False,
            "message": "Username already exists. Please choose a different username."
        }
    
    # Step 3: Check if account number already registered
    for user in USERS_DB.values():
        if user.get('account_number') == account_number:
            return {
                "success": False,
                "message": "This account number is already registered. Please login instead."
            }
    
    # Step 4: Get account details from bank database
    account_profile = get_account_credit_profile(account_number)
    
    if not account_profile:
        return {
            "success": False,
            "message": "Unable to fetch account details"
        }
    
    # Step 5: Generate user ID
    user_count = len([u for u in USERS_DB.values() if u.get('role') == 'customer']) + 1
    user_id = f"USER{str(user_count).zfill(3)}"
    
    # Step 6: Create user profile with bank account data
    new_user = {
        "user_id": user_id,
        "username": username,
        "password": password,
        "role": "customer",
        "account_number": account_number,
        "pan_number": pan_number,
        "name": account_profile.get('account_holder_name'),
        "age": account_profile.get('age'),
        "employment": account_profile.get('employment'),
        "credit_history": account_profile.get('credit_history'),
        "recent_inquiries": account_profile.get('recent_inquiries'),
        "savings_balance": account_profile.get('savings_balance'),
        "assets": account_profile.get('assets'),
        "registered_date": user_data.get('registered_date')
    }
    
    # Step 7: Add to database
    USERS_DB[username] = new_user
    
    # Step 8: Save to file
    if save_users_database(USERS_DB):
        return {
            "success": True,
            "message": "Registration successful! You can now login.",
            "user_id": user_id,
            "account_holder_name": account_profile.get('account_holder_name')
        }
    else:
        return {
            "success": False,
            "message": "Failed to save user data"
        }

def authenticate_user(username: str, password: str) -> dict:
    """
    Authenticate user and return profile with all three scores
    """
    print(f"🔍 Login attempt - Username: '{username}', Password: '{password}'")
    user = USERS_DB.get(username)
    
    if not user:
        print(f"❌ User '{username}' not found in database")
        return None
    
    print(f"✅ User found. Expected password: '{user.get('password')}'")
    
    if user.get('password') != password:
        print(f"❌ Password mismatch!")
        return None
    
    print(f"✅ Authentication successful!")
    
    # Check user role
    role = user.get('role', 'customer')
    
    # If banker, return banker profile
    if role == 'banker':
        return {
            "user_id": user.get('user_id'),
            "username": user.get('username'),
            "name": user.get('name'),
            "role": "banker",
            "designation": user.get('designation'),
            "employee_id": user.get('employee_id'),
            "branch": user.get('branch')
        }
    
    # If customer, calculate scores and return full profile
    score_data = calculate_eligibility_score(user)
    
    return {
        "user_id": user.get('user_id'),
        "username": user.get('username'),
        "name": user.get('name'),
        "age": user.get('age'),
        "role": "customer",
        "employment": user.get('employment'),
        
        # CIBIL Score
        "cibil_score": score_data['cibil_score'],
        "cibil_rating": score_data['cibil_rating'],
        "cibil_breakdown": score_data['cibil_breakdown'],
        
        # FinVision Score
        "finvision_score": score_data['finvision_score'],
        "finvision_rating": score_data['finvision_rating'],
        "finvision_breakdown": score_data['finvision_breakdown'],
        
        # Eligibility Score
        "eligibility_score": score_data['eligibility_score'],
        "eligibility_rating": score_data['eligibility_rating'],
        
        "factors": score_data['factors'],
        "savings_balance": user.get('savings_balance'),
        "assets": user.get('assets')
    }

def get_user_profile(username: str) -> dict:
    """Get user profile by username"""
    user = USERS_DB.get(username)
    if not user:
        return None
    
    # Calculate all three scores
    score_data = calculate_eligibility_score(user)
    
    return {
        "user_id": user.get('user_id'),
        "username": user.get('username'),
        "name": user.get('name'),
        "age": user.get('age'),
        "employment": user.get('employment'),
        
        # CIBIL Score
        "cibil_score": score_data['cibil_score'],
        "cibil_rating": score_data['cibil_rating'],
        "cibil_breakdown": score_data['cibil_breakdown'],
        
        # FinVision Score
        "finvision_score": score_data['finvision_score'],
        "finvision_rating": score_data['finvision_rating'],
        "finvision_breakdown": score_data['finvision_breakdown'],
        
        # Eligibility Score
        "eligibility_score": score_data['eligibility_score'],
        "eligibility_rating": score_data['eligibility_rating'],
        
        "factors": score_data['factors'],
        "savings_balance": user.get('savings_balance'),
        "assets": user.get('assets'),
        "credit_history": user.get('credit_history')
    }
