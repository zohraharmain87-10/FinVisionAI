# FinVision AI - Testing Guide

## 🧪 Complete Testing Workflow

### ✅ Test 1: Customer Login and Dashboard

1. **Open Browser**: http://localhost:3000
2. **Login as Customer**: 
   - Username: `admin`
   - Password: `admin123`
3. **Expected Result**: 
   - Redirects to `/dashboard`
   - Shows three scores: CIBIL (~850), FinVision (~870), Eligibility (~870)
   - Displays score breakdowns with factors
   - Shows "Excellent" ratings

---

### ✅ Test 2: Loan Application (Eligible Customer)

1. **Navigate to Loan Application**: Click "Apply for Loan" in navbar
2. **Verify Profile Card**: 
   - Name: Rajesh Kumar
   - Monthly Income: ₹85,000
   - All three scores displayed
3. **Fill Application**:
   - Loan Type: Personal
   - Loan Amount: 500000
4. **Click "Apply Now"**
5. **Expected Result**:
   - ✅ Shows "Loan Eligible!"
   - 📋 Application ID displayed (e.g., LA20260506XXXXXXXX)
   - Status: "Pending Banker Review"
   - Approved Amount: ₹500,000 (or adjusted)
   - Interest Rate: ~8-10%
   - NPA Risk: Low
   - AI reasons listed

---

### ✅ Test 3: Loan Application (Not Eligible Customer)

1. **Logout**: Click logout in navbar
2. **Login as Poor Credit User**:
   - Username: `user`
   - Password: `user123`
3. **Navigate to Loan Application**
4. **Fill Application**:
   - Loan Type: Personal
   - Loan Amount: 500000
5. **Click "Apply Now"**
6. **Expected Result**:
   - ❌ Shows "Not Eligible"
   - Application ID still generated
   - Status: "Pending Banker Review"
   - 💡 Improvement suggestions displayed:
     - Pay bills on time
     - Reduce credit utilization
     - Build credit history
     - Avoid multiple loan inquiries

---

### ✅ Test 4: Banker Login and Dashboard

1. **Logout from Customer Account**
2. **Login as Banker**:
   - Username: `banker1`
   - Password: `banker123`
3. **Expected Result**:
   - Redirects to `/banker` (Banker Dashboard)
   - Shows statistics:
     - Total Applications
     - Pending Review
     - Approved
     - Rejected
     - Approval Rate
   - Shows filter tabs: Pending, Approved, Rejected, All
   - Displays applications table with:
     - Application ID
     - Customer Name
     - Loan Type
     - Amount
     - CIBIL Score
     - Eligibility Score
     - AI Decision
     - Status
     - Review button

---

### ✅ Test 5: Review and Approve Application

1. **In Banker Dashboard**: Click "Review" on any pending application
2. **Verify Modal Shows**:
   - Application details
   - Customer information
   - All three scores (CIBIL, FinVision, Eligibility)
   - AI analysis and decision
   - AI reasons
   - NPA risk assessment
3. **Add Comments** (optional): "Verified documents. Approved."
4. **Click "✓ Approve"**
5. **Expected Result**:
   - Success message: "Application approved successfully!"
   - Modal closes
   - Application status changes to "Approved"
   - Statistics update (Approved count increases)

---

### ✅ Test 6: Review and Reject Application

1. **Click "Review"** on another pending application
2. **Add Comments**: "Insufficient income documentation"
3. **Click "× Reject"**
4. **Expected Result**:
   - Success message: "Application rejected successfully!"
   - Application status changes to "Rejected"
   - Statistics update (Rejected count increases)

---

### ✅ Test 7: Filter Applications

1. **Click "Approved" Tab**:
   - Shows only approved applications
   - Count matches statistics
2. **Click "Rejected" Tab**:
   - Shows only rejected applications
3. **Click "Pending" Tab**:
   - Shows only pending applications
4. **Click "All" Tab**:
   - Shows all applications

---

### ✅ Test 8: Multiple Customer Applications

1. **Logout from Banker Account**
2. **Login as Different Customer**:
   - Username: `demo`
   - Password: `demo123`
3. **Apply for Multiple Loans**:
   - Application 1: Personal Loan - ₹300,000
   - Application 2: Home Loan - ₹2,000,000
4. **Expected Result**:
   - Each application gets unique ID
   - Both saved to database
   - Both show "Pending Banker Review"

---

### ✅ Test 9: Verify Database Persistence

1. **Check Backend File**: `finvision-ai/backend/data/loan_applications.json`
2. **Expected Content**:
   ```json
   {
     "applications": [
       {
         "application_id": "LA20260506XXXXXXXX",
         "user_id": "USER001",
         "user_name": "Rajesh Kumar",
         "loan_type": "Personal",
         "loan_amount": 500000,
         "cibil_score": 850,
         "finvision_score": 870,
         "eligibility_score": 862,
         "ai_decision": "Eligible",
         "status": "Approved",
         "banker_name": "Suresh Reddy",
         "banker_comments": "Verified documents. Approved.",
         ...
       }
     ]
   }
   ```

---

### ✅ Test 10: Backend API Endpoints

**Test with Browser or Postman:**

1. **Health Check**:
   - GET http://localhost:8000/
   - Expected: `{"message": "FinVision AI is running!"}`

2. **Login API**:
   - POST http://localhost:8000/auth/login
   - Body: `{"username": "admin", "password": "admin123"}`
   - Expected: User profile with all three scores

3. **Get All Applications**:
   - GET http://localhost:8000/loan/applications/all
   - Expected: List of all applications

4. **Get Pending Applications**:
   - GET http://localhost:8000/loan/applications/pending
   - Expected: List of pending applications

5. **Get Statistics**:
   - GET http://localhost:8000/loan/stats
   - Expected: Application statistics

---

## 🐛 Common Issues and Solutions

### Issue 1: Backend Not Starting
**Solution**: Check if Python path is correct and port 8000 is free
```bash
"C:\Users\Sanjana B C\AppData\Local\Programs\Python\Python312\python.exe" -m uvicorn main:app --reload
```

### Issue 2: Frontend Not Starting
**Solution**: Check if Node.js is installed and port 3000 is free
```bash
npm start
```

### Issue 3: AWS Credentials Error
**Solution**: Check `.env` file has valid credentials
```
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_SESSION_TOKEN=your_token
AWS_DEFAULT_REGION=us-east-1
```

### Issue 4: Login Not Working
**Solution**: 
- Check backend is running on port 8000
- Verify credentials match users_database.json
- Check browser console for errors

### Issue 5: Applications Not Saving
**Solution**:
- Check `loan_applications.json` file exists
- Verify file permissions
- Check backend logs for errors

### Issue 6: Banker Dashboard Empty
**Solution**:
- Apply for loans as customer first
- Check filter tabs (might be on wrong filter)
- Verify backend API is returning data

---

## 📊 Expected Test Results Summary

| Test | Customer | Expected Outcome |
|------|----------|------------------|
| Login | admin/admin123 | Redirect to /dashboard, show excellent scores |
| Login | user/user123 | Redirect to /dashboard, show poor scores |
| Login | banker1/banker123 | Redirect to /banker, show dashboard |
| Apply Loan | admin (₹500k) | Eligible, Application ID, Pending Review |
| Apply Loan | user (₹500k) | Not Eligible, Suggestions shown, Pending Review |
| Banker Review | Any application | Can approve/reject with comments |
| Filter | Pending tab | Shows only pending applications |
| Statistics | Banker dashboard | Shows correct counts and percentages |

---

## ✅ Success Criteria

- [x] Customers can login and see three scores
- [x] Customers can apply for loans
- [x] AI provides instant decisions
- [x] Applications are saved with unique IDs
- [x] Bankers can login to separate dashboard
- [x] Bankers can view all applications
- [x] Bankers can filter by status
- [x] Bankers can approve/reject applications
- [x] Statistics update in real-time
- [x] Improvement suggestions shown for rejections
- [x] Both CIBIL and Eligibility scores used for decisions

---

## 🎯 Test Coverage

- ✅ Authentication (Customer & Banker)
- ✅ Role-based routing
- ✅ Score calculation (3 scores)
- ✅ Loan application submission
- ✅ AI decision making
- ✅ Application persistence
- ✅ Banker review workflow
- ✅ Status updates
- ✅ Statistics calculation
- ✅ Filter functionality
- ✅ Suggestion generation

---

**All tests should pass with the current implementation!**
