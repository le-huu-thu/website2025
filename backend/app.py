from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from config import Config
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager , create_access_token , jwt_required, get_jwt_identity


app = Flask(__name__)
app.config.from_object(Config)

db = SQLAlchemy(app)
migrate = Migrate(app, db)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)
CORS(app)

# Import blueprint
from controllers.user_controller import user_bp
app.register_blueprint(user_bp)


from controllers.soundcloud_controller import soundcloud_download_bp
app.register_blueprint(soundcloud_download_bp, url_prefix="/soundcloud")

from controllers.image_controller import image_bp
app.register_blueprint(image_bp, url_prefix="/api/images")