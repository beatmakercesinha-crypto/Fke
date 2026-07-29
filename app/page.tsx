'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Upload,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  History,
  Trash2,
  Download,
  Sun,
  Moon,
  Settings,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as AudioIcon,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  FileUp,
  Search,
  Eye,
  X,
  Info,
  Cpu,
  FileText,
  Sliders,
  Scissors,
  Maximize2,
  Globe,
  Key,
  Layers,
  CheckSquare,
} from 'lucide-react';

interface HistoryItem {
  id: string;
  nome: string;
  status: string;
  probabilidade?: number;
  data: string;
  url?: string;
  tipo?: string;
  detalhes?: string;
  artefatos?: string[];
  provider?: string;
}

function CountUpNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 1200;
    const targetValue = Math.min(100, Math.max(0, value));

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(targetValue * easeOut));

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [value]);

  return <span>{displayValue}%</span>;
}

export default function Home() {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Cloudinary Settings
  const [cloudName, setCloudName] = useState<string>('Hxdi6mya');
  const [uploadPreset, setUploadPreset] = useState<string>('ml_default');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [settingsTab, setSettingsTab] = useState<'cloudinary' | 'ai_api'>('cloudinary');

  // Third-Party AI Detection Settings
  const [apiProvider, setApiProvider] = useState<'gemini' | 'hive' | 'realitydefender' | 'custom'>('gemini');
  const [customEndpoint, setCustomEndpoint] = useState<string>('');
  const [customApiKey, setCustomApiKey] = useState<string>('');
  const [testApiStatus, setTestApiStatus] = useState<{ success?: boolean; msg?: string } | null>(null);

  // File & Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{
    name: string;
    size: number;
    type: string;
    width?: number;
    height?: number;
    duration?: number;
  } | null>(null);

  // Media Transformation Options
  const [enableTransform, setEnableTransform] = useState<boolean>(false);
  const [imageWidth, setImageWidth] = useState<number>(1024);
  const [imageHeight, setImageHeight] = useState<number>(1024);
  const [cropMode, setCropMode] = useState<'scale' | 'fit' | 'fill' | 'crop' | 'thumb'>('scale');
  const [imageQuality, setImageQuality] = useState<'auto' | 'good' | 'best'>('auto');
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(10);
  const [videoScale, setVideoScale] = useState<'original' | '1080p' | '720p' | '480p'>('original');

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [cloudinaryResult, setCloudinaryResult] = useState<{
    secure_url?: string;
    original_url?: string;
    format?: string;
    bytes?: number;
    width?: number;
    height?: number;
    duration?: number;
    errorMsg?: string;
  } | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<{
    probabilidade: number;
    classificacao: string;
    detalhes: string;
    artefatos?: string[];
    confianca?: string;
    provider?: string;
    error?: string;
  } | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historySearch, setHistorySearch] = useState<string>('');
  const [selectedHistoryModal, setSelectedHistoryModal] = useState<HistoryItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // On mount: set isMounted and load saved state from localStorage safely
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
      try {
        const savedTheme = localStorage.getItem('tema');
        if (savedTheme === 'light') setTheme('light');

        const savedProvider = localStorage.getItem('api_provider');
        if (savedProvider) setApiProvider(savedProvider as any);

        const savedEndpoint = localStorage.getItem('custom_endpoint');
        if (savedEndpoint) setCustomEndpoint(savedEndpoint);

        const savedKey = localStorage.getItem('custom_api_key');
        if (savedKey) setCustomApiKey(savedKey);

        const savedHistory = localStorage.getItem('historico');
        if (savedHistory) setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Erro ao ler localStorage:', e);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Save AI Settings to localStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('api_provider', apiProvider);
      localStorage.setItem('custom_endpoint', customEndpoint);
      localStorage.setItem('custom_api_key', customApiKey);
    }
  }, [apiProvider, customEndpoint, customApiKey, isMounted]);

  // Update body theme class
  useEffect(() => {
    if (isMounted) {
      if (theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
      localStorage.setItem('tema', theme);
    }
  }, [theme, isMounted]);

  // Keyboard shortcut Ctrl+U
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        fileInputRef.current?.click();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setCloudinaryResult(null);
    setAiResult(null);
    setUploadProgress(0);

    const objectUrl = URL.createObjectURL(file);
    setFilePreviewUrl(objectUrl);

    const meta = {
      name: file.name,
      size: file.size,
      type: file.type,
    };

    setFileMeta(meta);

    // Read media dimensions or duration
    if (file.type.startsWith('image/')) {
      const img = new Image();
      img.src = objectUrl;
      img.onload = () => {
        setFileMeta((prev) => (prev ? { ...prev, width: img.width, height: img.height } : prev));
        setImageWidth(img.width || 1024);
        setImageHeight(img.height || 1024);
      };
    } else if (file.type.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = objectUrl;
      vid.onloadedmetadata = () => {
        setFileMeta((prev) =>
          prev
            ? {
                ...prev,
                width: vid.videoWidth,
                height: vid.videoHeight,
                duration: vid.duration,
              }
            : prev
        );
        setTrimStart(0);
        setTrimEnd(Math.min(30, Math.round(vid.duration || 10)));
      };
    } else if (file.type.startsWith('audio/')) {
      const aud = document.createElement('audio');
      aud.src = objectUrl;
      aud.onloadedmetadata = () => {
        setFileMeta((prev) => (prev ? { ...prev, duration: aud.duration } : prev));
      };
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setFileMeta(null);
    setCloudinaryResult(null);
    setAiResult(null);
    setUploadProgress(0);
    setEnableTransform(false);
  };

  // Build transformed Cloudinary URL string
  const getTransformedUrl = (rawUrl: string, mimeType: string): string => {
    if (!rawUrl || !enableTransform) return rawUrl;
    if (!rawUrl.includes('/upload/')) return rawUrl;

    if (mimeType.startsWith('image/')) {
      const transformStr = `c_${cropMode},w_${imageWidth},h_${imageHeight},q_${imageQuality}`;
      return rawUrl.replace('/upload/', `/upload/${transformStr}/`);
    } else if (mimeType.startsWith('video/')) {
      const scalePart =
        videoScale !== 'original'
          ? `,w_${videoScale === '1080p' ? 1920 : videoScale === '720p' ? 1280 : 854},h_${videoScale === '1080p' ? 1080 : videoScale === '720p' ? 720 : 480},c_scale`
          : '';
      const transformStr = `so_${trimStart},eo_${trimEnd}${scalePart}`;
      return rawUrl.replace('/upload/', `/upload/${transformStr}/`);
    }
    return rawUrl;
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Execute upload and analysis
  const processUploadAndAnalysis = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(10);
    setCloudinaryResult(null);
    setAiResult(null);

    let uploadedUrl: string | undefined = undefined;
    let base64Data: string | undefined = undefined;

    // Only generate base64 if file is small (< 3.5MB) to avoid memory or network payload errors
    if (selectedFile.size < 3.5 * 1024 * 1024) {
      try {
        base64Data = await fileToBase64(selectedFile);
      } catch (e) {
        console.error('Erro ao ler base64 do arquivo:', e);
      }
    }

    // Try Cloudinary Upload via XHR
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('upload_preset', uploadPreset || 'ml_default');

    const xhrPromise = new Promise<{
      success: boolean;
      data?: any;
      error?: string;
    }>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName || 'Hxdi6mya'}/auto/upload`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 90);
          setUploadProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve({ success: true, data });
          } catch (err) {
            resolve({ success: false, error: 'Erro ao interpretar resposta do Cloudinary.' });
          }
        } else {
          resolve({
            success: false,
            error: `Erro no Cloudinary (${xhr.status}). Verifique o Cloud Name/Preset.`,
          });
        }
      };

      xhr.onerror = () => {
        resolve({ success: false, error: 'Falha na conexão com Cloudinary.' });
      };

      xhr.send(formData);
    });

    const cRes = await xhrPromise;
    setUploadProgress(100);
    setIsUploading(false);

    if (cRes.success && cRes.data) {
      const data = cRes.data;
      const rawUrl = data.secure_url;
      const finalTransformedUrl = getTransformedUrl(rawUrl, selectedFile.type);

      uploadedUrl = finalTransformedUrl;
      base64Data = undefined; // URL obtained, base64 no longer needed
      setCloudinaryResult({
        secure_url: finalTransformedUrl,
        original_url: rawUrl,
        format: data.format,
        bytes: data.bytes,
        width: enableTransform && selectedFile.type.startsWith('image/') ? imageWidth : data.width,
        height: enableTransform && selectedFile.type.startsWith('image/') ? imageHeight : data.height,
        duration: enableTransform && selectedFile.type.startsWith('video/') ? trimEnd - trimStart : data.duration,
      });
    } else {
      setCloudinaryResult({
        errorMsg: cRes.error || 'Cloudinary indisponível. Analisando via upload direto.',
      });
    }

    // Run AI Analysis via selected endpoint
    await runAiAnalysis(uploadedUrl, base64Data);
  };

  const runAiAnalysis = async (mediaUrl?: string, b64?: string) => {
    if (!selectedFile && !mediaUrl) return;

    setIsAnalyzing(true);

    try {
      // Do not transmit huge base64 payloads if mediaUrl is available or if base64 is too large
      const safeB64 = mediaUrl ? undefined : (b64 && b64.length < 4 * 1024 * 1024 ? b64 : undefined);

      const response = await fetch('/api/analisar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: mediaUrl,
          base64Data: safeB64,
          mimeType: selectedFile?.type || 'image/jpeg',
          fileName: selectedFile?.name || 'amostra.jpg',
          provider: apiProvider,
          customEndpoint: apiProvider === 'custom' || apiProvider === 'hive' || apiProvider === 'realitydefender' ? customEndpoint : undefined,
          customApiKey: apiProvider === 'custom' || apiProvider === 'hive' || apiProvider === 'realitydefender' ? customApiKey : undefined,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Erro na requisição para a API de IA.');
      }

      const json = await response.json();

      const resultObj = {
        probabilidade: json.probabilidade,
        classificacao: json.classificacao,
        detalhes: json.detalhes,
        artefatos: json.artefatos,
        confianca: json.confianca,
        provider: json.provider || (apiProvider === 'gemini' ? 'Sentinel IA (Gemini 3.6 Flash)' : 'API Terceirizada'),
      };

      setAiResult(resultObj);
      saveToHistory(
        selectedFile?.name || fileMeta?.name || 'Mídia Analisada',
        json.classificacao,
        json.probabilidade,
        mediaUrl,
        selectedFile?.type || fileMeta?.type || 'image/jpeg',
        json.detalhes,
        json.artefatos,
        resultObj.provider
      );
    } catch (err: any) {
      console.error('Erro ao analisar com IA:', err);
      setAiResult({
        probabilidade: 0,
        classificacao: 'Falha na Análise',
        detalhes: err.message || 'Não foi possível conectar com o serviço de Inteligência Artificial.',
        error: err.message,
        provider: 'Erro de Conexão',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveToHistory = (
    nome: string,
    status: string,
    probabilidade?: number,
    url?: string,
    tipo?: string,
    detalhes?: string,
    artefatos?: string[],
    provider?: string
  ) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      nome,
      status,
      probabilidade,
      data: new Date().toLocaleString('pt-BR'),
      url,
      tipo,
      detalhes,
      artefatos,
      provider,
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev];
      try {
        localStorage.setItem('historico', JSON.stringify(updated));
      } catch (e) {
        console.error('Erro ao salvar histórico:', e);
      }
      return updated;
    });
  };

  const clearHistory = () => {
    if (confirm('Tem certeza que deseja limpar todo o histórico de análises?')) {
      setHistory([]);
      localStorage.removeItem('historico');
    }
  };

  const exportHistory = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `historico_forense_ia_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const copyCloudinaryUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const loadSampleMedia = (type: 'ai-image' | 'real-image' | 'audio') => {
    if (type === 'ai-image') {
      const sampleUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1024&q=80';
      setFilePreviewUrl(sampleUrl);
      setSelectedFile(new File([], 'amostra_ia_gerativa.jpg', { type: 'image/jpeg' }));
      setFileMeta({
        name: 'amostra_ia_gerativa.jpg',
        size: 450 * 1024,
        type: 'image/jpeg',
        width: 1024,
        height: 1024,
      });
      setCloudinaryResult({
        secure_url: sampleUrl,
        format: 'jpg',
        bytes: 450 * 1024,
        width: 1024,
        height: 1024,
      });
    } else if (type === 'real-image') {
      const sampleUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1024&q=80';
      setFilePreviewUrl(sampleUrl);
      setSelectedFile(new File([], 'fotografia_camera_real.jpg', { type: 'image/jpeg' }));
      setFileMeta({
        name: 'fotografia_camera_real.jpg',
        size: 620 * 1024,
        type: 'image/jpeg',
        width: 1024,
        height: 1024,
      });
      setCloudinaryResult({
        secure_url: sampleUrl,
        format: 'jpg',
        bytes: 620 * 1024,
        width: 1024,
        height: 1024,
      });
    } else if (type === 'audio') {
      const sampleUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
      setFilePreviewUrl(sampleUrl);
      setSelectedFile(new File([], 'audio_clonagem_sintetica.mp3', { type: 'audio/mp3' }));
      setFileMeta({
        name: 'audio_clonagem_sintetica.mp3',
        size: 1200 * 1024,
        type: 'audio/mp3',
        duration: 15.4,
      });
      setCloudinaryResult({
        secure_url: sampleUrl,
        format: 'mp3',
        bytes: 1200 * 1024,
        duration: 15.4,
      });
    }
    setAiResult(null);
  };

  const handleTestApi = async () => {
    setTestApiStatus({ msg: 'Testando endpoint de IA...' });
    try {
      const res = await fetch('/api/analisar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe',
          mimeType: 'image/jpeg',
          fileName: 'teste_conexao.jpg',
          provider: apiProvider,
          customEndpoint,
          customApiKey,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTestApiStatus({
          success: true,
          msg: `Conexão bem-sucedida! Provedor: ${data.provider || 'Ativo'} (${data.classificacao})`,
        });
      } else {
        setTestApiStatus({ success: false, msg: `Servidor retornou código ${res.status}` });
      }
    } catch (e: any) {
      setTestApiStatus({ success: false, msg: `Erro ao conectar: ${e.message}` });
    }
  };

  const filteredHistory = history.filter(
    (item) =>
      item.nome.toLowerCase().includes(historySearch.toLowerCase()) ||
      item.status.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div
      className={`min-h-screen ${
        theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      } font-sans flex flex-col md:flex-row`}
    >
      {/* Sidebar Navigation */}
      <aside
        className={`w-full md:w-64 border-r flex flex-col justify-between shrink-0 ${
          theme === 'dark' ? 'bg-slate-900/95 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div>
          <div className="p-5 flex items-center justify-between border-b border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight block">SENTINEL IA</span>
                <span className="text-[10px] text-slate-400 block font-mono">Multimídia Forense</span>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              className="md:hidden p-2 rounded-lg border border-slate-700 text-amber-400"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <nav className="p-4 space-y-1.5">
            <div className="bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-3.5 py-2.5 rounded-lg flex items-center gap-3 text-sm font-semibold cursor-pointer">
              <Sparkles className="w-4 h-4" />
              <span>Analisador</span>
            </div>
            <a
              href="#historico-section"
              className="hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 px-3.5 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors"
            >
              <History className="w-4 h-4" />
              <span>Histórico ({isMounted ? history.length : 0})</span>
            </a>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-full text-left hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 px-3.5 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Configurações & APIs</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer / System Status */}
        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Motor de IA Ativo
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs text-indigo-400 font-mono font-semibold truncate">
              {apiProvider === 'gemini'
                ? 'Gemini 3.6 Flash'
                : apiProvider === 'hive'
                ? 'Hive AI Detection'
                : apiProvider === 'realitydefender'
                ? 'Reality Defender'
                : 'API Terceirizada'}
            </p>
          </div>

          <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Cloudinary Status
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xs text-slate-300 font-mono truncate">Cloud: {cloudName}</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header Bar */}
        <header
          className={`h-16 border-b flex items-center justify-between px-6 lg:px-8 backdrop-blur-md sticky top-0 z-30 ${
            theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-200'
          }`}
        >
          <h1 className="text-lg font-semibold tracking-tight text-slate-100 flex items-center gap-2">
            Detector de Autenticidade Multimídia
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              v2.5 Professional
            </span>
          </h1>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>Provedor: {apiProvider.toUpperCase()}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>Novo Upload</span>
            </button>

            <button
              onClick={toggleTheme}
              className="hidden md:flex p-2 rounded-lg border border-slate-700 text-amber-400 hover:bg-slate-800 transition-all"
              title="Alternar Tema"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Content Grid */}
        <div className="p-6 lg:p-8 space-y-6">
          {/* Settings & Third-Party API Configuration Expandable */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div
                  className={`p-5 rounded-2xl border ${
                    theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
                  } space-y-5`}
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setSettingsTab('cloudinary')}
                        className={`text-sm font-bold pb-1 flex items-center gap-2 transition-all ${
                          settingsTab === 'cloudinary'
                            ? 'text-indigo-400 border-b-2 border-indigo-500'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Settings className="w-4 h-4" />
                        1. Servidor Cloudinary
                      </button>

                      <button
                        onClick={() => setSettingsTab('ai_api')}
                        className={`text-sm font-bold pb-1 flex items-center gap-2 transition-all ${
                          settingsTab === 'ai_api'
                            ? 'text-indigo-400 border-b-2 border-indigo-500'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Globe className="w-4 h-4" />
                        2. API de Detecção de IA (Terceirizada)
                      </button>
                    </div>

                    <button
                      onClick={() => setShowSettings(false)}
                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Cloudinary Settings */}
                  {settingsTab === 'cloudinary' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Cloud Name
                        </label>
                        <input
                          type="text"
                          value={cloudName}
                          onChange={(e) => setCloudName(e.target.value)}
                          placeholder="Ex: Hxdi6mya"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Upload Preset
                        </label>
                        <input
                          type="text"
                          value={uploadPreset}
                          onChange={(e) => setUploadPreset(e.target.value)}
                          placeholder="Ex: ml_default"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Third Party AI Detection API Settings */}
                  {settingsTab === 'ai_api' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                            Provedor / Endpoint de Detecção de IA
                          </label>
                          <select
                            value={apiProvider}
                            onChange={(e) => setApiProvider(e.target.value as any)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="gemini">Sentinel Forense (Gemini 3.6 Flash - Padrão)</option>
                            <option value="hive">Hive AI Detection API</option>
                            <option value="realitydefender">Reality Defender API</option>
                            <option value="custom">API Terceirizada Personalizada / Webhook</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                            Endpoint URL da API
                          </label>
                          <input
                            type="text"
                            value={customEndpoint}
                            onChange={(e) => setCustomEndpoint(e.target.value)}
                            placeholder={
                              apiProvider === 'hive'
                                ? 'https://api.thehive.ai/v2/task/sync'
                                : apiProvider === 'realitydefender'
                                ? 'https://api.realitydefender.ai/v1/verify'
                                : 'https://sua-api.com/v1/detect'
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                          <Key className="w-3.5 h-3.5 text-indigo-400" />
                          Chave de API / Token de Autenticação (Bearer Key)
                        </label>
                        <input
                          type="password"
                          value={customApiKey}
                          onChange={(e) => setCustomApiKey(e.target.value)}
                          placeholder="sk_live_..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          onClick={handleTestApi}
                          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md"
                        >
                          Testar Conexão com Endpoint
                        </button>

                        {testApiStatus && (
                          <span
                            className={`text-xs font-medium px-3 py-1 rounded-lg border ${
                              testApiStatus.success
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            {testApiStatus.msg}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Media Analyzer (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Preview & Scanner Card */}
              <div
                className={`border rounded-2xl flex flex-col relative overflow-hidden shadow-2xl transition-all ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                {/* Glowing Top Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10" />

                <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-indigo-400" />
                    Painel de Escaneamento Multimídia
                  </span>

                  {/* Sample Media Quick Load */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-semibold text-slate-500 hidden sm:inline">
                      Testar Amostras:
                    </span>
                    <button
                      onClick={() => loadSampleMedia('ai-image')}
                      className="px-2 py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-[11px] font-medium transition-all"
                    >
                      + Foto IA
                    </button>
                    <button
                      onClick={() => loadSampleMedia('real-image')}
                      className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-medium transition-all"
                    >
                      + Foto Real
                    </button>
                    <button
                      onClick={() => loadSampleMedia('audio')}
                      className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-[11px] font-medium transition-all"
                    >
                      + Áudio
                    </button>
                  </div>
                </div>

                {/* Dropzone or Active Preview */}
                <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[320px]">
                  {!selectedFile ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`w-full h-64 rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all ${
                        isDragging
                          ? 'border-emerald-500 bg-emerald-500/10 scale-[1.01]'
                          : theme === 'dark'
                          ? 'border-slate-800 hover:border-indigo-500 hover:bg-slate-800/40'
                          : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/50'
                      }`}
                    >
                      <div className="w-16 h-16 bg-slate-800/90 rounded-2xl border border-slate-700 flex items-center justify-center mb-4 text-indigo-400 shadow-inner">
                        <Upload className="w-8 h-8" />
                      </div>
                      <p className="text-slate-200 font-medium text-base mb-1">
                        Arraste o arquivo para iniciar varredura
                      </p>
                      <p className="text-slate-400 text-xs max-w-sm">
                        Suporta JPG, PNG, WEBP, MP4, MP3, WAV, OGG (Atalhos:{' '}
                        <kbd className="px-1 py-0.5 rounded bg-slate-800 font-mono text-slate-300">Ctrl + U</kbd>)
                      </p>
                    </div>
                  ) : (
                    <div className="w-full space-y-4">
                      {/* Active Preview Media Container */}
                      <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-center min-h-[260px] max-h-[380px] overflow-hidden">
                        {filePreviewUrl && fileMeta?.type.startsWith('image/') && (
                          <img
                            src={filePreviewUrl}
                            alt="Preview da Mídia"
                            className="max-h-[320px] w-auto object-contain rounded-lg shadow-xl"
                          />
                        )}

                        {filePreviewUrl && fileMeta?.type.startsWith('video/') && (
                          <video controls src={filePreviewUrl} className="max-h-[320px] w-full rounded-lg shadow-xl" />
                        )}

                        {filePreviewUrl && fileMeta?.type.startsWith('audio/') && (
                          <div className="w-full max-w-md p-6 text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-indigo-500/20 text-indigo-400 mx-auto flex items-center justify-center animate-bounce">
                              <AudioIcon className="w-8 h-8" />
                            </div>
                            <audio controls src={filePreviewUrl} className="w-full" />
                          </div>
                        )}

                        {/* Scanner Line Overlay when Analyzing or Uploading */}
                        <AnimatePresence>
                          {(isAnalyzing || isUploading) && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between overflow-hidden"
                            >
                              {/* Glowing cyber grid tint */}
                              <div className="absolute inset-0 bg-indigo-950/20 backdrop-blur-[1px]" />

                              {/* Sweeping Cyan/Indigo Laser Line */}
                              <motion.div
                                initial={{ top: '0%' }}
                                animate={{ top: ['0%', '98%', '0%'] }}
                                transition={{
                                  duration: 2.2,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }}
                                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_18px_#38bdf8,0_0_35px_#818cf8]"
                              />

                              {/* Forensics HUD Badge */}
                              <div className="absolute top-3 left-3 px-3 py-1 rounded-md bg-slate-950/85 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 font-bold flex items-center gap-2 backdrop-blur-md shadow-lg z-30">
                                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                                <span>{isUploading ? 'ENVIANDO MÍDIA...' : 'VARREDURA FORENSE EM ANDAMENTO...'}</span>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <button
                          onClick={handleClear}
                          className="absolute top-3 right-3 z-30 p-2 rounded-lg bg-slate-900/90 border border-slate-700 text-rose-400 hover:bg-rose-500 hover:text-white transition-all shadow-md"
                          title="Remover arquivo"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Media Transformations Option Box */}
                      <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-200">
                            <input
                              type="checkbox"
                              checked={enableTransform}
                              onChange={(e) => setEnableTransform(e.target.checked)}
                              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700"
                            />
                            <Sliders className="w-4 h-4 text-indigo-400" />
                            <span>
                              Aplicar Transformações de Mídia (Redimensionar / Cortar no Cloudinary)
                            </span>
                          </label>

                          {enableTransform && (
                            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-mono font-semibold">
                              Ativo
                            </span>
                          )}
                        </div>

                        {enableTransform && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="pt-2 border-t border-slate-700/60 space-y-3 text-xs"
                          >
                            {/* Image Transformation Controls */}
                            {fileMeta?.type.startsWith('image/') && (
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    Largura (px)
                                  </label>
                                  <input
                                    type="number"
                                    value={imageWidth}
                                    onChange={(e) => setImageWidth(Number(e.target.value) || 800)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    Altura (px)
                                  </label>
                                  <input
                                    type="number"
                                    value={imageHeight}
                                    onChange={(e) => setImageHeight(Number(e.target.value) || 600)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    Modo de Recorte
                                  </label>
                                  <select
                                    value={cropMode}
                                    onChange={(e) => setCropMode(e.target.value as any)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-xs"
                                  >
                                    <option value="scale">c_scale (Escala Proporcional)</option>
                                    <option value="fit">c_fit (Ajuste sem Cortar)</option>
                                    <option value="fill">c_fill (Preencher & Cortar)</option>
                                    <option value="crop">c_crop (Recorte Exato)</option>
                                    <option value="thumb">c_thumb (Miniatura Focada)</option>
                                  </select>
                                </div>
                              </div>
                            )}

                            {/* Video Transformation Controls */}
                            {fileMeta?.type.startsWith('video/') && (
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                                    <Scissors className="w-3 h-3 text-indigo-400" />
                                    Início do Corte (s)
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={trimStart}
                                    onChange={(e) => setTrimStart(Number(e.target.value) || 0)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    Fim do Corte (s)
                                  </label>
                                  <input
                                    type="number"
                                    min="1"
                                    value={trimEnd}
                                    onChange={(e) => setTrimEnd(Number(e.target.value) || 10)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                                    Resolução do Vídeo
                                  </label>
                                  <select
                                    value={videoScale}
                                    onChange={(e) => setVideoScale(e.target.value as any)}
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white text-xs"
                                  >
                                    <option value="original">Original</option>
                                    <option value="1080p">1080p (Full HD)</option>
                                    <option value="720p">720p (HD)</option>
                                    <option value="480p">480p (SD)</option>
                                  </select>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>

                      {/* File Controls & Process Action */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800">
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {fileMeta?.type.startsWith('image/') && <ImageIcon className="w-5 h-5" />}
                            {fileMeta?.type.startsWith('video/') && <VideoIcon className="w-5 h-5" />}
                            {fileMeta?.type.startsWith('audio/') && <AudioIcon className="w-5 h-5" />}
                          </div>
                          <div className="overflow-hidden">
                            <h4 className="font-semibold text-xs text-slate-200 truncate max-w-xs">
                              {fileMeta?.name}
                            </h4>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {fileMeta?.size ? (fileMeta.size / 1024).toFixed(2) + ' KB' : '-'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={processUploadAndAnalysis}
                          disabled={isUploading || isAnalyzing}
                          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
                        >
                          {isUploading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Enviando Cloudinary...</span>
                            </>
                          ) : isAnalyzing ? (
                            <>
                              <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                              <span>Analisando com IA...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>Enviar & Analisar com IA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Bar Footer */}
                <div className="bg-slate-900/90 px-6 py-3.5 border-t border-slate-800">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-slate-400 font-medium">
                      Análise Deepfake & Detecção de IA
                    </span>
                    <span className="text-xs font-mono text-indigo-400 font-bold">
                      {isUploading
                        ? `${uploadProgress}%`
                        : isAnalyzing
                        ? 'Processando...'
                        : aiResult
                        ? 'Concluído'
                        : 'Aguardando'}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${
                        aiResult && aiResult.probabilidade >= 70 ? 'bg-rose-500' : 'bg-indigo-500'
                      }`}
                      initial={{ width: '0%' }}
                      animate={{
                        width: isUploading
                          ? `${uploadProgress}%`
                          : isAnalyzing
                          ? '75%'
                          : aiResult
                          ? '100%'
                          : '0%',
                      }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>
              </div>

              {/* Cloudinary URL Feedback */}
              {cloudinaryResult && cloudinaryResult.secure_url && (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                  <div className="overflow-hidden">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <ExternalLink className="w-3 h-3 text-indigo-400" />
                      URL da Mídia Transformada no Cloudinary:
                    </span>
                    <a
                      href={cloudinaryResult.secure_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:underline truncate block font-mono mt-0.5 text-xs"
                    >
                      {cloudinaryResult.secure_url}
                    </a>
                  </div>
                  <button
                    onClick={() => copyCloudinaryUrl(cloudinaryResult.secure_url!)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium flex items-center gap-1.5 shrink-0"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              )}

              {/* Recent Activity Log Section */}
              <div
                id="historico-section"
                className={`border rounded-2xl p-5 ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                } space-y-4`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-400" />
                    Atividade Recente & Histórico ({filteredHistory.length})
                  </h3>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-48">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        placeholder="Buscar registro..."
                        className="w-full pl-8 pr-3 py-1 rounded-lg border border-slate-700 bg-slate-950 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <button
                      onClick={exportHistory}
                      disabled={history.length === 0}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      JSON
                    </button>
                    <button
                      onClick={clearHistory}
                      disabled={history.length === 0}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-50 text-rose-400 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Limpar
                    </button>
                  </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                    Nenhum registro no histórico.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {filteredHistory.map((item) => {
                      const isFake =
                        (item.probabilidade && item.probabilidade >= 70) ||
                        item.status.toLowerCase().includes('ia') ||
                        item.status.toLowerCase().includes('sintético');

                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedHistoryModal(item)}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-800/60 hover:border-slate-700 cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                isFake ? 'bg-rose-500' : 'bg-emerald-500'
                              }`}
                            />
                            <span className="text-xs font-medium text-slate-200 truncate max-w-xs">
                              {item.nome}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                                isFake
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}
                            >
                              {item.status}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                              {item.data}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Results & Report Panel (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Metadata Report Card */}
              <div
                className={`border rounded-2xl p-5 ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                } space-y-4`}
              >
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Relatório de Metadados
                </h3>

                <div className="space-y-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      Probabilidade de IA
                    </span>
                    <div
                      className={`text-3xl font-mono font-extrabold ${
                        aiResult
                          ? aiResult.probabilidade >= 70
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {aiResult ? <CountUpNumber value={aiResult.probabilidade} /> : '-- %'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Formato
                      </span>
                      <p className="font-medium text-slate-200 uppercase">
                        {cloudinaryResult?.format || fileMeta?.type.split('/')[1] || '---'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Tamanho
                      </span>
                      <p className="font-medium text-slate-200">
                        {fileMeta?.size ? (fileMeta.size / 1024).toFixed(2) + ' KB' : '---'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Dimensões
                      </span>
                      <p className="font-medium text-slate-200">
                        {cloudinaryResult?.width && cloudinaryResult?.height
                          ? `${cloudinaryResult.width}×${cloudinaryResult.height}px`
                          : fileMeta?.width && fileMeta?.height
                          ? `${fileMeta.width}×${fileMeta.height}px`
                          : '---'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Provedor IA
                      </span>
                      <p className="font-medium text-indigo-400 truncate">
                        {aiResult?.provider || apiProvider.toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Verdict Card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={`border rounded-2xl p-5 flex-1 flex flex-col justify-between transition-colors duration-500 ${
                  aiResult
                    ? aiResult.probabilidade >= 70
                      ? 'bg-rose-950/20 border-rose-500/30'
                      : 'bg-emerald-950/20 border-emerald-500/30'
                    : 'bg-indigo-600/10 border-indigo-500/20'
                }`}
              >
                <div>
                  <h3 className="text-sm font-semibold text-indigo-300 mb-3 flex items-center justify-between">
                    <span>Veredito da IA</span>
                    {aiResult?.confianca && (
                      <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-mono">
                        Certeza: {aiResult.confianca}
                      </span>
                    )}
                  </h3>

                  <AnimatePresence mode="wait">
                    {isAnalyzing ? (
                      <motion.div
                        key="analyzing"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="py-8 text-center space-y-2"
                      >
                        <Sparkles className="w-6 h-6 text-indigo-400 animate-spin mx-auto" />
                        <p className="text-xs text-indigo-300 font-medium">Analisando artefatos generativos...</p>
                      </motion.div>
                    ) : aiResult ? (
                      <motion.div
                        key="result"
                        initial={{ opacity: 0, x: -24, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          {aiResult.probabilidade >= 70 ? (
                            <ShieldAlert className="w-5 h-5 text-rose-400" />
                          ) : (
                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                          )}
                          <span
                            className={`font-bold text-base ${
                              aiResult.probabilidade >= 70 ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {aiResult.classificacao}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                          {aiResult.detalhes}
                        </p>

                        {aiResult.artefatos && aiResult.artefatos.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15, duration: 0.35 }}
                          >
                            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                              Anomalias Identificadas:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {aiResult.artefatos.map((art, idx) => (
                                <motion.span
                                  key={idx}
                                  initial={{ opacity: 0, scale: 0.85 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.2 + idx * 0.05 }}
                                  className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300 border border-slate-700"
                                >
                                  {art}
                                </motion.span>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-32 flex items-center justify-center border-2 border-dashed border-indigo-500/20 rounded-xl p-4 text-center"
                      >
                        <p className="text-xs text-indigo-300/60 leading-relaxed">
                          Aguardando processamento do arquivo para gerar diagnóstico e análise de artefatos generativos.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={exportHistory}
                  disabled={history.length === 0}
                  className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 py-2.5 rounded-xl text-xs font-bold transition-all text-slate-300 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  EXPORTAR JSON
                </button>
                <button
                  onClick={() => {
                    if (aiResult) {
                      const logBlob = new Blob([JSON.stringify(aiResult, null, 2)], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(logBlob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'parecer_pericial.json';
                      a.click();
                      URL.revokeObjectURL(url);
                    } else {
                      alert('Execute uma análise primeiro para baixar os logs.');
                    }
                  }}
                  className="bg-slate-800 hover:bg-slate-700 py-2.5 rounded-xl text-xs font-bold transition-all text-slate-300 flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  BAIXAR LOGS
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* History Detail Modal */}
      <AnimatePresence>
        {selectedHistoryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-6 rounded-2xl border ${
                theme === 'dark'
                  ? 'bg-slate-900 border-slate-800 text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              } space-y-4 shadow-2xl`}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500" />
                  Detalhes do Registro Forense
                </h3>
                <button
                  onClick={() => setSelectedHistoryModal(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs md:text-sm">
                <div>
                  <span className="text-xs text-slate-400 block">Nome do Arquivo</span>
                  <span className="font-semibold text-slate-200">{selectedHistoryModal.nome}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-xs text-slate-400 block">Classificação</span>
                    <span
                      className={`font-bold ${
                        selectedHistoryModal.probabilidade && selectedHistoryModal.probabilidade >= 70
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {selectedHistoryModal.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Data/Hora</span>
                    <span className="text-slate-300">{selectedHistoryModal.data}</span>
                  </div>
                </div>

                {selectedHistoryModal.provider && (
                  <div>
                    <span className="text-xs text-slate-400 block">Provedor Utilizado</span>
                    <span className="text-indigo-400 font-mono text-xs">{selectedHistoryModal.provider}</span>
                  </div>
                )}

                {selectedHistoryModal.detalhes && (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-xs font-semibold text-slate-400 uppercase block mb-1">
                      Parecer Detalhado
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">{selectedHistoryModal.detalhes}</p>
                  </div>
                )}

                {selectedHistoryModal.artefatos && selectedHistoryModal.artefatos.length > 0 && (
                  <div>
                    <span className="text-xs text-slate-400 block mb-1">Artefatos Detectados</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedHistoryModal.artefatos.map((art, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300">
                          {art}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedHistoryModal.url && (
                  <div>
                    <span className="text-xs text-slate-400 block mb-1">URL da Mídia</span>
                    <a
                      href={selectedHistoryModal.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-indigo-400 hover:underline truncate block font-mono"
                    >
                      {selectedHistoryModal.url}
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedHistoryModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
