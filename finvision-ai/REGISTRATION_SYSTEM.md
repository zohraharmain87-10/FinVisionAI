# 📝 REGISTRATION SYSTEM - FINVISION AI

## Overview
New registration system with **bank account verification** and **PAN card authentication**. Users must have an existing bank account with FinVision Bank to register.

---

## 🎯 HOW IT WORKS

### **Registration Flow:**

```
Step 1: Account Verification
  ↓
User enters: Account Number + PAN Number
  ↓
System verifies: Account exists + PAN matches
  ↓
Step 2: Create Credentials
  ↓
User creates: Username + Password
  ↓
System fetches: CIBIL score + Credit history from bank database
  ↓
Registration Complete → User can login
```

---

## 📊 DATASETS USED

### **1. Bank Account Holders Database (Master)**
**File:** `finvision-ai/backend/data/bank_account_holders.json`

**Purpose:** Master database of all bank account holders with complete financial profiles

**Total Records:** 6 account holders

| Account Number | Account Holder | PAN Number | CIBIL Score | Monthly Income |
|---------------|----------------|------------|-------------|----------------|
| ACC1001234567 | Rajesh Kumar | ABCDE1234F | 900 | ₹85,000 |
| ACC1001234568 | Priya Sharma | FGHIJ5678K | 900 | ₹55,000 |
| ACC1001234569 | Amit Patel | KLMNO9012P | 566 | ₹35,000 |
| ACC1001234570 | Sneha Reddy | PQRST3456U | 900 | ₹95,000 |
| ACC1001234571 | Vikram Singh | UVWXY7890Z | 900 | ₹150,000 |
| ACC1001234572 | Ananya Iyer | ABCPQ1234R | 900 | ₹75,000 |

**Data Structure:**
```json
{
  "ACC1001234567": {
    "account_number": "ACC1001234567",
    "account_type": "Savings",
    "bank_name": "FinVision Bank",
    "branch": "Mumbai Main Branch",
    "ifsc_code": "FINV0001001",
    "account_holder_name": "Rajesh Kumar",
    "pan_number": "ABCDE1234F",
    "aadhaar_number": "123456789012",
    "date_of_birth": "1989-05-15",
    "email": "rajesh.kumar@email.com",
    "phone": "+91-9876543210",
    "age": 35,
    "employment": { ... },
    "credit_history": { ... },
    "savings_balance": 450000,
    "assets": { ... },
    "account_status": "Active"
  }
}
```

---

### **2. Registered Users Database**
**File:** `finvision-ai/backend/data/users_database.json`

**Purpose:** Stores registered users with login credentials

**Updated After Registration:** Yes - New user added with account_number reference

**Data Structure:**
```json
{
  "username123": {
    "user_id": "USER004",
    "username": "username123",
    "password": "password123",
    "role": "customer",
    "account_number": "ACC1001234567",
    "pan_number": "ABCDE1234F",
    "name": "Rajesh Kumar",
    "age": 35,
    "employment": { ... },
    "credit_history": { ... },
    "registered_date": "2026-05-06T..."
  }
}
```

---

## 🔐 REGISTRATION PROCESS

### **Step 1: Account Verification**

**User Input:**
- Bank Account Number (e.g., ACC1001234567)
- PAN Card Number (e.g., ABCDE1234F)

**Backend Verification:**
1. Check if account number exists in `bank_account_holders.json`
2. Verify PAN number matches the account
3. Return account holder name and bank details

**API Endpoint:** `POST /auth/verify-account`

**Request:**
```json
{
  "account_number": "ACC1001234567",
  "pan_number": "ABCDE1234F"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Account verified successfully",
  "account_holder_name": "Rajesh Kumar",
  "account_type": "Savings",
  "bank_name": "FinVision Bank",
  "branch": "Mumbai Main Branch"
}
```

**Response (Failure):**
```json
{
  "success": false,
  "message": "Account number not found in our records"
}
```
OR
```json
{
  "success": false,
  "message": "PAN number does not match with account records"
}
```

---

### **Step 2: Create Login Credentials**

**User Input:**
- Username (minimum 4 characters)
- Password (minimum 6 characters)
- Confirm Password

**Backend Processing:**
1. Check if username already exists
2. Check if account number already registered
3. Fetch complete credit profile from bank database
4. Calculate CIBIL, FinVision, Eligibility scores
5. Create user profile in `users_database.json`

**API Endpoint:** `POST /auth/register`

**Request:**
```json
{
  "account_number": "ACC1001234567",
  "pan_number": "ABCDE1234F",
  "username": "rajesh123",
  "password": "securepass123"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Registration successful! You can now login.",
  "user_id": "USER004",
  "account_holder_name": "Rajesh Kumar"
}
```

**Response (Failure):**
```json
{
  "success": false,
  "message": "Username already exists. Please choose a different username."
}
```
OR
```json
{
  "success": false,
  "message": "This account number is already registered. Please login instead."
}
```

---

## 🔄 LOGIN PROCESS (After Registration)

**User Input:**
- Username (created during registration)
- Password (created during registration)

**Backend Processing:**
1. Verify username and password
2. Fetch user profile from `users_database.json`
3. Get account details using `account_number`
4. Calculate real-time CIBIL scores from credit history
5. Return complete user profile with scores

**API Endpoint:** `POST /auth/login`

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "user_id": "USER004",
    "username": "rajesh123",
    "name": "Rajesh Kumar",
    "account_number": "ACC1001234567",
    "cibil_score": 900,
    "finvision_score": 900,
    "eligibility_score": 900,
    "employment": { ... },
    "savings_balance": 450000
  }
}
```

---

## 📱 FRONTEND PAGES

### **1. Register.js**
**Route:** `/register`

**Features:**
- 2-step registration process
- Account number + PAN verification
- Username + Password creation
- Real-time validation
- Progress indicator
- Sample accounts display

**UI Components:**
- Step 1: Account Verification Form
- Step 2: Credentials Creation Form
- Success/Error messages
- Back button
- Sample accounts info

---

### **2. Login.js (Updated)**
**Route:** `/login`

**New Features:**
- "Register New Account" button
- Redirects to `/register`

---

## 🔍 VALIDATION RULES

### **Account Number:**
- Format: ACC + 10 digits (e.g., ACC1001234567)
- Must exist in bank database
- Cannot be registered twice

### **PAN Number:**
- Format: 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)
- Must match account holder's PAN
- Case-insensitive (auto-converted to uppercase)

### **Username:**
- Minimum 4 characters
- Must be unique
- Alphanumeric allowed

### **Password:**
- Minimum 6 characters
- Must match confirmation
- No special requirements (can be enhanced)

---

## 🎓 SAMPLE TEST ACCOUNTS

### **Account 1: Excellent Credit (Rajesh Kumar)**
```
Account Number: ACC1001234567
PAN Number: ABCDE1234F
Expected CIBIL: 900
Expected Eligibility: 900
```

### **Account 2: Good Credit (Priya Sharma)**
```
Account Number: ACC1001234568
PAN Number: FGHIJ5678K
Expected CIBIL: 900
Expected Eligibility: 900
```

### **Account 3: Poor Credit (Amit Patel)**
```
Account Number: ACC1001234569
PAN Number: KLMNO9012P
Expected CIBIL: 566
Expected Eligibility: 594
```

### **Account 4: Excellent Credit (Sneha Reddy)**
```
Account Number: ACC1001234570
PAN Number: PQRST3456U
Expected CIBIL: 900
Expected Eligibility: 900
```

### **Account 5: Business Owner (Vikram Singh)**
```
Account Number: ACC1001234571
PAN Number: UVWXY7890Z
Expected CIBIL: 900
Expected Eligibility: 900
```

### **Account 6: Young Professional (Ananya Iyer)**
```
Account Number: ACC1001234572
PAN Number: ABCPQ1234R
Expected CIBIL: 900
Expected Eligibility: 900
```

---

## 🔧 BACKEND SERVICES

### **1. bank_account_service.py**
**Functions:**
- `load_bank_accounts()` - Load bank database
- `verify_account_pan()` - Verify account + PAN match
- `get_account_details()` - Get complete account info
- `get_account_credit_profile()` - Get credit-related data

### **2. user_service.py (Updated)**
**Functions:**
- `register_new_user()` - Register with account verification
- `authenticate_user()` - Login with username/password
- `get_user_profile()` - Get user profile with scores

### **3. eligibility_calculator.py**
**Functions:**
- `calculate_cibil_score()` - Calculate CIBIL (300-900)
- `calculate_finvision_score()` - Calculate FinVision (300-900)
- `calculate_eligibility_score()` - Calculate final score (300-900)

---

## 📊 DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    REGISTRATION                              │
│                                                              │
│  User enters Account Number + PAN                           │
│         ↓                                                    │
│  POST /auth/verify-account                                  │
│         ↓                                                    │
│  bank_account_service.py                                    │
│         ↓                                                    │
│  Load bank_account_holders.json                             │
│         ↓                                                    │
│  Verify: Account exists + PAN matches                       │
│         ↓                                                    │
│  Return: Account holder name + Bank details                 │
│         ↓                                                    │
│  User creates Username + Password                           │
│         ↓                                                    │
│  POST /auth/register                                        │
│         ↓                                                    │
│  user_service.py → register_new_user()                      │
│         ↓                                                    │
│  Fetch credit profile from bank database                    │
│         ↓                                                    │
│  Save to users_database.json                                │
│         ↓                                                    │
│  Registration Complete                                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                       LOGIN                                  │
│                                                              │
│  User enters Username + Password                            │
│         ↓                                                    │
│  POST /auth/login                                           │
│         ↓                                                    │
│  user_service.py → authenticate_user()                      │
│         ↓                                                    │
│  Load users_database.json                                   │
│         ↓                                                    │
│  Verify credentials                                         │
│         ↓                                                    │
│  Get account_number from user profile                       │
│         ↓                                                    │
│  Fetch credit history from bank database                    │
│         ↓                                                    │
│  eligibility_calculator.py                                  │
│         ↓                                                    │
│  Calculate CIBIL, FinVision, Eligibility scores             │
│         ↓                                                    │
│  Return complete profile with scores                        │
│         ↓                                                    │
│  Redirect to Dashboard                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ FEATURES IMPLEMENTED

✅ Bank account verification with PAN authentication  
✅ 2-step registration process  
✅ Real-time CIBIL score fetching from bank database  
✅ Duplicate account prevention  
✅ Duplicate username prevention  
✅ Password confirmation validation  
✅ PAN format validation  
✅ Account holder name display after verification  
✅ Sample accounts for testing  
✅ Error handling with user-friendly messages  
✅ Responsive UI with progress indicators  
✅ Automatic score calculation on login  

---

## 🚀 HOW TO TEST

### **Test Registration:**

1. Go to http://localhost:3000/register
2. Enter Account Number: `ACC1001234567`
3. Enter PAN Number: `ABCDE1234F`
4. Click "Verify Account"
5. See success message with account holder name
6. Create username: `testuser123`
7. Create password: `password123`
8. Confirm password: `password123`
9. Click "Complete Registration"
10. See success message
11. Redirected to login page

### **Test Login:**

1. Go to http://localhost:3000/login
2. Enter username: `testuser123`
3. Enter password: `password123`
4. Click "Login"
5. See dashboard with CIBIL score: 900
6. All credit history fetched from bank database

---

## 📝 NOTES

- **CIBIL scores are NOT stored** - They are calculated in real-time from credit history
- **Bank database is the master** - All financial data comes from there
- **Users database stores only credentials** - Account number links to bank database
- **One account = One registration** - Cannot register same account twice
- **PAN verification is mandatory** - Must match bank records

---

**Created:** May 6, 2026  
**Project:** FinVision AI - Smart Lending Platform  
**Version:** 2.0 (With Registration System)
