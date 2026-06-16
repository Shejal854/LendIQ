"""
LendIQ Credit Scoring Model
Uses Random Forest to predict loan default risk.
"""
import os
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler

MODEL_PATH  = 'lendiq_model.pkl'
SCALER_PATH = 'lendiq_scaler.pkl'

class CreditScoringModel:
    def __init__(self):
        self.model      = None
        self.scaler     = None
        self.is_trained = False

    def extract_features(self, data: dict) -> np.ndarray:
        """
        Features:
          [0] amount             - loan amount
          [1] tenure_months      - loan duration
          [2] credit_score       - user credit score (300-900)
          [3] debt_to_income     - loan amount / income estimate
          [4] amount_bucket      - 0=small(<50k), 1=medium, 2=large(>200k)
          [5] tenure_bucket      - 0=short(<12), 1=medium, 2=long(>36)
        """
        amount         = float(data.get('amount', 50000))
        tenure         = float(data.get('tenure_months', 12))
        credit_score   = float(data.get('credit_score', 600))
        income         = float(data.get('income_estimate', amount * 3))
        total_borrowed = float(data.get('total_borrowed', 0))

        dti            = amount / max(income, 1)
        amount_bucket  = 0 if amount < 50000 else (1 if amount < 200000 else 2)
        tenure_bucket  = 0 if tenure < 12 else (1 if tenure < 36 else 2)

        return np.array([[amount, tenure, credit_score, dti, amount_bucket, tenure_bucket]], dtype=np.float32)

    def _generate_training_data(self, n=3000):
        rng = np.random.default_rng(42)
        X, y = [], []
        for _ in range(n):
            amount       = rng.uniform(10000, 500000)
            tenure       = rng.choice([6,12,18,24,36,48,60])
            credit_score = rng.uniform(300, 900)
            income       = rng.uniform(amount * 1.5, amount * 6)
            dti          = amount / income
            ab           = 0 if amount < 50000 else (1 if amount < 200000 else 2)
            tb           = 0 if tenure < 12 else (1 if tenure < 36 else 2)

            # High risk: low credit score, high DTI, large amount
            risk = 0  # low risk default
            if credit_score < 500 or dti > 0.6: risk = 2   # high
            elif credit_score < 650 or dti > 0.4: risk = 1  # medium

            X.append([amount, tenure, credit_score, dti, ab, tb])
            y.append(risk)
        return np.array(X, dtype=np.float32), np.array(y)

    def train(self):
        X, y = self._generate_training_data()
        self.scaler = StandardScaler()
        X_scaled    = self.scaler.fit_transform(X)
        self.model  = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
        self.model.fit(X_scaled, y)
        self.is_trained = True
        joblib.dump(self.model,  MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)
        print('Credit scoring model trained and saved.')

    def load_or_train(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            self.model      = joblib.load(MODEL_PATH)
            self.scaler     = joblib.load(SCALER_PATH)
            self.is_trained = True
            print('Model loaded from disk.')
        else:
            print('No saved model found. Training from scratch...')
            self.train()

    def predict(self, features: np.ndarray) -> dict:
        X_scaled     = self.scaler.transform(features)
        risk_class   = int(self.model.predict(X_scaled)[0])
        probabilities = self.model.predict_proba(X_scaled)[0]
        risk_score   = float(probabilities[2] if len(probabilities) > 2 else probabilities[-1])

        risk_map  = {0: 'low', 1: 'medium', 2: 'high'}
        rate_map  = {0: 10.0, 1: 14.0, 2: 18.0}
        risk_level   = risk_map[risk_class]
        interest_rate = rate_map[risk_class]

        return {
            'risk_score':    round(risk_score, 4),
            'risk_level':    risk_level,
            'interest_rate': interest_rate,
            'probabilities': {
                'low':    round(float(probabilities[0]), 3),
                'medium': round(float(probabilities[1]), 3) if len(probabilities) > 2 else 0,
                'high':   round(float(probabilities[-1]), 3)
            }
        }
