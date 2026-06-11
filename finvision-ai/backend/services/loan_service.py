import boto3
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Try to initialize AWS clients with credentials
try:
    # Get credentials from environment
    aws_access_key = os.getenv('AWS_ACCESS_KEY_ID')
    aws_secret_key = os.getenv('AWS_SECRET_ACCESS_KEY')
    aws_session_token = os.getenv('AWS_SESSION_TOKEN')
    aws_region = os.getenv('AWS_DEFAULT_REGION', 'us-east-1')
    
    if aws_access_key and aws_secret_key:
        # Initialize with explicit credentials (including session token if available)
        client_config = {
            'region_name': aws_region,
            'aws_access_key_id': aws_access_key,
            'aws_secret_access_key': aws_secret_key
        }
        
        # Add session token if present (for temporary credentials)
        if aws_session_token:
            client_config['aws_session_token'] = aws_session_token
            print("🔐 Using temporary AWS credentials with session token")
        
        bedrock = boto3.client(
            service_name='bedrock-runtime',
            **client_config
        )
        s3 = boto3.client(
            's3',
            **client_config
        )
        AWS_AVAILABLE = True
        print(f"✅ AWS credentials loaded successfully (Region: {aws_region})")
    else:
        AWS_AVAILABLE = False
        print("⚠️ AWS credentials not found, using demo mode")
except Exception as e:
    AWS_AVAILABLE = False
    print(f"⚠️ AWS initialization failed: {e}")

BUCKET_NAME = os.getenv('AWS_S3_BUCKET', 'finvision-documents')

async def generate_banker_recommendation(application_data: dict) -> dict:
    """
    Generate AI-powered recommendation for banker using AWS Bedrock
    """
    if not AWS_AVAILABLE:
        # Demo mode recommendation
        return generate_demo_recommendation(application_data)
    
    try:
        # Prepare prompt for AI
        prompt = f"""You are an expert loan officer AI assistant analyzing a loan application. Provide a detailed recommendation to the banker.

Application Details:
- Applicant: {application_data['applicant_name']}
- Loan Type: {application_data['loan_type']}
- Loan Amount: ₹{application_data['loan_amount']:,}
- Monthly Income: ₹{application_data['monthly_income']:,}
- Employment: {application_data['employment_type']} at {application_data['company_name']}
- Years Employed: {application_data['years_employed']}

Credit Scores:
- CIBIL Score: {application_data['cibil_score']}/900
- FinVision Score: {application_data['finvision_score']}/900
- Eligibility Score: {application_data['eligibility_score']}/900

Initial AI Assessment:
- Decision: {application_data['ai_decision']}
- NPA Risk: {application_data['npa_risk']}

Based on this information, provide:
1. RECOMMENDATION: Should the banker APPROVE or REJECT this application?
2. CONFIDENCE LEVEL: High/Medium/Low
3. KEY STRENGTHS: List 3-4 positive factors
4. KEY CONCERNS: List 2-3 risk factors or concerns
5. DETAILED REASONING: Explain your recommendation in 2-3 sentences
6. SUGGESTED CONDITIONS: Any conditions or terms to apply (if approved)

Format your response as JSON with these exact keys: recommendation, confidence, strengths, concerns, reasoning, conditions"""

        # Call AWS Bedrock
        body = json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1000,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        })
        
        response = bedrock.invoke_model(
            modelId='anthropic.claude-3-haiku-20240307-v1:0',
            body=body
        )
        
        response_body = json.loads(response['body'].read())
        ai_text = response_body['content'][0]['text']
        
        # Try to parse JSON response
        try:
            recommendation = json.loads(ai_text)
        except:
            # If not JSON, create structured response
            recommendation = {
                "recommendation": "APPROVE" if application_data['ai_decision'] == 'Eligible' else "REJECT",
                "confidence": "High" if application_data['eligibility_score'] > 750 else "Medium",
                "strengths": [
                    f"CIBIL Score: {application_data['cibil_score']}",
                    f"Eligibility Score: {application_data['eligibility_score']}",
                    f"Employment: {application_data['employment_type']}"
                ],
                "concerns": [
                    f"NPA Risk: {application_data['npa_risk']}"
                ],
                "reasoning": ai_text[:200],
                "conditions": []
            }
        
        return recommendation
        
    except Exception as e:
        print(f"Error generating AI recommendation: {e}")
        return generate_demo_recommendation(application_data)

def generate_demo_recommendation(application_data: dict) -> dict:
    """
    Generate demo recommendation when AWS is not available
    """
    cibil = application_data['cibil_score']
    eligibility = application_data['eligibility_score']
    npa_risk = application_data['npa_risk']
    loan_amount = application_data['loan_amount']
    monthly_income = application_data['monthly_income']
    
    # Calculate recommendation
    should_approve = cibil >= 650 and eligibility >= 650
    
    # Determine confidence
    if cibil >= 750 and eligibility >= 750:
        confidence = "High"
    elif cibil >= 650 and eligibility >= 650:
        confidence = "Medium"
    else:
        confidence = "Low"
    
    # Build strengths
    strengths = []
    if cibil >= 750:
        strengths.append(f"Excellent CIBIL Score ({cibil}) - Well above industry average")
    elif cibil >= 650:
        strengths.append(f"Good CIBIL Score ({cibil}) - Meets minimum requirements")
    
    if eligibility >= 750:
        strengths.append(f"Strong Eligibility Score ({eligibility}) - Low default risk")
    
    if application_data['employment_type'] == 'Salaried':
        strengths.append(f"Stable Employment - Salaried position at {application_data['company_name']}")
    
    income_to_loan = (monthly_income * 12) / loan_amount if loan_amount > 0 else 0
    if income_to_loan > 0.3:
        strengths.append(f"Healthy Income-to-Loan Ratio ({income_to_loan:.1%}) - Good repayment capacity")
    
    # Build concerns
    concerns = []
    if cibil < 650:
        concerns.append(f"Below-average CIBIL Score ({cibil}) - Higher default risk")
    
    if eligibility < 650:
        concerns.append(f"Low Eligibility Score ({eligibility}) - May struggle with repayment")
    
    if npa_risk in ['High', 'Very High']:
        concerns.append(f"{npa_risk} NPA Risk - Requires careful monitoring")
    
    if income_to_loan < 0.2:
        concerns.append(f"Low Income-to-Loan Ratio ({income_to_loan:.1%}) - Repayment concerns")
    
    if application_data['employment_type'] in ['Self-employed', 'Freelancer']:
        concerns.append("Variable income source - Income stability needs verification")
    
    # Build reasoning
    if should_approve:
        reasoning = f"Based on comprehensive analysis, this application demonstrates strong creditworthiness with a CIBIL score of {cibil} and eligibility score of {eligibility}. The applicant shows {npa_risk.lower()} NPA risk and has stable {application_data['employment_type'].lower()} employment. Recommend APPROVAL with standard terms."
    else:
        reasoning = f"After careful review, this application presents elevated risk factors. The CIBIL score of {cibil} and eligibility score of {eligibility} fall below our standard thresholds. Combined with {npa_risk.lower()} NPA risk, recommend REJECTION or request additional documentation/guarantor."
    
    # Build conditions
    conditions = []
    if should_approve:
        if cibil < 700:
            conditions.append("Higher interest rate (+1-2%) due to moderate credit score")
        if loan_amount > monthly_income * 40:
            conditions.append("Reduce loan amount to 40x monthly income")
        if npa_risk == 'Medium':
            conditions.append("Require additional collateral or guarantor")
        if not conditions:
            conditions.append("Standard terms and conditions apply")
    else:
        conditions.append("Request credit improvement before reapplication")
        conditions.append("Consider smaller loan amount with guarantor")
        conditions.append("Provide additional income proof and employment verification")
    
    return {
        "recommendation": "APPROVE" if should_approve else "REJECT",
        "confidence": confidence,
        "strengths": strengths[:4],  # Limit to 4
        "concerns": concerns[:3] if concerns else ["No major concerns identified"],
        "reasoning": reasoning,
        "conditions": conditions
    }

def check_financial_history(applicant_id: str) -> dict:
    """Fetch applicant financial history from S3"""
    if not AWS_AVAILABLE:
        return {"history": "Good payment history, no defaults"}
    
    try:
        response = s3.get_object(
            Bucket=BUCKET_NAME,
            Key=f"applicants/{applicant_id}/history.json"
        )
        return json.loads(response['Body'].read())
    except:
        return {"history": "No previous history found"}

def check_rbi_policies(loan_type: str) -> str:
    """Fetch RBI lending policies"""
    return f"RBI policy for {loan_type}: Max loan-to-income ratio 40x"

def calculate_risk_score(data: dict) -> dict:
    """Calculate credit risk"""
    if not AWS_AVAILABLE:
        # Simple risk calculation without AWS
        income = data.get('income', 0)
        eligibility_score = data.get('eligibility_score', 0)
        loan_amount = data.get('loan_amount', 0)
        
        # Calculate risk based on loan-to-income ratio and eligibility score
        if income > 0:
            loan_to_income = loan_amount / income
            if eligibility_score >= 750 and loan_to_income < 10:
                risk = 0.15
            elif eligibility_score >= 650 and loan_to_income < 20:
                risk = 0.25
            else:
                risk = 0.35
        else:
            risk = 0.5
        
        return {"npa_risk": risk}
    
    # AWS SageMaker integration
    try:
        sagemaker = boto3.client('sagemaker-runtime', region_name='ap-south-1')
        response = sagemaker.invoke_endpoint(
            EndpointName='finvision-risk-model',
            ContentType='application/json',
            Body=json.dumps(data)
        )
        result = json.loads(response['Body'].read())
        return {"npa_risk": result.get("risk_score", 0.2)}
    except:
        return {"npa_risk": 0.3}

async def process_loan_application(application: dict) -> dict:
    """Main loan processing function with AWS Bedrock AI"""
    
    # Extract application data
    loan_amount = int(application.get('loan_amount', 0))
    monthly_income = int(application.get('monthly_income', 0))
    cibil_score = int(application.get('cibil_score', 0))
    eligibility_score = int(application.get('eligibility_score', 0))
    finvision_score = int(application.get('finvision_score', 0))
    employment_type = application.get('employment_type', 'Salaried')
    loan_type = application.get('loan_type', 'Personal')
    
    # Get financial history
    history = check_financial_history(application.get('applicant_id', 'unknown'))
    
    # Get RBI policies
    policy = check_rbi_policies(loan_type)
    
    # Calculate risk score
    risk_data = {
        "income": monthly_income,
        "eligibility_score": eligibility_score,
        "loan_amount": loan_amount
    }
    risk = calculate_risk_score(risk_data)
    
    # Use AWS Bedrock AI for intelligent decision making
    if AWS_AVAILABLE:
        try:
            print(f"🤖 Using AWS Bedrock AI for loan decision...")
            
            # Prepare prompt for Claude AI
            prompt = f"""You are an AI loan officer for FinVision Bank in India. Analyze this loan application and make a decision.

**Applicant Details:**
- Loan Amount Requested: ₹{loan_amount:,}
- Monthly Income: ₹{monthly_income:,}
- CIBIL Score: {cibil_score}/900 (Industry Standard)
- FinVision Score: {finvision_score}/900 (Proprietary Multi-Factor)
- Eligibility Score: {eligibility_score}/900 (Final Assessment)
- Employment Type: {employment_type}
- Loan Type: {loan_type}
- Financial History: {history.get('history', 'No history')}
- NPA Risk Score: {risk['npa_risk']*100:.1f}%

**RBI Compliance:**
- {policy}
- Maximum loan-to-income ratio: 40x monthly income
- Maximum allowed loan: ₹{monthly_income * 40:,}

**Decision Criteria:**
1. CIBIL Score minimum: 600 (below = reject)
2. Eligibility Score minimum: 600 (below = reject)
3. Loan-to-income ratio must comply with RBI limits
4. NPA risk should be below 50%
5. Consider employment stability

**Your Task:**
Provide a loan decision in this EXACT JSON format:
{{
    "decision": "Eligible" or "Not Eligible",
    "approved_amount": <amount in rupees>,
    "interest_rate": "<rate>%",
    "reasons": ["reason1", "reason2", "reason3"],
    "compliance": "RBI Compliant ✅" or "Non-compliant ⚠️",
    "suggestions": ["suggestion1", "suggestion2", "suggestion3"] (only if Not Eligible)
}}

**If Not Eligible, provide specific improvement suggestions based on:**
- If CIBIL score < 600: "Improve CIBIL score to at least 650 by paying all bills on time"
- If Eligibility score < 600: "Improve eligibility score by increasing income or reducing debts"
- If loan amount too high: "Reduce loan amount to ₹X to meet RBI limits"
- If high NPA risk: "Clear existing debts and build savings"

**Interest Rate Guidelines:**
- Eligibility Score 800+: 9.5%
- Eligibility Score 750-799: 10.5%
- Eligibility Score 700-749: 11.5%
- Eligibility Score 600-699: 12.5%

Provide ONLY the JSON response, no additional text."""

            # Call AWS Bedrock Claude
            body = json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": 1000,
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.3
            })
            
            # Try multiple model IDs in order of preference
            model_ids = [
                'anthropic.claude-3-5-sonnet-20240620-v1:0',  # Latest Claude 3.5 Sonnet
                'anthropic.claude-3-sonnet-20240229-v1:0',     # Claude 3 Sonnet
                'anthropic.claude-3-haiku-20240307-v1:0',      # Claude 3 Haiku (cheaper)
                'us.anthropic.claude-3-5-sonnet-20240620-v1:0' # Cross-region model
            ]
            
            last_error = None
            for model_id in model_ids:
                try:
                    print(f"🔄 Trying model: {model_id}")
                    response = bedrock.invoke_model(
                        modelId=model_id,
                        body=body
                    )
                    print(f"✅ Successfully used model: {model_id}")
                    break  # Success! Exit the loop
                except Exception as e:
                    last_error = e
                    print(f"❌ Model {model_id} failed: {str(e)[:100]}")
                    continue  # Try next model
            else:
                # All models failed
                raise Exception(f"All models failed. Last error: {last_error}")
            
            result = json.loads(response['body'].read())
            ai_response = result['content'][0]['text']
            
            print(f"✅ AWS Bedrock AI Response received")
            
            # Parse AI response
            # Extract JSON from response (handle if AI adds extra text)
            import re
            json_match = re.search(r'\{.*\}', ai_response, re.DOTALL)
            if json_match:
                decision_data = json.loads(json_match.group())
                decision_data['npa_risk'] = f"{int(risk['npa_risk'] * 100)}%"
                return decision_data
            else:
                raise Exception("Could not parse AI response")
                
        except Exception as e:
            print(f"⚠️ AWS Bedrock AI failed: {e}, falling back to local logic")
            # Fall through to demo mode logic below
    
    # Demo mode logic (fallback if AWS not available or fails)
    print("📋 Using local decision logic...")
    decision = "Eligible"
    approved_amount = loan_amount
    interest_rate = "10.5%"
    reasons = []
    suggestions = []
    
    # Check CIBIL score first (minimum threshold)
    if cibil_score < 600:
        decision = "Not Eligible"
        approved_amount = 0
        reasons = [
            f"CIBIL score ({cibil_score}) below minimum threshold (600)",
            "Poor credit history detected",
            "High default risk indicated"
        ]
        suggestions = [
            f"Improve your CIBIL score from {cibil_score} to at least 650",
            "Pay all existing bills and EMIs on time for 6-12 months",
            "Check your CIBIL report at cibilscore.com for errors",
            "Reduce credit card utilization below 30%",
            "Avoid applying for multiple loans simultaneously",
            "Clear any outstanding defaults or settlements"
        ]
    # Check Eligibility score
    elif eligibility_score < 600:
        decision = "Not Eligible"
        approved_amount = 0
        reasons = [
            f"Eligibility score ({eligibility_score}) below minimum threshold (600)",
            "Overall financial profile needs improvement",
            "Multiple risk factors detected"
        ]
        suggestions = [
            f"Improve your eligibility score from {eligibility_score} to at least 650",
            f"Your CIBIL score is {cibil_score} - maintain good credit behavior",
            "Increase your monthly income or reduce existing debts",
            "Build employment stability (minimum 2 years in current job)",
            "Increase savings and maintain emergency fund",
            "Consider a co-applicant to strengthen application"
        ]
    # Check loan-to-income ratio (RBI compliance)
    elif monthly_income > 0 and loan_amount > (monthly_income * 40):
        decision = "Not Eligible"
        approved_amount = 0
        max_eligible = monthly_income * 40
        reasons = [
            f"Loan amount exceeds RBI limit (₹{monthly_income * 40:,})",
            "Requested amount too high for income",
            "Does not meet regulatory compliance"
        ]
        suggestions = [
            f"Reduce loan amount from ₹{loan_amount:,} to ₹{max_eligible:,} (40x monthly income)",
            f"Or increase your monthly income to at least ₹{int(loan_amount/40):,}",
            "Consider a co-applicant to increase combined income",
            "Apply for a smaller loan amount and reapply after income increase",
            f"Your CIBIL score ({cibil_score}) and Eligibility score ({eligibility_score}) are good",
            "Only the loan amount needs adjustment"
        ]
    # Check NPA risk
    elif risk['npa_risk'] > 0.5:
        decision = "Not Eligible"
        approved_amount = 0
        reasons = [
            "High NPA (Non-Performing Asset) risk detected",
            "Repayment probability too low",
            "Financial profile indicates high default risk"
        ]
        suggestions = [
            "Clear any existing loan defaults or settlements",
            "Build a stable employment history (minimum 2 years)",
            "Increase your savings and maintain emergency fund (6 months expenses)",
            "Reduce existing debt obligations before applying",
            f"Improve CIBIL score from {cibil_score} to above 700",
            "Consider secured loans (against property/FD) for better approval chances"
        ]
    else:
        # Eligible!
        decision = "Eligible"
        approved_amount = loan_amount
        
        # Calculate interest rate based on eligibility score
        if eligibility_score >= 800:
            interest_rate = "9.5%"
        elif eligibility_score >= 750:
            interest_rate = "10.5%"
        elif eligibility_score >= 700:
            interest_rate = "11.5%"
        else:
            interest_rate = "12.5%"
        
        reasons = [
            f"CIBIL score ({cibil_score}) meets minimum requirements",
            f"Eligibility score ({eligibility_score}) indicates good financial health",
            "Loan-to-income ratio within RBI limits",
            "Stable income pattern detected"
        ]
    
    # Return structured response
    response = {
        "decision": decision,
        "approved_amount": approved_amount,
        "interest_rate": interest_rate,
        "reasons": reasons,
        "npa_risk": f"{int(risk['npa_risk'] * 100)}%",
        "compliance": "RBI Compliant ✅" if decision == "Eligible" else "Non-compliant ⚠️",
        "cibil_score": cibil_score,
        "eligibility_score": eligibility_score
    }
    
    # Add suggestions only if not eligible
    if decision == "Not Eligible":
        response["suggestions"] = suggestions
    
    return response
