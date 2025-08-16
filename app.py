# app.py
from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

# Mock forex data
forex_pairs = {
    'EUR/USD': round(random.uniform(1.05, 1.15), 4),
    'GBP/USD': round(random.uniform(1.20, 1.30), 4),
    'USD/JPY': round(random.uniform(140, 150), 2)
}

alerts = []  # Store user alerts

@app.route('/')
def dashboard():
    return render_template('dashboard.html', pairs=forex_pairs)

@app.route('/alerts')
def alerts_page():
    return render_template('alerts.html', alerts=alerts)

@app.route('/create_alert', methods=['POST'])
def create_alert():
    pair = request.form['pair']
    target_price = float(request.form['target_price'])
    alerts.append({'pair': pair, 'target': target_price})
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(debug=True)