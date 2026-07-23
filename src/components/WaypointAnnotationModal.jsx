import React, { useState, useEffect } from 'react';
import { X, MapPin, Sparkles, Star, Trash2, Camera, Tag, MessageSquare, Check } from 'lucide-react';
import { ANNOTATION_PRESETS, DIFFICULTY_RATING_LABELS } from '../utils/routeClassifier';

export default function WaypointAnnotationModal({
  isOpen,
  onClose,
  annotation = null,
  pointIndex = 0,
  coordinate = null, // [lon, lat, ele]
  onSave,
  onDelete
}) {
  const [preset, setPreset] = useState('water');
  const [note, setNote] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [difficulty, setDifficulty] = useState(2); // 1-5
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (annotation) {
      setPreset(annotation.preset || 'water');
      setNote(annotation.note || '');
      setPhotoUrl(annotation.photoUrl || '');
      setDifficulty(annotation.difficulty || 2);
      setTitle(annotation.title || '');
    } else {
      setPreset('water');
      setNote('');
      setPhotoUrl('');
      setDifficulty(2);
      setTitle('');
    }
  }, [annotation, isOpen]);

  if (!isOpen) return null;

  const currentPresetObj = ANNOTATION_PRESETS.find(p => p.id === preset) || ANNOTATION_PRESETS[0];

  const handleSave = (e) => {
    e.preventDefault();
    const finalTitle = title.trim() || currentPresetObj.label;
    const newAnnotation = {
      id: annotation?.id || `ann_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      pointIndex,
      coordinate: coordinate || annotation?.coordinate || [110.3695, -7.7956, 110],
      preset,
      icon: currentPresetObj.icon,
      title: finalTitle,
      note: note.trim(),
      photoUrl: photoUrl.trim(),
      difficulty: parseInt(difficulty, 10),
      createdAt: annotation?.createdAt || new Date().toISOString()
    };
    onSave(newAnnotation);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] text-white">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl font-bold">
              {currentPresetObj.icon}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">
                {annotation ? 'Edit Anotasi Waypoint' : 'Tambah Anotasi Waypoint'}
              </h3>
              <p className="text-xs text-slate-400 font-semibold">
                Titik Waypoint #{pointIndex + 1} • Catatan, Foto & Rating Kesulitan
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          
          {/* Preset Category Selector */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 block flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-amber-400" />
              <span>Kategori Waypoint</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ANNOTATION_PRESETS.map((p) => {
                const isSelected = preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPreset(p.id);
                      if (!title) setTitle(p.label);
                    }}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-extrabold shadow-sm'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-lg">{p.icon}</span>
                    <span className="text-[11px] font-bold truncate">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1 block">
              Judul / Label Waypoint
            </label>
            <input
              type="text"
              placeholder={`e.g. ${currentPresetObj.label}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-extrabold focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Note Snippet */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1 block flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
              <span>Catatan Snippet</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Ada kran air minum gratis, tempat istirahat teduh, atau awas anjing lewat..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Photo URL or Sample Photo Picker */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1 block flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5 text-emerald-400" />
              <span>URL Foto Waypoint / Gambar Rute</span>
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/photo-... (Opsional)"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 font-mono text-[11px] focus:outline-none focus:border-amber-500"
            />
            {/* Quick Sample Photos */}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[9px] text-slate-500 font-bold">Pilih Contoh Foto:</span>
              <button
                type="button"
                onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=600&q=80')}
                className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
              >
                🌳 Pemandangan
              </button>
              <button
                type="button"
                onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80')}
                className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
              >
                💧 Pos Minum
              </button>
              <button
                type="button"
                onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80')}
                className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
              >
                ⛰️ Bukit
              </button>
            </div>
            {photoUrl && (
              <div className="mt-2.5 rounded-2xl overflow-hidden border border-slate-700 h-28 w-full bg-slate-950 relative">
                <img src={photoUrl} alt="Waypoint Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotoUrl('')}
                  className="absolute top-2 right-2 p-1 bg-slate-950/80 text-rose-400 rounded-full hover:bg-rose-600 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Difficulty Rating Selector */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5 block flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span>Rating Kesulitan Segment Ini</span>
              </span>
              <span className={`font-black text-[11px] ${DIFFICULTY_RATING_LABELS[difficulty]?.color}`}>
                {DIFFICULTY_RATING_LABELS[difficulty]?.stars} ({DIFFICULTY_RATING_LABELS[difficulty]?.label})
              </span>
            </label>
            <div className="flex items-center justify-between gap-1.5 bg-slate-950 p-2 rounded-2xl border border-slate-800">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`flex-1 py-2 rounded-xl text-center font-black transition-all cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {lvl}★
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
            {annotation ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Hapus anotasi waypoint ini?")) {
                    onDelete(annotation.id);
                    onClose();
                  }
                }}
                className="px-4 py-2.5 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 rounded-xl font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Trash2 className="h-4 w-4" />
                <span>Hapus</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Simpan Anotasi</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
