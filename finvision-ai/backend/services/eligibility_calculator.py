"""
Eligibility Score Calculator
Calculates three types of scores:
1. CIBIL Score - Traditional credit scoring (credit history only)
2. FinVision Score - Proprietary multi-factor scoring
3. Eligibility Score - Final loan eligibility score
"""

def calculate_cibil_score(user_profile: dict) -> dict:
    """
    Calculate CIBIL-style score based on credit factors only
    (Simulates real CIBIL calculation)
    """
    score = 300  # Base score
    
    credit_history = user_profile.get('credit_history', {})
    
    # 1. Payment History (35% weightage) - Max 315 points
    total_payments = 0
    on_time_payments = 0
    
    for loan in credit_history.get('active_loans', []):
        total_payments += loan.get('on_time_payments', 0) + loan.get('missed_payments', 0)
        on_time_payments += loan.get('on_time_payments', 0)
    
    if total_payments > 0:
        payment_ratio = on_time_payments / total_payments
        payment_score = payment_ratio * 315
    else:
        payment_score = 150  # New user
    
    # Penalty for defaults
    defaults = credit_history.get('defaults', 0)
    settlements = credit_history.get('settlements', 0)
    payment_score -= (defaults * 100 + settlements * 50)
    payment_score = max(0, payment_score)
    
    # 2. Credit Utilization (30% weightage) - Max 270 points
    total_limit = 0
    total_usage = 0
    
    for loan in credit_history.get('active_loans', []):
        if loan.get('type') == 'Credit Card':
            total_limit += loan.get('limit', 0)
            total_usage += loan.get('current_usage', 0)
    
    if total_limit > 0:
        utilization_ratio = total_usage / total_limit
        if utilization_ratio <= 0.30:
            utilization_score = 270
        elif utilization_ratio <= 0.50:
            utilization_score = 200
        elif utilization_ratio <= 0.70:
            utilization_score = 130
        else:
            utilization_score = 60
    else:
        utilization_score = 135  # No credit cards
    
    # 3. Credit History Length (15% weightage) - Max 135 points
    oldest_account = credit_history.get('oldest_account_years', 0)
    if oldest_account >= 10:
        history_score = 135
    elif oldest_account >= 7:
        history_score = 110
    elif oldest_account >= 5:
        history_score = 85
    elif oldest_account >= 3:
        history_score = 60
    else:
        history_score = 30
    
    # 4. Credit Mix (10% weightage) - Max 90 points
    loan_types = set()
    for loan in credit_history.get('active_loans', []):
        loan_types.add(loan.get('type'))
    for loan in credit_history.get('closed_loans', []):
        loan_types.add(loan.get('type'))
    
    num_types = len(loan_types)
    if num_types >= 4:
        mix_score = 90
    elif num_types == 3:
        mix_score = 70
    elif num_types == 2:
        mix_score = 50
    else:
        mix_score = 30
    
    # 5. Recent Inquiries (10% weightage) - Max 90 points
    inquiries = user_profile.get('recent_inquiries', 0)
    if inquiries == 0:
        inquiry_score = 90
    elif inquiries <= 2:
        inquiry_score = 70
    elif inquiries <= 4:
        inquiry_score = 40
    else:
        inquiry_score = 10
    
    # Calculate total CIBIL score
    cibil_score = int(300 + payment_score + utilization_score + history_score + mix_score + inquiry_score)
    cibil_score = min(900, max(300, cibil_score))
    
    # Determine rating
    if cibil_score >= 800:
        rating = "Excellent"
    elif cibil_score >= 750:
        rating = "Very Good"
    elif cibil_score >= 700:
        rating = "Good"
    elif cibil_score >= 650:
        rating = "Fair"
    elif cibil_score >= 600:
        rating = "Poor"
    else:
        rating = "Very Poor"
    
    return {
        "cibil_score": cibil_score,
        "cibil_rating": rating,
        "breakdown": {
            "payment_history": int(payment_score),
            "credit_utilization": int(utilization_score),
            "credit_history_length": int(history_score),
            "credit_mix": int(mix_score),
            "recent_inquiries": int(inquiry_score)
        }
    }


def calculate_finvision_score(user_profile: dict) -> dict:
    """
    Calculate FinVision proprietary score (multi-factor assessment)
    Includes credit + income + employment + assets
    """
    score = 300  # Base score
    
    credit_history = user_profile.get('credit_history', {})
    employment = user_profile.get('employment', {})
    
    # 1. Credit Factors (50% weightage) - Max 450 points
    # Use CIBIL calculation for credit portion
    cibil_data = calculate_cibil_score(user_profile)
    credit_component = ((cibil_data['cibil_score'] - 300) / 600) * 450
    
    # 2. Employment Stability (20% weightage) - Max 180 points
    years_employed = employment.get('years_in_current_job', 0)
    employment_type = employment.get('type', 'Salaried')
    
    if years_employed >= 5:
        employment_score = 180
    elif years_employed >= 3:
        employment_score = 140
    elif years_employed >= 1:
        employment_score = 100
    else:
        employment_score = 60
    
    # Bonus for salaried
    if employment_type == 'Salaried':
        employment_score = min(180, employment_score + 20)
    
    # 3. Income Level (15% weightage) - Max 135 points
    monthly_income = employment.get('monthly_income', 0)
    if monthly_income >= 100000:
        income_score = 135
    elif monthly_income >= 75000:
        income_score = 110
    elif monthly_income >= 50000:
        income_score = 85
    elif monthly_income >= 30000:
        income_score = 60
    else:
        income_score = 35
    
    # 4. Savings & Assets (15% weightage) - Max 135 points
    savings = user_profile.get('savings_balance', 0)
    assets = user_profile.get('assets', {})
    
    if savings >= 500000:
        savings_score = 70
    elif savings >= 200000:
        savings_score = 55
    elif savings >= 100000:
        savings_score = 40
    else:
        savings_score = 25
    
    # Asset bonus
    asset_bonus = 0
    if assets.get('property'):
        asset_bonus += 30
    if assets.get('vehicle'):
        asset_bonus += 15
    if assets.get('investments', 0) > 500000:
        asset_bonus += 20
    
    savings_score = min(135, savings_score + asset_bonus)
    
    # Calculate total FinVision score
    finvision_score = int(300 + credit_component + employment_score + income_score + savings_score)
    finvision_score = min(900, max(300, finvision_score))
    
    # Determine rating
    if finvision_score >= 800:
        rating = "Excellent"
    elif finvision_score >= 750:
        rating = "Very Good"
    elif finvision_score >= 700:
        rating = "Good"
    elif finvision_score >= 650:
        rating = "Fair"
    elif finvision_score >= 600:
        rating = "Poor"
    else:
        rating = "Very Poor"
    
    return {
        "finvision_score": finvision_score,
        "finvision_rating": rating,
        "breakdown": {
            "credit_factors": int(credit_component),
            "employment_stability": int(employment_score),
            "income_level": int(income_score),
            "savings_assets": int(savings_score)
        }
    }


def calculate_eligibility_score(user_profile: dict) -> dict:
    """
    Calculate final eligibility score for loan approval
    Combines CIBIL + FinVision + Additional factors
    Returns all three scores
    """
    
    # Calculate CIBIL Score (credit only)
    cibil_data = calculate_cibil_score(user_profile)
    
    # Calculate FinVision Score (multi-factor)
    finvision_data = calculate_finvision_score(user_profile)
    
    # Calculate Final Eligibility Score
    # Weighted combination: 40% CIBIL + 60% FinVision
    eligibility_score = int((cibil_data['cibil_score'] * 0.4) + (finvision_data['finvision_score'] * 0.6))
    eligibility_score = min(900, max(300, eligibility_score))
    
    # Determine eligibility rating
    if eligibility_score >= 800:
        eligibility_rating = "Excellent - High Approval Chance"
    elif eligibility_score >= 750:
        eligibility_rating = "Very Good - Good Approval Chance"
    elif eligibility_score >= 700:
        eligibility_rating = "Good - Moderate Approval Chance"
    elif eligibility_score >= 650:
        eligibility_rating = "Fair - Low Approval Chance"
    elif eligibility_score >= 600:
        eligibility_rating = "Poor - Very Low Approval Chance"
    else:
        eligibility_rating = "Very Poor - Likely Rejection"
    
    # Key factors affecting eligibility
    factors = []
    
    if cibil_data['cibil_score'] >= 750:
        factors.append("Excellent credit history")
    elif cibil_data['cibil_score'] < 650:
        factors.append("Poor credit history")
    
    if finvision_data['finvision_score'] >= 750:
        factors.append("Strong financial profile")
    elif finvision_data['finvision_score'] < 650:
        factors.append("Weak financial profile")
    
    employment = user_profile.get('employment', {})
    if employment.get('years_in_current_job', 0) >= 3:
        factors.append("Stable employment")
    else:
        factors.append("Limited employment history")
    
    if employment.get('monthly_income', 0) >= 75000:
        factors.append("High income level")
    elif employment.get('monthly_income', 0) < 30000:
        factors.append("Low income level")
    
    # Return all three scores
    return {
        "cibil_score": cibil_data['cibil_score'],
        "cibil_rating": cibil_data['cibil_rating'],
        "cibil_breakdown": cibil_data['breakdown'],
        
        "finvision_score": finvision_data['finvision_score'],
        "finvision_rating": finvision_data['finvision_rating'],
        "finvision_breakdown": finvision_data['breakdown'],
        
        "eligibility_score": eligibility_score,
        "eligibility_rating": eligibility_rating,
        
        "factors": factors
    }
