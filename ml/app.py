"""
LendIQ ML Credit Scoring Service
Run: python app.py
"""
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from model import CreditScoringModel

app   = Flask(__name__)
CORS(app)
model = CreditScoringModel()
model.load_or_train()

@app.route('/health')
def health():
    return jsonify({'status': 'ok', 'model_trained': model.is_trained})

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    try:
        features = model.extract_features(data)
        result   = model.predict(features)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/test')
def test():
    """Quick test endpoint"""
    samples = [
        {'amount': 50000,  'tenure_months': 12, 'credit_score': 750, 'income_estimate': 200000},
        {'amount': 300000, 'tenure_months': 48, 'credit_score': 450, 'income_estimate': 350000},
        {'amount': 100000, 'tenure_months': 24, 'credit_score': 620, 'income_estimate': 250000},
    ]
    results = []
    for s in samples:
        f = model.extract_features(s)
        r = model.predict(f)
        results.append({**s, **r})
    return jsonify(results)

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f'LendIQ ML service on port {port}')
    app.run(host='0.0.0.0', port=port, debug=False)
