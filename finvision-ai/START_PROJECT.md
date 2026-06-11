# 🚀 FINVISION AI - STARTUP GUIDE

## Complete Commands to Run the Project

---

## ✅ **CURRENT STATUS**

Both servers are **RUNNING** and **READY**:

- ✅ **Backend:** http://localhost:8000 (Python/FastAPI)
- ✅ **Frontend:** http://localhost:3000 (React)
- ✅ **Database:** 15 bank accounts loaded
- ✅ **AWS:** Using local logic (AWS token expired)

---

## 📋 **STARTUP COMMANDS**

### **Method 1: Quick Start (Recommended)**

Open **2 separate PowerShell terminals**:

#### **Terminal 1 - Backend:**
```powershell
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\backend"
C:\"Users"\"Sanjana B C"\AppData\Local\Programs\Python\Python312\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### **Terminal 2 - Frontend:**
```powershell
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\frontend"
npm start
```

---

### **Method 2: Stop and Restart Everything**

#### **Step 1: Stop All Processes**
```powershell
Get-Process | Where-Object {$_.ProcessName -eq "python" -or $_.ProcessName -eq "node"} | Stop-Process -Force
```

#### **Step 2: Start Backend**
```powershell
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\backend"
C:\"Users"\"Sanjana B C"\AppData\Local\Programs\Python\Python312\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Wait for: `✅ Application startup complete`

#### **Step 3: Start Frontend (New Terminal)**
```powershell
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\frontend"
npm start
```

Wait for: `Compiled successfully!`

---

## 🌐 **ACCESS THE APPLICATION**

### **Frontend (User Interface):**
- **URL:** http://localhost:3000
- **Login:** http://localhost:3000/login
- **Register:** http://localhost:3000/register
- **Dashboard:** http://localhost:3000/dashboard

### **Backend (API):**
- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/loan/stats

---

## 👥 **TEST ACCOUNTS**

### **Option 1: Use Existing Demo Accounts (Login Directly)**

#### **Customer Accounts:**
```
Username: admin
Password: admin123
CIBIL: 900 | Eligibility: 900 | ✅ ELIGIBLE
```

```
Username: demo
Password: demo123
CIBIL: 720 | Eligibility: 750 | ✅ ELIGIBLE
```

```
Username: user
Password: user123
CIBIL: 566 | Eligibility: 594 | ❌ NOT ELIGIBLE
```

#### **Banker Accounts:**
```
Username: banker1
Password: banker123
Role: Senior Loan Officer
```

```
Username: banker2
Password: banker123
Role: Loan Manager
```

```
Username: manager
Password: manager123
Role: Branch Manager
```

---

### **Option 2: Register New Account (15 Bank Accounts Available)**

Go to: http://localhost:3000/register

#### **Excellent Credit (Will be Eligible) ⭐⭐⭐⭐⭐**

**1. Rajesh Kumar**
```
Account Number: ACC1001234567
PAN Number: ABCDE1234F
Expected CIBIL: 900
Expected Eligibility: 900
Result: ✅ ELIGIBLE - Best interest rates
```

**2. Sneha Reddy**
```
Account Number: ACC1001234570
PAN Number: PQRST3456U
Expected CIBIL: 900
Expected Eligibility: 900
Result: ✅ ELIGIBLE - Best interest rates
```

**3. Vikram Singh**
```
Account Number: ACC1001234571
PAN Number: UVWXY7890Z
Expected CIBIL: 900
Expected Eligibility: 900
Result: ✅ ELIGIBLE - Premium customer
```

**4. Meera Nair**
```
Account Number: ACC1001234574
PAN Number: IJKLM6789N
Expected CIBIL: 850
Expected Eligibility: 880
Result: ✅ ELIGIBLE - Best interest rates
```

**5. Divya Kapoor**
```
Account Number: ACC1001234576
PAN Number: STUVW7890T
Expected CIBIL: 900
Expected Eligibility: 900
Result: ✅ ELIGIBLE - Premium customer
```

**6. Sanjay Rao**
```
Account Number: ACC1001234579
PAN Number: HIJKL9012W
Expected CIBIL: 880
Expected Eligibility: 900
Result: ✅ ELIGIBLE - Best interest rates
```

---

#### **Good Credit (Will be Eligible) ⭐⭐⭐⭐**

**7. Priya Sharma**
```
Account Number: ACC1001234568
PAN Number: FGHIJ5678K
Expected CIBIL: 720
Expected Eligibility: 750
Result: ✅ ELIGIBLE - Standard rates
```

**8. Ananya Iyer**
```
Account Number: ACC1001234572
PAN Number: ABCPQ1234R
Expected CIBIL: 780
Expected Eligibility: 820
Result: ✅ ELIGIBLE - Good rates
```

**9. Pooja Gupta**
```
Account Number: ACC1001234578
PAN Number: CDEFG5678V
Expected CIBIL: 760
Expected Eligibility: 800
Result: ✅ ELIGIBLE - Good rates
```

---

#### **Borderline (Will be Eligible with Conditions) ⭐⭐**

**10. Rahul Verma**
```
Account Number: ACC1001234573
PAN Number: DEFGH2345M
Expected CIBIL: 650
Expected Eligibility: 690
Result: ✅ ELIGIBLE - Higher interest rates
```

**11. Neha Joshi**
```
Account Number: ACC1001234580
PAN Number: MNOPQ3456X
Expected CIBIL: 630
Expected Eligibility: 670
Result: ✅ ELIGIBLE - Higher interest rates
```

---

#### **Poor Credit (Will be NOT Eligible) ❌**

**12. Amit Patel**
```
Account Number: ACC1001234569
PAN Number: KLMNO9012P
Expected CIBIL: 566
Expected Eligibility: 594
Result: ❌ NOT ELIGIBLE - Below threshold
```

**13. Karan Malhotra**
```
Account Number: ACC1001234575
PAN Number: NOPQR3456S
Expected CIBIL: 480
Expected Eligibility: 520
Result: ❌ NOT ELIGIBLE - High risk
```

**14. Arjun Desai**
```
Account Number: ACC1001234577
PAN Number: XYZAB1234U
Expected CIBIL: 420
Expected Eligibility: 480
Result: ❌ NOT ELIGIBLE - Very high risk
```

**15. Rohit Mehta**
```
Account Number: ACC1001234581
PAN Number: RSTUV7890Y
Expected CIBIL: 380
Expected Eligibility: 420
Result: ❌ NOT ELIGIBLE - Very high risk
```

---

## 🔧 **TROUBLESHOOTING**

### **Issue: "Account number not found"**
**Solution:** Clear browser cache
- Press **Ctrl + Shift + R** (Hard refresh)
- Or use Incognito mode: **Ctrl + Shift + N**

### **Issue: Backend not responding**
**Solution:** Restart backend
```powershell
Get-Process | Where-Object {$_.ProcessName -eq "python"} | Stop-Process -Force
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\backend"
C:\"Users"\"Sanjana B C"\AppData\Local\Programs\Python\Python312\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### **Issue: Frontend not loading**
**Solution:** Restart frontend
```powershell
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
cd "C:\Users\Sanjana B C\OneDrive\Desktop\finvision-ai\finvision-ai\frontend"
npm start
```

### **Issue: Port already in use**
**Solution:** Kill process on port
```powershell
# Kill process on port 8000 (Backend)
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Kill process on port 3000 (Frontend)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 📊 **VERIFY SERVERS ARE RUNNING**

### **Check Backend:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/loan/stats" -Method Get
```

Expected output:
```json
{
  "total_applications": 6,
  "pending": 4,
  "approved": 2,
  "rejected": 0
}
```

### **Check Frontend:**
Open browser: http://localhost:3000

---

## 🎯 **TESTING WORKFLOW**

### **1. Register New User**
1. Go to http://localhost:3000/register
2. Enter account number and PAN
3. Create username and password
4. Login with new credentials

### **2. Check Dashboard**
1. Login with credentials
2. View CIBIL and Eligibility scores
3. Check score breakdown

### **3. Apply for Loan**
1. Click "Apply for Loan"
2. Fill 4-step application form
3. Upload documents (PAN, Aadhaar, Income proof)
4. Submit application

### **4. Banker Review**
1. Login as banker (banker1/banker123)
2. Go to Banker Dashboard
3. Click "Review" on pending application
4. See AI recommendation
5. Approve or Reject

---

## 📁 **PROJECT STRUCTURE**

```
finvision-ai/
├── backend/
│   ├── main.py                          # FastAPI app
│   ├── routes/
│   │   ├── auth.py                      # Login/Register
│   │   └── loan.py                      # Loan operations
│   ├── services/
│   │   ├── user_service.py              # User management
│   │   ├── bank_account_service.py      # Account verification
│   │   ├── loan_service.py              # Loan processing
│   │   ├── loan_application_service.py  # Application management
│   │   └── eligibility_calculator.py    # Score calculation
│   └── data/
│       ├── bank_account_holders.json    # 15 bank accounts
│       ├── users_database.json          # Registered users
│       └── loan_applications.json       # Loan applications
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Login.js                 # Login page
│       │   ├── Register.js              # Registration page
│       │   ├── Dashboard.js             # Customer dashboard
│       │   ├── LoanApplicationNew.js    # Loan application
│       │   └── BankerDashboard.js       # Banker dashboard
│       └── components/
│           ├── Navbar.js                # Navigation
│           └── QuickEligibilityCheck.js # Eligibility calculator
└── Documentation/
    ├── START_PROJECT.md                 # This file
    ├── BANK_ACCOUNTS_SUMMARY.md         # 15 accounts details
    ├── REGISTRATION_SYSTEM.md           # Registration guide
    └── CIBIL_SCORE_DATASET.md          # CIBIL score explanation
```

---

## ✅ **CURRENT STATUS SUMMARY**

- ✅ Backend running on http://localhost:8000
- ✅ Frontend running on http://localhost:3000
- ✅ 15 bank accounts loaded and verified
- ✅ Registration system working
- ✅ Login system working
- ✅ CIBIL score calculation working
- ✅ Loan application system working
- ✅ Banker dashboard working
- ✅ AI recommendations working (local mode)
- ⚠️ AWS Bedrock token expired (using local logic)

---

**Project is READY to use!** 🎉

**Quick Start:** Open http://localhost:3000 in your browser!

---

**Last Updated:** May 6, 2026  
**Version:** 2.0 (With 15-user dataset)
