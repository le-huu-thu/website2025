from flask import Blueprint, request, jsonify , current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, create_access_token
from app import db, bcrypt
from models import User
from werkzeug.utils import secure_filename
import os

user_bp = Blueprint('user', __name__)

# ĐĂNG KÝ NGƯỜI DÙNG
@user_bp.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    user_type = data.get('user_type', 'public')  # Default to 'public' if not provided
    gender = data.get('gender')

    if not username or not password or not email:
        return jsonify({"msg": "Username , Email and password are required"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"msg": "User already exists"}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "Email already exists"}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(username=username, password=hashed_password , email=email , gender=gender , user_type=user_type)
    
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"msg": "User created successfully"}), 201

# ĐĂNG NHẬP NGƯỜI DÙNG
@user_bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "Username and password are required"}), 400

    user = User.query.filter_by(username=username).first()
    
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({"msg": "Invalid credentials"}), 401

    access_token = create_access_token(identity=user.username)    
    return jsonify(access_token=access_token), 200

# LẤY THÔNG TIN NGƯỜI DÙNG
@user_bp.route('/api/users/me', methods=['GET'])
@jwt_required()  # Bắt buộc phải có JWT token
def get_current_user():
    # Lấy user_id từ token
    current_username = get_jwt_identity()
    
    # Truy vấn thông tin user
    user = User.query.filter_by(username=current_username).first()
    if not user:
        return jsonify({"error": "Người dùng không tồn tại"}), 404

    # Trả về thông tin (ẩn mật khẩu)
    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phone": user.phone,
        "gender": user.gender,
        "user_type": user.user_type,
        "avatar": user.avatar,
        "cover_image": user.cover_image 
    }), 200



