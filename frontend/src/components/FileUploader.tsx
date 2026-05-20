import { useRef, useState } from 'react';
import { PokemonEntry } from '../types/pokemon.types';
import { parseUploadedFile } from '../utils/file';
import './FileUploader.css';

interface FileUploaderProps {
  onFileLoaded: (data: { name?: string; pokemon: PokemonEntry[] }) => void;
}

export default function FileUploader({ onFileLoaded }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setSuccess(false);
    try {
      const data = await parseUploadedFile(file);
      onFileLoaded(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  return (
    <div className="file-uploader">
      <div
        className={`file-uploader__drop-zone ${dragActive ? 'file-uploader__drop-zone--active' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
      >
        <span className="file-uploader__icon">📁</span>
        <p className="file-uploader__label">
          Drop a JSON file here or <span className="file-uploader__link">browse</span>
        </p>
        <p className="file-uploader__hint">Import a previously saved collection</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        className="file-uploader__input"
        onChange={handleChange}
      />
      {error && <p className="file-uploader__error">{error}</p>}
      {success && <p className="file-uploader__success">✅ File loaded successfully!</p>}
    </div>
  );
}
