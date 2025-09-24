from flask import Blueprint, request, jsonify, send_file
import yt_dlp
import os
import uuid
import logging
from pathlib import Path
import tempfile


soundcloud_download_bp = Blueprint("soundcloud", __name__)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DOWNLOAD_DIR = "downloads"
os.makedirs(DOWNLOAD_DIR, exist_ok=True)

@soundcloud_download_bp.route("/download", methods=["POST"])
def download_track():
    data = request.json
    url = data.get("url")
    
    if not url:
        return jsonify({"error": "Thiếu URL"}), 400
    
    # Validate SoundCloud URL
    if "soundcloud.com" not in url.lower():
        return jsonify({"error": "URL không phải từ SoundCloud"}), 400

    file_id = str(uuid.uuid4())
    output_template = os.path.join(DOWNLOAD_DIR, f"{file_id}.%(ext)s")

    # Cải thiện ydl_opts để có chất lượng tốt nhất
    ydl_opts = {
        # Format tốt nhất: ưu tiên audio chất lượng cao
        "format": "bestaudio[ext=m4a]/bestaudio[ext=mp3]/bestaudio/best",
        "outtmpl": output_template,
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
            "preferredquality": "320",  # 320kbps - chất lượng cao nhất
        }],
        # Thêm metadata vào file
        "writeinfojson": False,
        "writethumbnail": False,
        "embed_subs": False,
        "writesubtitles": False,
        "quiet": False,  # Để debug dễ hơn
        "no_warnings": False,
        # Cải thiện tốc độ download
        "concurrent_fragment_downloads": 4,
        # Thêm user agent để tránh bị block
        "http_headers": {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Lấy thông tin trước khi download
            logger.info(f"Extracting info for: {url}")
            info = ydl.extract_info(url, download=False)
            
            # Kiểm tra thời lượng (tránh file quá lớn)
            duration = info.get('duration', 0)
            if duration > 3600:  # > 1 giờ
                return jsonify({"error": "File quá dài (>1 giờ)"}), 400
            
            logger.info(f"Title: {info.get('title', 'Unknown')}")
            logger.info(f"Duration: {duration}s")
            
            # Download file
            logger.info("Starting download...")
            ydl.download([url])
            
            # Tìm file đã download
            filename = ydl.prepare_filename(info)
            mp3_file = os.path.splitext(filename)[0] + ".mp3"
            
            # Kiểm tra file có tồn tại không
            if not os.path.exists(mp3_file):
                logger.error(f"File not found: {mp3_file}")
                return jsonify({"error": "Không thể tạo file MP3"}), 500
            
            # Lấy tên file sạch
            clean_title = "".join(c for c in info.get('title', 'track') if c.isalnum() or c in (' ', '-', '_')).strip()
            download_name = f"{clean_title}.mp3"
            
            logger.info(f"Download completed: {mp3_file}")
            
            # Tự động xóa file sau khi gửi
            def remove_file(response):
                try:
                    if os.path.exists(mp3_file):
                        os.remove(mp3_file)
                        logger.info(f"Cleaned up: {mp3_file}")
                except Exception as e:
                    logger.error(f"Cleanup error: {e}")
                return response
            
            response = send_file(
                mp3_file, 
                as_attachment=True, 
                download_name=download_name,
                mimetype='audio/mpeg'
            )
            response.call_on_close(remove_file)
            return response
            
    except yt_dlp.DownloadError as e:
        logger.error(f"yt-dlp error: {e}")
        return jsonify({"error": f"Lỗi tải nhạc: {str(e)}"}), 500
    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        return jsonify({"error": f"Lỗi không xác định: {str(e)}"}), 500

@soundcloud_download_bp.route("/info", methods=["POST"])
def get_track_info():
    """Endpoint để lấy thông tin track trước khi download"""
    data = request.json
    url = data.get("url")
    
    if not url:
        return jsonify({"error": "Thiếu URL"}), 400
    
    if "soundcloud.com" not in url.lower():
        return jsonify({"error": "URL không phải từ SoundCloud"}), 400

    ydl_opts = {
        "quiet": True,
        "no_warnings": True,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            return jsonify({
                "title": info.get('title', 'Unknown'),
                "uploader": info.get('uploader', 'Unknown'),
                "duration": info.get('duration', 0),
                "view_count": info.get('view_count', 0),
                "like_count": info.get('like_count', 0),
                "description": info.get('description', '')[:200] + "..." if info.get('description', '') else '',
                "thumbnail": info.get('thumbnail', ''),
                "upload_date": info.get('upload_date', ''),
            })
            
    except Exception as e:
        logger.error(f"Info extraction error: {e}")
        return jsonify({"error": f"Không thể lấy thông tin: {str(e)}"}), 500

# Thêm route để dọn dẹp file cũ
@soundcloud_download_bp.route("/cleanup", methods=["POST"])
def cleanup_old_files():
    """Dọn dẹp file cũ hơn 1 giờ"""
    try:
        import time
        current_time = time.time()
        count = 0
        
        for filename in os.listdir(DOWNLOAD_DIR):
            filepath = os.path.join(DOWNLOAD_DIR, filename)
            if os.path.isfile(filepath):
                file_time = os.path.getmtime(filepath)
                # Xóa file cũ hơn 1 giờ (3600 giây)
                if current_time - file_time > 3600:
                    os.remove(filepath)
                    count += 1
                    
        return jsonify({"message": f"Đã dọn dẹp {count} file cũ"}), 200
        
    except Exception as e:
        return jsonify({"error": f"Lỗi dọn dẹp: {str(e)}"}), 500