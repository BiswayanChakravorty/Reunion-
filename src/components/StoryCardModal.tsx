import React, { useEffect, useState } from 'react';
import { X, Download, Share2, Copy, Check } from 'lucide-react';
import { GridSize, RelationshipType } from '../lib/types';
import {
  downloadDataUrl,
  formatDuration,
  renderStoryCardPng,
} from '../lib/storyCard';
import { getAppShareUrl, MAX_TEXT_LENGTH } from '../lib/constants';

interface StoryCardModalProps {
  open: boolean;
  onClose: () => void;
  imageSrc: string;
  photoTitle: string;
  participants: string[];
  relationship: RelationshipType;
  gridSize: GridSize;
  durationSeconds: number;
  moves: number;
  initialCaption?: string;
  inviteUrl?: string;
  dateLabel?: string;
  onCaptionSave?: (caption: string) => void;
}

const CAPTION_PRESETS = [
  'Different cities, same table tonight.',
  'Every piece reminded me of home.',
  'Solved together on our Sunday call.',
];

export function StoryCardModal({
  open,
  onClose,
  imageSrc,
  photoTitle,
  participants,
  relationship,
  gridSize,
  durationSeconds,
  moves,
  initialCaption = 'Different cities, same table tonight.',
  inviteUrl,
  dateLabel,
  onCaptionSave,
}: StoryCardModalProps) {
  const [caption, setCaption] = useState(initialCaption);
  const [previewPng, setPreviewPng] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState('');

  const shareLink = inviteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://reunion.app');

  useEffect(() => {
    setCaption(initialCaption);
  }, [initialCaption, open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setRendering(true);
    const timer = window.setTimeout(async () => {
      try {
        const png = await renderStoryCardPng({
          imageSrc,
          photoTitle,
          participants,
          relationship,
          gridSize,
          durationSeconds,
          moves,
          caption,
          appLink: getAppShareUrl(),
          dateLabel,
        });
        if (active) setPreviewPng(png);
      } catch (err) {
        console.error('Story card render failed:', err);
      } finally {
        if (active) setRendering(false);
      }
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    open,
    imageSrc,
    photoTitle,
    participants,
    relationship,
    gridSize,
    durationSeconds,
    moves,
    caption,
    dateLabel,
  ]);

  if (!open) return null;

  const handleDownload = () => {
    if (!previewPng) return;
    const slug = photoTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28) || 'memory';
    downloadDataUrl(previewPng, `reunion-story-${slug}.png`);
    if (onCaptionSave && caption !== initialCaption) {
      onCaptionSave(caption);
    }
    setShareNote('Saved 9:16 PNG. Upload it straight to Instagram or Facebook Stories.');
  };

  const handleNativeShare = async () => {
    if (!previewPng) return;
    try {
      const res = await fetch(previewPng);
      const blob = await res.blob();
      const file = new File([blob], 'reunion-story.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Reunion — ${photoTitle}`,
          text: `${caption} Solved together at ${shareLink}`,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: `Reunion — ${photoTitle}`,
          text: `${caption} Solved together on Reunion`,
          url: shareLink,
        });
        return;
      }
    } catch {
      // Fall back to direct download hint
    }
    handleDownload();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareNote(`Copy this link: ${shareLink}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2A1E1C]/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Share 9:16 Story Card"
    >
      <div className="bg-[#FAF6F1] border border-[#E0D0C8] rounded-2xl max-w-4xl w-full grid md:grid-cols-12 overflow-hidden my-auto">
        {/* Left: Live 9:16 preview */}
        <div className="md:col-span-6 bg-[#F2E9E4] p-6 sm:p-8 flex items-center justify-center">
          <div className="relative w-full max-w-[290px] aspect-[9/16] rounded-xl overflow-hidden bg-[#FAF6F1] border border-[#E0D0C8] shadow-lg flex items-center justify-center">
            {previewPng ? (
              <img
                src={previewPng}
                alt="Reunion 9:16 story card preview"
                className={`w-full h-full object-cover transition-opacity duration-200 ${
                  rendering ? 'opacity-70' : 'opacity-100'
                }`}
              />
            ) : (
              <div className="text-xs text-[#6C5A55] animate-pulse">
                Composing your story card...
              </div>
            )}
          </div>
        </div>

        {/* Right: Controls */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-xs text-[#965B67] mb-1">
                Instagram & Facebook Story · 1080×1920
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#2A1E1C] leading-tight">
                Your memory is ready to share
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story composer"
              className="p-2 rounded-lg text-[#6C5A55] hover:text-[#2A1E1C] hover:bg-[#F2E9E4] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm text-[#4A3B37] leading-relaxed mb-5">
            Completed in{' '}
            <span className="font-mono tabular-nums text-[#2A1E1C]">
              {formatDuration(durationSeconds)}
            </span>{' '}
            with{' '}
            <span className="font-mono tabular-nums text-[#2A1E1C]">
              {moves} swaps
            </span>
            . Your downloaded poster carries the Reunion link so friends can open
            their own room.
          </p>

          <label className="block text-xs font-medium text-[#4A3B37] mb-2">
            Personal caption
          </label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value.slice(0, MAX_TEXT_LENGTH.caption))}
            rows={2}
            placeholder="Write a short line for your story..."
            className="w-full rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm text-[#2A1E1C] focus:border-[#965B67] focus:outline-none resize-none mb-2"
          />
          <div className="flex flex-wrap gap-2 mb-6">
            {CAPTION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCaption(preset)}
                className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                  caption === preset
                    ? 'bg-[#EBD8DC]/60 border-[#B97E8A] text-[#2A1E1C]'
                    : 'border-[#E0D0C8] text-[#6C5A55] hover:text-[#2A1E1C]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 mt-auto">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!previewPng || rendering}
              className="w-full py-3 px-4 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Download 9:16 Story PNG</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={!previewPng || rendering}
                className="py-2.5 px-3 border border-[#E0D0C8] bg-white text-[#2A1E1C] text-xs font-medium rounded-lg hover:bg-[#F2E9E4] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Story</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="py-2.5 px-3 border border-[#E0D0C8] bg-white text-[#2A1E1C] text-xs font-medium rounded-lg hover:bg-[#F2E9E4] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#965B67]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy App Link</span>
                  </>
                )}
              </button>
            </div>

            {shareNote && (
              <p className="text-xs text-[#965B67] pt-1 leading-relaxed">
                {shareNote}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
