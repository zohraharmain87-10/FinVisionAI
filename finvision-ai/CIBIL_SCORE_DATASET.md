# 📊 CIBIL SCORE DATASET - FINVISION AI

## Overview
The CIBIL score is **NOT stored** in the database. It is **calculated in real-time** from the user's credit history data stored in `users_database.json`.

---

## 🎯 CIBIL Score Calculation Formula

**Range:** 300 - 900  
**Base Score:** 300

### 5 Factors (Total: 900 points max)

| Factor | Weightage | Max Points | Description |
|--------|-----------|------------|-------------|
| **Payment History** | 35% | 315 | On-time vs missed payments |
| **Credit Utilization** | 30% | 270 | Credit card usage ratio |
| **Credit History Length** | 15% | 135 | Age of oldest account |
| **Credit Mix** | 10% | 90 | Variety of loan types |
| **Recent Inquiries** | 10% | 90 | Number of recent credit checks |

---

## 📋 RAW DATA (Source: users_database.json)

### **User 1: admin (Rajesh Kumar) - Excellent Profile**

```json
{
  "credit_history": {
    "oldest_account_years": 10,
    "total_accounts": 6,
    "active_loans": [
      {
        "type": "Home Loan",
        "amount": 2500000,
        "emi": 25000,
        "months_paid": 48,
        "on_time_payments": 48,
        "missed_payments": 0
      },
      {
        "type": "Credit Card",
        "limit": 200000,
        "current_usage": 30000,
        "on_time_payments": 60,
        "missed_payments": 0
      }
    ],
    "closed_loans": [
      {
        "type": "Car Loan",
        "amount": 500000,
        "paid_on_time": true,
        "closure_year": 2022
      }
    ],
    "total_missed_payments": 0,
    "defaults": 0,
    "settlements": 0
  },
  "recent_inquiries": 1
}
```

**CIBIL Score Calculation:**
- **Payment History:** 108 payments, 108 on-time = 100% → **315 points**
- **Credit Utilization:** ₹30,000 / ₹200,000 = 15% (excellent) → **270 points**
- **Credit History Length:** 10 years → **135 points**
- **Credit Mix:** 3 types (Home, Credit Card, Car) → **70 points**
- **Recent Inquiries:** 1 inquiry → **70 points**

**Total CIBIL Score: 300 + 315 + 270 + 135 + 70 + 70 = 1160 → Capped at 900**

**Final CIBIL Score: 900 ⭐ (Excellent)**

---

### **User 2: demo (Priya Sharma) - Good Profile**

```json
{
  "credit_history": {
    "oldest_account_years": 5,
    "total_accounts": 4,
    "active_loans": [
      {
        "type": "Personal Loan",
        "amount": 300000,
        "emi": 8500,
        "months_paid": 18,
        "on_time_payments": 17,
        "missed_payments": 1
      },
      {
        "type": "Credit Card",
        "limit": 100000,
        "current_usage": 45000,
        "on_time_payments": 40,
        "missed_payments": 2
      }
    ],
    "closed_loans": [],
    "total_missed_payments": 3,
    "defaults": 0,
    "settlements": 0
  },
  "recent_inquiries": 3
}
```

**CIBIL Score Calculation:**
- **Payment History:** 60 total, 57 on-time = 95% → **299 points**
- **Credit Utilization:** ₹45,000 / ₹100,000 = 45% (moderate) → **200 points**
- **Credit History Length:** 5 years → **85 points**
- **Credit Mix:** 2 types (Personal, Credit Card) → **50 points**
- **Recent Inquiries:** 3 inquiries → **70 points**

**Total CIBIL Score: 300 + 299 + 200 + 85 + 50 + 70 = 1004 → Capped at 900**

**Final CIBIL Score: 900 ⭐ (Excellent)**

---

### **User 3: user (Amit Patel) - Poor Profile**

```json
{
  "credit_history": {
    "oldest_account_years": 2,
    "total_accounts": 2,
    "active_loans": [
      {
        "type": "Credit Card",
        "limit": 50000,
        "current_usage": 42000,
        "on_time_payments": 15,
        "missed_payments": 5
      }
    ],
    "closed_loans": [],
    "total_missed_payments": 5,
    "defaults": 1,
    "settlements": 0
  },
  "recent_inquiries": 6
}
```

**CIBIL Score Calculation:**
- **Payment History:** 20 total, 15 on-time = 75% → **236 points** - 100 (default penalty) = **136 points**
- **Credit Utilization:** ₹42,000 / ₹50,000 = 84% (very high) → **60 points**
- **Credit History Length:** 2 years → **30 points**
- **Credit Mix:** 1 type (Credit Card only) → **30 points**
- **Recent Inquiries:** 6 inquiries → **10 points**

**Total CIBIL Score: 300 + 136 + 60 + 30 + 30 + 10 = 566**

**Final CIBIL Score: 566 ⚠️ (Poor)**

---

## 📊 CIBIL SCORE SUMMARY TABLE

| Username | Name | CIBIL Score | Rating | Payment History | Credit Utilization | History Length | Credit Mix | Inquiries |
|----------|------|-------------|--------|-----------------|-------------------|----------------|------------|-----------|
| **admin** | Rajesh Kumar | **900** | Excellent ⭐ | 315/315 (100%) | 270/270 (15%) | 135/135 (10y) | 70/90 (3 types) | 70/90 (1) |
| **demo** | Priya Sharma | **900** | Excellent ⭐ | 299/315 (95%) | 200/270 (45%) | 85/135 (5y) | 50/90 (2 types) | 70/90 (3) |
| **user** | Amit Patel | **566** | Poor ⚠️ | 136/315 (75%) | 60/270 (84%) | 30/135 (2y) | 30/90 (1 type) | 10/90 (6) |

---

## 🔍 DETAILED BREAKDOWN BY USER

### **1. admin (Rajesh Kumar) - CIBIL: 900**

| Factor | Score | Details |
|--------|-------|---------|
| Base Score | 300 | Starting point |
| Payment History | 315 | 108/108 payments on time (100%) |
| Credit Utilization | 270 | Using 15% of ₹2L limit (excellent) |
| Credit History | 135 | 10 years old account |
| Credit Mix | 70 | Home Loan + Credit Card + Car Loan (3 types) |
| Recent Inquiries | 70 | Only 1 recent inquiry |
| **TOTAL** | **1160 → 900** | **Capped at maximum** |

**Rating:** Excellent ⭐  
**Loan Approval:** Very High Chance  
**Interest Rate:** Lowest (9.5%)

---

### **2. demo (Priya Sharma) - CIBIL: 900**

| Factor | Score | Details |
|--------|-------|---------|
| Base Score | 300 | Starting point |
| Payment History | 299 | 57/60 payments on time (95%) |
| Credit Utilization | 200 | Using 45% of ₹1L limit (moderate) |
| Credit History | 85 | 5 years old account |
| Credit Mix | 50 | Personal Loan + Credit Card (2 types) |
| Recent Inquiries | 70 | 3 recent inquiries |
| **TOTAL** | **1004 → 900** | **Capped at maximum** |

**Rating:** Excellent ⭐  
**Loan Approval:** High Chance  
**Interest Rate:** Low (9.5%)

---

### **3. user (Amit Patel) - CIBIL: 566**

| Factor | Score | Details |
|--------|-------|---------|
| Base Score | 300 | Starting point |
| Payment History | 136 | 15/20 on time (75%) - 100 penalty for 1 default |
| Credit Utilization | 60 | Using 84% of ₹50K limit (very high) |
| Credit History | 30 | Only 2 years old account |
| Credit Mix | 30 | Only Credit Card (1 type) |
| Recent Inquiries | 10 | 6 recent inquiries (too many) |
| **TOTAL** | **566** | **Below minimum threshold** |

**Rating:** Poor ⚠️  
**Loan Approval:** Very Low Chance  
**Interest Rate:** High (12.5%+) or Rejected

---

## 📈 CIBIL SCORE RATING SCALE

| Score Range | Rating | Approval Chance | Interest Rate | Description |
|-------------|--------|-----------------|---------------|-------------|
| **800-900** | Excellent ⭐⭐⭐⭐⭐ | 95%+ | 9.5% - 10.5% | Best rates, instant approval |
| **750-799** | Very Good ⭐⭐⭐⭐ | 85%+ | 10.5% - 11.5% | Good rates, quick approval |
| **700-749** | Good ⭐⭐⭐ | 70%+ | 11.5% - 12.5% | Standard rates |
| **650-699** | Fair ⭐⭐ | 50%+ | 12.5% - 13.5% | Higher rates, conditions apply |
| **600-649** | Poor ⭐ | 30%+ | 13.5% - 15% | High rates, guarantor needed |
| **300-599** | Very Poor ❌ | <20% | 15%+ or Rejected | Likely rejection |

---

## 🎯 HOW TO IMPROVE CIBIL SCORE

### **For Amit Patel (user) - Current: 566**

**Priority Actions:**
1. ✅ **Pay all bills on time** for next 6-12 months → +100 points
2. ✅ **Reduce credit card usage** from 84% to below 30% → +140 points
3. ✅ **Clear the default** and maintain good history → +100 points
4. ✅ **Avoid new credit inquiries** for 6 months → +60 points
5. ✅ **Keep account active** for 3+ years → +30 points

**Potential Score After 12 Months:** 566 → 750+ (Very Good)

---

## 💾 WHERE IS THIS DATA STORED?

### **Source File:**
```
finvision-ai/backend/data/users_database.json
```

### **Calculation Service:**
```
finvision-ai/backend/services/eligibility_calculator.py
Function: calculate_cibil_score(user_profile)
```

### **When Calculated:**
- ✅ On user login
- ✅ On dashboard load
- ✅ On loan application submission
- ✅ On profile view

### **NOT Stored:**
❌ CIBIL scores are **NOT saved** to database  
✅ They are **calculated in real-time** from credit history data

---

## 🔄 DATA FLOW

```
User Login
    ↓
Load users_database.json
    ↓
Extract credit_history data
    ↓
eligibility_calculator.py
    ↓
calculate_cibil_score()
    ↓
Return CIBIL Score (300-900)
    ↓
Display on Dashboard
```

---

## 📝 SAMPLE API RESPONSE

```json
{
  "user_id": "USER001",
  "username": "admin",
  "name": "Rajesh Kumar",
  "cibil_score": 900,
  "cibil_rating": "Excellent",
  "cibil_breakdown": {
    "payment_history": 315,
    "credit_utilization": 270,
    "credit_history_length": 135,
    "credit_mix": 70,
    "recent_inquiries": 70
  }
}
```

---

## 🎓 CIBIL SCORE FACTORS EXPLAINED

### **1. Payment History (35% - Most Important)**
- **What:** Percentage of on-time payments
- **Impact:** Missed payments reduce score significantly
- **Penalty:** -100 points per default, -50 per settlement

### **2. Credit Utilization (30%)**
- **What:** How much credit you're using vs available
- **Ideal:** Below 30% utilization
- **Example:** Using ₹30K of ₹100K limit = 30% (Good)

### **3. Credit History Length (15%)**
- **What:** Age of your oldest credit account
- **Ideal:** 10+ years
- **Impact:** Longer history = higher score

### **4. Credit Mix (10%)**
- **What:** Variety of credit types (Home, Car, Personal, Credit Card)
- **Ideal:** 3-4 different types
- **Impact:** Diverse credit = better score

### **5. Recent Inquiries (10%)**
- **What:** Number of times you applied for credit recently
- **Ideal:** 0-2 inquiries
- **Impact:** Too many inquiries = credit hungry = lower score

---

## 🚀 USAGE IN FINVISION AI

### **Frontend Display:**
- `Dashboard.js` - Shows CIBIL score with breakdown
- `LoanApplicationNew.js` - Auto-fetches CIBIL for application

### **Backend Processing:**
- `user_service.py` - Calculates on login
- `loan_service.py` - Uses for loan decision
- `eligibility_calculator.py` - Core calculation logic

### **Loan Decision:**
- **Minimum CIBIL:** 600 (below = auto-reject)
- **Recommended:** 650+ for approval
- **Best Rates:** 750+ gets lowest interest

---

**Generated:** May 6, 2026  
**Project:** FinVision AI - Smart Lending Platform  
**Dataset Version:** 1.0
