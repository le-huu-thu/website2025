import React, { useState } from "react";

export default function SoundCloudDownloader() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trackInfo, setTrackInfo] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);

  // Format duration từ giây sang phút:giây
  const formatDuration = (seconds) => {
    if (!seconds) return "Unknown";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Format số lượt xem/like
  const formatCount = (count) => {
    if (!count) return "0";
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  // Validate SoundCloud URL
  const isValidSoundCloudUrl = (url) => {
    return url.toLowerCase().includes('soundcloud.com') && 
           (url.includes('/sets/') || url.match(/soundcloud\.com\/[^\/]+\/[^\/]+/));
  };

  // Lấy thông tin track
  const getTrackInfo = async () => {
    if (!url.trim()) {
      setError("Vui lòng nhập URL SoundCloud");
      return;
    }

    if (!isValidSoundCloudUrl(url)) {
      setError("URL không hợp lệ. Vui lòng nhập URL SoundCloud hợp lệ");
      return;
    }

    setError("");
    setLoadingInfo(true);
    setTrackInfo(null);

    try {
      const response = await fetch("http://localhost:5000/soundcloud/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Không thể lấy thông tin track");
      }

      const info = await response.json();
      setTrackInfo(info);
    } catch (err) {
      console.error("Info error:", err);
      setError(err.message);
    } finally {
      setLoadingInfo(false);
    }
  };

  // Download track
  const handleDownload = async () => {
    if (!trackInfo) {
      setError("Vui lòng lấy thông tin track trước");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/soundcloud/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Lỗi tải nhạc");
      }

      // Lấy dữ liệu nhạc từ response (dạng blob)
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      // Tạo thẻ <a> để tải file
      const link = document.createElement("a");
      link.href = downloadUrl;

      // Lấy tên file từ header hoặc dùng title
      const disposition = response.headers.get("Content-Disposition");
      let filename = `${trackInfo.title || 'track'}.mp3`;
      
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/['"]/g, "").trim();
      }
      
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Giải phóng bộ nhớ blob
      window.URL.revokeObjectURL(downloadUrl);
      
      // Hiện thông báo thành công
      setError("");
      alert("Tải nhạc thành công! 🎉");
      
    } catch (err) {
      console.error("Download error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUrlChange = (e) => {
    setUrl(e.target.value);
    setTrackInfo(null); // Reset thông tin khi URL thay đổi
    setError("");
  };

  return (
    <div className="p-6 max-w-2xl mx-auto rounded-2xl shadow-lg bg-gradient-to-br from-orange-50 to-purple-50 border">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-3xl">🎵</div>
        <h2 className="text-2xl font-bold text-gray-800">SoundCloud Downloader</h2>
        <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">320kbps</div>
      </div>

      {/* URL Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          SoundCloud URL
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="https://soundcloud.com/artist/track-name"
            value={url}
            onChange={handleUrlChange}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={loading || loadingInfo}
          />
          <button
            onClick={getTrackInfo}
            disabled={!url.trim() || loadingInfo || loading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loadingInfo ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Đang tải...</span>
              </>
            ) : (
              <>
                <span>🔍</span>
                <span>Xem trước</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Track Info Preview */}
      {trackInfo && (
        <div className="bg-white rounded-lg p-4 mb-4 border shadow-sm">
          <div className="flex items-start gap-4">
            {trackInfo.thumbnail && (
              <img 
                src={trackInfo.thumbnail} 
                alt="Thumbnail"
                className="w-20 h-20 object-cover rounded-lg shadow-md"
              />
            )}
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-900 mb-1">
                {trackInfo.title}
              </h3>
              <p className="text-gray-600 mb-2">
                👤 {trackInfo.uploader}
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <span>⏱️ {formatDuration(trackInfo.duration)}</span>
                <span>👁️ {formatCount(trackInfo.view_count)} plays</span>
                <span>❤️ {formatCount(trackInfo.like_count)} likes</span>
              </div>
              {trackInfo.description && (
                <p className="text-sm text-gray-600 mt-2">
                  {trackInfo.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Download Button */}
      <button
        onClick={handleDownload}
        disabled={!trackInfo || loading || loadingInfo}
        className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-orange-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Đang tải nhạc...</span>
          </>
        ) : (
          <>
            <span>⬇️</span>
            <span>Tải nhạc chất lượng cao (MP3 320kbps)</span>
          </>
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <div className="flex items-center gap-2">
            <span>❌</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 text-sm text-gray-600 bg-blue-50 p-4 rounded-lg">
        <h4 className="font-semibold mb-2">📝 Hướng dẫn sử dụng:</h4>
        <ul className="space-y-1">
          <li>• Paste URL SoundCloud của bài hát vào ô trên</li>
          <li>• Click "Xem trước" để xem thông tin bài hát</li>
          <li>• Click "Tải nhạc" để download file MP3 320kbps</li>
          <li>• Hỗ trợ cả track đơn và playlist</li>
        </ul>
      </div>
    </div>
  );
}