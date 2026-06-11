# 🏦 FinVision AI

AI-powered Smart Lending & Personalized Banking

## 🚀 Quick Start in Kiro

### Step 1 - Open in Kiro
- Extract this zip file
- Open folder in Kiro IDE
- Login with AWS credentials

### Step 2 - Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Step 3 - Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Step 4 - Docker (Recommended)
```bash
docker-compose up --build
```

## 🌐 Access App
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## ☁️ AWS Services Used
- Amazon Bedrock (Claude) - AI advice & decisions
- Amazon SageMaker - Credit risk model
- Amazon S3 - Document storage
- Amazon OpenSearch - Policy retrieval
- Amazon EC2 - App hosting
- Amazon EKS - Kubernetes deployment
- AWS Strands - AI agent orchestration
- LangChain - Pipeline management

## 📁 Project Structure
```
finvision-ai/
├── backend/
│   ├── main.py
│   ├── routes/
│   │   ├── loan.py
│   │   ├── auth.py
│   │   └── advice.py
│   ├── services/
│   │   ├── loan_service.py
│   │   └── advice_service.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── pages/
│   │   └── components/
│   └── package.json
├── infrastructure/
│   └── kubernetes/
│       └── deployment.yaml
├── docker-compose.yml
└── README.md
```

## 🏆 Hackathon - Cognizant Technoverse 2026
Built with ❤️ using AWS, Kiro IDE & Amazon Q
