import boto3
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Try to initialize Bedrock client with credentials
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
        
        bedrock = boto3.client(
            service_name='bedrock-runtime',
            **client_config
        )
        AWS_AVAILABLE = True
        print(f"✅ AWS Bedrock initialized successfully (Region: {aws_region})")
    else:
        AWS_AVAILABLE = False
        print("⚠️ AWS credentials not found for advice service, using demo mode")
except Exception as e:
    AWS_AVAILABLE = False
    print(f"⚠️ AWS Bedrock initialization failed: {e}")

async def get_financial_advice(user_id: str, question: str) -> str:
    """Get personalized financial advice using Amazon Bedrock Claude or mock responses"""
    
    # If AWS is not available, provide intelligent mock responses
    if not AWS_AVAILABLE:
        return get_mock_advice(question)
    
    try:
        prompt = f"""You are FinVision AI, a personal financial advisor for Indian users.
        
        User Question: {question}
        
        Provide helpful, practical financial advice specific to India.
        Consider RBI regulations, Indian tax laws, and local banking practices.
        Keep response clear and actionable under 200 words.
        """
        
        body = json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 500,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        })
        
        # Try multiple model IDs in order of preference
        model_ids = [
            'anthropic.claude-3-5-sonnet-20240620-v1:0',
            'anthropic.claude-3-sonnet-20240229-v1:0',
            'anthropic.claude-3-haiku-20240307-v1:0',
            'us.anthropic.claude-3-5-sonnet-20240620-v1:0'
        ]
        
        for model_id in model_ids:
            try:
                response = bedrock.invoke_model(
                    modelId=model_id,
                    body=body
                )
                result = json.loads(response['body'].read())
                return result['content'][0]['text']
            except Exception:
                continue  # Try next model
        
        # All models failed, use mock advice
        return get_mock_advice(question)
    except Exception as e:
        # Fallback to mock advice if AWS call fails
        return get_mock_advice(question)

def get_mock_advice(question: str) -> str:
    """Provide mock financial advice based on question keywords"""
    
    question_lower = question.lower()
    
    if "home loan" in question_lower or "housing loan" in question_lower:
        return """**Home Loan Affordability Analysis:**

To determine if you can afford a home loan, consider these factors:

1. **Income Rule**: Your EMI should not exceed 40-50% of your monthly income (RBI guideline)
2. **Credit Score**: Aim for 750+ for best interest rates (7.5-9%)
3. **Down Payment**: Save at least 20% of property value
4. **Existing Debts**: Keep total debt obligations under 50% of income

**Action Steps:**
- Calculate EMI using online calculators
- Check your CIBIL score (free annual report)
- Compare rates from SBI, HDFC, ICICI
- Consider tax benefits under Section 80C and 24(b)

**Tip**: Pre-approved loans often have better rates!"""

    elif "credit score" in question_lower:
        return """**How to Improve Your Credit Score:**

Your CIBIL score (300-900) significantly impacts loan approvals. Here's how to improve it:

**Quick Wins (3-6 months):**
1. Pay all bills on time - even ₹1 late hurts
2. Keep credit utilization below 30%
3. Don't close old credit cards
4. Check for errors in CIBIL report

**Long-term Strategy:**
- Maintain a mix of secured & unsecured credit
- Avoid multiple loan applications
- Clear outstanding dues
- Build 6+ months of good payment history

**Indian Context:**
- Free CIBIL report once/year at cibilscore.com
- Scores 750+ get best rates
- Takes 6-12 months to see significant improvement

Start today - even small improvements help!"""

    elif "savings" in question_lower or "save" in question_lower:
        return """**Best Savings Plan for ₹10,000/month:**

Here's a balanced approach for Indian investors:

**Emergency Fund First (3 months):**
- ₹3,000 → High-interest savings (4-7% p.a.)
- Banks: IDFC First, AU Small Finance

**After Emergency Fund:**
- ₹5,000 → Equity Mutual Funds (SIP)
  - Large cap: 60% (Nifty 50 Index)
  - Mid/Small cap: 40%
  - Expected: 12-15% returns
  
- ₹3,000 → PPF/Sukanya Samriddhi (if eligible)
  - Tax-free returns: 7-8%
  - Lock-in: 15 years
  
- ₹2,000 → Liquid funds (emergency buffer)

**Tax Benefits:**
- Section 80C: Up to ₹1.5L deduction
- ELSS funds: 3-year lock-in

**Pro Tip**: Automate SIPs on salary day!"""

    elif "sip" in question_lower or "fd" in question_lower or "invest" in question_lower:
        return """**SIP vs FD: Which is Better?**

**Fixed Deposit (FD):**
✅ Guaranteed returns (6-7.5% p.a.)
✅ Capital protection
✅ Good for short-term (1-5 years)
❌ Returns barely beat inflation
❌ Taxable as per income slab

**SIP (Mutual Funds):**
✅ Higher potential returns (12-15% long-term)
✅ Tax-efficient (LTCG: 10% above ₹1L)
✅ Rupee cost averaging
❌ Market-linked (volatility)
❌ Needs 5+ year horizon

**Recommendation:**
- **Emergency fund**: FD/Liquid funds
- **Short-term goals (<3 years)**: FD
- **Long-term wealth (5+ years)**: SIP in equity funds
- **Balanced approach**: 60% SIP + 40% FD

**For ₹10,000/month:**
- ₹6,000 → Equity SIP (Nifty Index + Mid-cap)
- ₹4,000 → FD/Debt funds

Start SIP today - time in market beats timing!"""

    else:
        return """**General Financial Advice:**

Thank you for reaching out to FinVision AI! Here are some universal financial principles for Indian investors:

**Golden Rules:**
1. **50-30-20 Rule**: 50% needs, 30% wants, 20% savings
2. **Emergency Fund**: 6 months of expenses in liquid form
3. **Insurance First**: Term life + health before investments
4. **Diversification**: Don't put all eggs in one basket

**Indian Investment Options:**
- **Safe**: PPF, EPF, FD (6-8% returns)
- **Moderate**: Debt funds, Balanced funds (8-10%)
- **Growth**: Equity SIP, Index funds (12-15% long-term)

**Tax Saving (Section 80C):**
- ELSS, PPF, EPF, Life Insurance
- Limit: ₹1.5 lakh/year

**Next Steps:**
1. Calculate your monthly surplus
2. Set clear financial goals
3. Start with emergency fund
4. Then invest systematically

Feel free to ask specific questions about loans, investments, or savings!"""
    
    return advice
