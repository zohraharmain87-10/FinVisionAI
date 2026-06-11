# FinVision AI - Quick Start Guide

## 🚀 Start the Application

### 1. Start Backend (Terminal 1):
```bash
cd finvision-ai/backend
"C:\Users\Sanjana B C\AppData\Local\Programs\Python\Python312\python.exe" -m uvicorn main:app --reload
```
✅ Backend running on: http://localhost:8000

### 2. Start Frontend (Terminal 2):
```bash
cd finvision-ai/frontend
npm start
```
✅ Frontend running on: http://localhost:3000

---

## 🎯 Test the Complete System

### Scenario 1: Customer Applies for Loan

**Step 1: Login as Customer**
- Open: http://localhost:3000
- Username: `admin`
- Password: `admin123`
- ✅ Redirects to `/dashboard`

**Step 2: View Dashboard**
- See three scores:
  - CIBIL Score: ~850 (Excellent)
  - FinVision Score: ~870 (Excellent)
  - Eligibility Score: ~862 (Excellent)
- View detailed breakdowns

**Step 3: Apply for Loan**
- Click "Apply for Loan" in navbar
- Select: Personal Loan
- Amount: ₹500,000
- Click "Apply Now"

**Step 4: Get Result**
- ✅ Loan Eligible!
- 📋 Application ID: LA20260506XXXXXXXX
- Status: Pending Banker Review
- Approved Amount: ₹500,000
- Interest Rate: ~8-10%
- NPA Risk: Low

**Step 5: Logout**
- Click "Logout" in navbar

---

### Scenario 2: Banker Reviews Application

**Step 1: Login as Banker**
- Open: http://localhost:3000
- Username: `banker1`
- Password: `banker123`
- ✅ Redirects to `/banker`

**Step 2: View Dashboard**
- See statistics:
  - Total Applications: 1
  - Pending Review: 1
  - Approved: 0
  - Rejected: 0

**Step 3: Review Application**
- Click "Review" button on the application
- See full details:
  - Customer: Rajesh Kumar
  - Loan Type: Personal
  - Amount: ₹500,000
  - CIBIL: 850
  - Eligibility: 862
  - AI Decision: Eligible

**Step 4: Approve Application**
- Add comment: "Verified documents. Approved."
- Click "✓ Approve"
- ✅ Success message shown
- Statistics update:
  - Pending: 0
  - Approved: 1

---

## 📋 All Login Credentials

### 👥 CUSTOMERS (Apply for Loans):
```
admin / admin123     → Excellent profile (CIBIL: ~850)
demo / demo123       → Good profile (CIBIL: ~720)
user / user123       → Poor profile (CIBIL: ~550)
```

### 🏦 BANKERS (Review Applications):
```
banker1 / banker123  → Suresh Reddy (Senior Loan Officer)
banker2 / banker123  → Kavita Singh (Loan Manager)
manager / manager123 → Anil Kumar (Branch Manager)
```

---

## 🔄 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    LOGIN PAGE (/)                            │
│                                                              │
│  Enter credentials → Backend validates → Returns user role  │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    ┌─────────┴─────────┐
                    │                   │
            ┌───────▼──────┐    ┌──────▼────────┐
            │   CUSTOMER   │    │    BANKER     │
            │   (role)     │    │    (role)     │
            └───────┬──────┘    └──────┬────────┘
                    │                   │
        ┌───────────▼──────────┐       │
        │  CUSTOMER DASHBOARD  │       │
        │     (/dashboard)     │       │
        │                      │       │
        │  • View 3 Scores     │       │
        │  • Score Breakdowns  │       │
        │  • Apply for Loan    │       │
        │  • Get AI Advice     │       │
        └───────────┬──────────┘       │
                    │                   │
        ┌───────────▼──────────┐       │
        │  LOAN APPLICATION    │       │
        │      (/loan)         │       │
        │                      │       │
        │  • Fill Form         │       │
        │  • Submit            │       │
        │  • Get AI Decision   │       │
        │  • Get App ID        │       │
        └───────────┬──────────┘       │
                    │                   │
                    │  Application      │
                    │  Saved to DB      │
                    │                   │
                    └──────────┬────────┘
                               │
                    ┌──────────▼────────────┐
                    │  BANKER DASHBOARD     │
                    │     (/banker)         │
                    │                       │
                    │  • View Statistics    │
                    │  • See Applications   │
                    │  • Filter by Status   │
                    │  • Review Details     │
                    │  • Approve/Reject     │
                    └───────────────────────┘
```

---

## 🎯 Key Features to Test

### ✅ Customer Features:
- [x] Login with customer credentials
- [x] View three scores (CIBIL, FinVision, Eligibility)
- [x] See detailed score breakdowns
- [x] Apply for different loan types
- [x] Get instant AI decisions
- [x] Receive application ID
- [x] See improvement suggestions (if not eligible)

### ✅ Banker Features:
- [x] Login with banker credentials
- [x] View application statistics
- [x] Filter applications (Pending/Approved/Rejected/All)
- [x] Review application details
- [x] See AI recommendations
- [x] Approve applications with comments
- [x] Reject applications with reasons
- [x] Track approval rates

---

## 📊 Expected Results

### Customer "admin" (Excellent Profile):
- CIBIL Score: ~850
- FinVision Score: ~870
- Eligibility Score: ~862
- Loan Decision: **Eligible** ✅
- Interest Rate: ~8-10%
- NPA Risk: Low

### Customer "user" (Poor Profile):
- CIBIL Score: ~550
- FinVision Score: ~594
- Eligibility Score: ~576
- Loan Decision: **Not Eligible** ❌
- Suggestions: Improve payment history, reduce credit utilization

---

## 🐛 Troubleshooting

### Backend not starting?
```bash
# Check if port 8000 is free
netstat -ano | findstr :8000

# Kill process if needed
taskkill /PID <process_id> /F
```

### Frontend not starting?
```bash
# Check if port 3000 is free
netstat -ano | findstr :3000

# Clear cache and restart
npm cache clean --force
npm start
```

### Login not working?
- Check backend is running (http://localhost:8000)
- Check browser console for errors
- Verify credentials are correct
- Check network tab for API calls

---

## 📁 Important Files

### Backend:
- `main.py` - FastAPI app
- `routes/auth.py` - Login endpoints
- `routes/loan.py` - Loan endpoints
- `data/users_database.json` - User credentials
- `data/loan_applications.json` - Applications database

### Frontend:
- `App.js` - Routes configuration
- `pages/Login.js` - Login page
- `pages/Dashboard.js` - Customer dashboard
- `pages/LoanApplication.js` - Loan form
- `pages/BankerDashboard.js` - Banker interface

---

## 🎉 Success Indicators

✅ Backend shows: "✅ AWS credentials loaded successfully"
✅ Frontend shows: "Compiled successfully!"
✅ Login redirects to correct dashboard based on role
✅ Customer can see three scores
✅ Customer can apply for loan and get AI decision
✅ Application gets unique ID
✅ Banker can see application in dashboard
✅ Banker can approve/reject application
✅ Statistics update correctly

---

## 📞 Need Help?

Check these documents:
- `SYSTEM_OVERVIEW.md` - Complete system architecture
- `LOGIN_SYSTEM_EXPLAINED.md` - Detailed login explanation
- `TESTING_GUIDE.md` - Comprehensive testing steps

---

**Your system is fully functional and ready to use!** 🚀
