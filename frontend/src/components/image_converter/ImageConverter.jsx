import React, { useState, useCallback } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import { FiUploadCloud, FiXCircle, FiLoader } from "react-icons/fi";
import './ImageConverter.css'; // << Nhập file CSS vừa tạo

export default function ImageConverter() {
  const [files, setFiles] = useState([]);
  const [format, setFormat] = useState("jpeg");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [quality, setQuality] = useState(85);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const onDrop = useCallback((acceptedFiles) => {
    const filesWithPreview = acceptedFiles.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file),
      })
    );
    setFiles((prevFiles) => [...prevFiles, ...filesWithPreview]);
    setError("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp", ".bmp"] },
  });

  const removeFile = (fileName) => {
    setFiles(files.filter((file) => file.name !== fileName));
  };

  const handleSubmit = async () => {
    if (files.length === 0) {
      setError("Vui lòng chọn ít nhất một ảnh.");
      return;
    }
    setIsLoading(true);
    setError("");

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("format", format);
    formData.append("width", width);
    formData.append("height", height);
    formData.append("quality", quality);

    try {
      const res = await axios.post("http://127.0.0.1:5000/api/images/convert", formData, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `converted_images_${Date.now()}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setFiles([]);
    } catch (err) {
      setError("Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="neumorphic-container">
      <div className="card">
        <h1 className="card-title">Image Converter</h1>
        <p className="card-subtitle">Chuyển đổi ảnh</p>

        <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'active' : ''}`}>
          <input {...getInputProps()} />
          <FiUploadCloud className="upload-icon" />
          <p>{isDragActive ? "Thả ảnh vào đây..." : "Kéo thả hoặc nhấn để chọn ảnh"}</p>
        </div>

        {files.length > 0 && (
          <div className="file-preview">
            <h3 className="preview-title">Ảnh đã chọn ({files.length})</h3>
            <div className="preview-grid">
              {files.map((file) => (
                <div key={file.name} className="preview-item">
                  <img src={file.preview} alt={file.name} className="preview-image" />
                  <button onClick={() => removeFile(file.name)} className="remove-button">
                    <FiXCircle />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="options-grid">
          <div className="option-item">
            <label htmlFor="format">Định dạng</label>
            <select id="format" className="neumorphic-input" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="jpeg">JPG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
              <option value="bmp">BMP</option>
            </select>
          </div>
          <div className="option-item size-inputs">
            <label>Kích thước (tùy chọn)</label>
            <div>
              <input type="number" placeholder="Rộng" className="neumorphic-input" value={width} onChange={(e) => setWidth(e.target.value)} />
              <span>x</span>
              <input type="number" placeholder="Cao" className="neumorphic-input" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="option-item">
          <label htmlFor="quality">Chất lượng: <span className="quality-value">{quality}</span></label>
          <input type="range" id="quality" min="1" max="100" className="neumorphic-slider" value={quality} onChange={(e) => setQuality(e.target.value)} />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button className="neumorphic-button" onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? <FiLoader className="spinner" /> : 'Chuyển Đổi'}
        </button>
      </div>
    </div>
  );
}