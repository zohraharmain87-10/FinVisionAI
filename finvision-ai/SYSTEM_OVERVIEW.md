# FinVision AI - Complete System Overview

## 🎯 Project Summary
FinVision AI is a smart lending platform with dual-role authentication (Customer & Banker) that uses AWS Bedrock AI for intelligent loan decisions.

---

## 🔐 Login Credentials

### Customer Accounts (Apply for Loans)
- **admin / admin123** - Excellent profile (CIBIL: ~850, Eligibility: ~870)
- **demo / demo123** - Good profile (CIBIL: ~720, Eligibility: ~750)
- **user / user123** - Poor profile (CIBIL: ~550, Eligibility: ~594)

### Banker Accounts (Review & Approve Loans)
- **banker1 / banker123** - Suresh Reddy (Senior Loan Officer)
- **banker2 / banker123** - Kavita Singh (Loan Manager)
- **manager / manager123** - Anil Kumar (Branch Manager)

---

## 🏗️ System Architecture

### Frontend (React - Port 3000)
- **Login Page** (`/`) - Role-based authentication
- **Customer Dashboard** (`/dashboard`) - View scores and financial profile
- **Loan Application** (`/loan`) - Apply for loans with instant AI decision
- **Financial Advice** (`/advice`) - Get AI-powered financial guidance
- **Banker Dashboard** (`/banker`) - Review and approve/reject applications

### Backend (FastAPI - Port 8000)
- **Auth Routes** (`/auth/*`) - Login and authentication
- **Loan Routes** (`/loan/*`) - Loan application and management
- **Advice Routes** (`/advice/*`) - Financial advice generation

---

## 📊 Three-Score System

### 1. CIBIL Score (300-900)
Traditional credit scoring based on credit history:
- Payment History (35%)
- Credit Utilization (30%)
- Credit History Length (15%)
- Credit Mix (10%)
- Recent Inquiries (10%)

### 2. FinVision Score (300-900)
Proprietary multi-factor scoring:
- Credit Factors (50%)
- Employment Stability (20%)
- Income Level (15%)
- Savings & Assets (15%)

### 3. Eligibility Score (300-900)
Final loan eligibility score:
- CIBIL Score (40%)
- FinVision Score (60%)

---

## 🔄 Complete Workflow

### Customer Journey:
1. **Login** as customer (e.g., admin/admin123)
2. **View Dashboard** - See all three scores with detailed breakdowns
3. **Apply for Loan** - Select loan type and amount
4. **Get Instant AI Decision** - AWS Bedrock analyzes application
5. **Receive Application ID** - Application saved for banker review
6. **Wait for Banker Approval** - Status shows "Pending Banker Review"

### Banker Journey:
1. **Login** as banker (e.g., banker1/banker123)
2. **View Dashboard** - See statistics and pending applications
3. **Filter Applications** - Pending, Approved, Rejected, or All
4. **Review Application** - Click "Review" to see full details
5. **Make Decision** - Approve or Reject with optional comments
6. **Track Statistics** - Monitor approval rates and loan amounts

---

## 🤖 AI Decision Logic

### Eligibility Criteria:
- **CIBIL Score** must be ≥ 600
- **Eligibility Score** must be ≥ 600
- Both conditions must be met

### AI Analysis Includes:
- Approved loan amount (may be less than requested)
- Interest rate (based on risk profile)
- NPA (Non-Performing Asset) risk assessment
- Compliance check
- Detailed reasons for decision
- Improvement suggestions (if not eligible)

### Dual Decision System:
1. **AI Decision** - Instant automated analysis
2. **Banker Decision** - Final human approval/rejection

---

## 📁 Key Files

### Backend:
- `main.py` - FastAPI application entry point
- `routes/auth.py` - Authentication endpoints
- `routes/loan.py` - Loan application endpoints
- `services/user_service.py` - User authentication and profile management
- `services/eligibility_calculator.py` - Three-score calculation logic
- `services/loan_service.py` - AI loan decision logic (AWS Bedrock)
- `services/loan_application_service.py` - Application database management
- `data/users_database.json` - User profiles and credentials
- `data/loan_applications.json` - Loan applications database

### Frontend:
- `App.js` - React Router configuration
- `pages/Login.js` - Role-based login with redirect
- `pages/Dashboard.js` - Customer dashboard with three scores
- `pages/LoanApplication.js` - Loan application form
- `pages/BankerDashboard.js` - Banker review interface
- `components/Navbar.js` - Navigation component

---

## 🚀 How to Run

### Start Backend:
```bash
cd finvision-ai/backend
"C:\Users\Sanjana B C\AppData\Local\Programs\Python\Python312\python.exe" -m uvicorn main:app --reload
```

### Start Frontend:
```bash
cd finvision-ai/frontend
npm start
```

### Access Application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 🔑 Key Features

### For Customers:
✅ Auto-calculated three-score system (CIBIL, FinVision, Eligibility)
✅ Instant AI-powered loan decisions
✅ Detailed score breakdowns with factors
✅ Improvement suggestions for rejected applications
✅ Application tracking with unique ID
✅ Financial advice powered by AWS Bedrock

### For Bankers:
✅ Comprehensive dashboard with statistics
✅ Filter applications by status
✅ Detailed application review interface
✅ Approve/Reject with comments
✅ View AI recommendations
✅ Track approval rates and loan amounts

---

## 🔒 Security Features

- Role-based authentication (Customer vs Banker)
- Secure credential validation
- AWS credentials stored in .env file
- Session management with localStorage
- Protected routes based on user role

---

## 🌟 Business Value

### For Financial Institutions:
- **Faster Processing** - Instant AI decisions reduce wait time
- **Risk Assessment** - Multi-factor scoring reduces NPA risk
- **Compliance** - Automated compliance checks
- **Efficiency** - Bankers focus on edge cases, not routine approvals
- **Data-Driven** - AI learns from patterns and improves over time

### For Customers:
- **Transparency** - Clear understanding of eligibility factors
- **Guidance** - Actionable suggestions to improve scores
- **Speed** - Instant preliminary decisions
- **Fairness** - Objective AI analysis reduces bias

---

## 📈 Future Enhancements

- Real-time CIBIL score integration
- Document upload and verification
- Email/SMS notifications for status updates
- Customer application history view
- Advanced analytics for bankers
- Machine learning model training on historical data
- Integration with core banking systems

---

## 🛠️ Technology Stack

- **Frontend**: React, React Router, Axios
- **Backend**: FastAPI, Python 3.12
- **AI**: AWS Bedrock (Claude 3 Haiku)
- **Database**: JSON files (can be migrated to PostgreSQL/MongoDB)
- **Authentication**: Custom JWT-ready implementation
- **Deployment**: Docker-ready with docker-compose.yml

---

## 📝 Notes

- AWS credentials are temporary (valid for 2 days)
- Synthetic user data for demonstration
- All three scores are auto-calculated on login
- Applications are saved even if AI rejects them
- Bankers can override AI decisions
- System uses both CIBIL and Eligibility scores for decisions

---

## ✅ Current Status

**FULLY FUNCTIONAL** - All features implemented and tested:
- ✅ Role-based authentication working
- ✅ Three-score system calculating correctly
- ✅ Loan applications saving to database
- ✅ Banker dashboard displaying applications
- ✅ Approve/Reject functionality working
- ✅ AWS Bedrock AI integration active
- ✅ Frontend and backend running smoothly

---

**Last Updated**: Context Transfer - All features complete and operational
