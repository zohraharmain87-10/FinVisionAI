"""
Bank Account Service - Manages bank account holder verification
"""
import json
import os

def load_bank_accounts():
    """Load bank account holders database"""
    db_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'bank_account_holders.json')
    try:
        with open(db_path, 'r') as f:
            data = json.load(f)
            return data.get('account_holders', {})
    except Exception as e:
        print(f"Error loading bank accounts: {e}")
        return {}

BANK_ACCOUNTS = load_bank_accounts()

def verify_account_pan(account_number: str, pan_number: str) -> dict:
    """
    Verify if account number and PAN number match in bank database
    """
    account = BANK_ACCOUNTS.get(account_number)
    
    if not account:
        return {
            "success": False,
            "message": "Account number not found in our records"
        }
    
    if account.get('pan_number') != pan_number:
        return {
            "success": False,
            "message": "PAN number does not match with account records"
        }
    
    # Account and PAN verified successfully
    return {
        "success": True,
        "message": "Account verified successfully",
        "account_holder_name": account.get('account_holder_name'),
        "account_type": account.get('account_type'),
        "bank_name": account.get('bank_name'),
        "branch": account.get('branch')
    }

def get_account_details(account_number: str) -> dict:
    """
    Get complete account details including credit history
    """
    account = BANK_ACCOUNTS.get(account_number)
    
    if not account:
        return None
    
    return account

def get_account_credit_profile(account_number: str) -> dict:
    """
    Get credit profile for an account (used after login)
    """
    account = BANK_ACCOUNTS.get(account_number)
    
    if not account:
        return None
    
    # Return credit-related information
    return {
        "account_number": account.get('account_number'),
        "account_holder_name": account.get('account_holder_name'),
        "age": account.get('age'),
        "employment": account.get('employment'),
        "credit_history": account.get('credit_history'),
        "recent_inquiries": account.get('recent_inquiries'),
        "savings_balance": account.get('savings_balance'),
        "assets": account.get('assets')
    }
