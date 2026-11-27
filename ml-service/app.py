from flask import Flask
try:
    from flask_cors import CORS
except ImportError:
    def CORS(app, *args, **kwargs):
        return app
from app.routes.prediction import prediction_bp
from app.services.prediction_service import PredictionService
import os

def create_app():
    app = Flask(__name__)
    CORS(app, origins=['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:5500', '*'])
    app.register_blueprint(prediction_bp)
    
    @app.route('/')
    def index():
        return {'service': 'AI Crop Disease Detection ML Service', 'version': '1.0.0', 'status': 'running'}
    
    return app

if __name__ == '__main__':
    app = create_app()
    # Load model on startup
    ps = PredictionService.get_instance()
    ps.load_model()
    port = int(os.environ.get('ML_PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
