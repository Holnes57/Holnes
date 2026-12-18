import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Eraser, PenTool, Type } from 'lucide-react';

interface SignaturePadProps {
  mode: 'draw' | 'type';
  onModeChange: (mode: 'draw' | 'type') => void;
  typedName: string;
  dataUrl: string;
  onChangeDataUrl: (dataUrl: string) => void;
  error?: string;
}

export function SignaturePad({
  mode,
  onModeChange,
  typedName,
  dataUrl,
  onChangeDataUrl,
  error,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode !== 'draw') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = dataUrl;
    }
  }, [mode]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.strokeStyle = '#241D1B';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawing) return;
    setDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChangeDataUrl(canvas.toDataURL('image/png'));
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    onChangeDataUrl('');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#241D1B]">
          Client’s Signature <span className="text-[#740000]">*</span>
        </span>
        <div
          role="group"
          aria-label="Signature input mode"
          className="inline-flex items-center p-1 bg-[#FAF6E8] border border-[#740000]/15 rounded-lg"
        >
          <button
            type="button"
            onClick={() => onModeChange('draw')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'draw'
                ? 'bg-[#740000] text-white'
                : 'text-[#4A4240] hover:text-[#740000]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Draw</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('type')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'type'
                ? 'bg-[#740000] text-white'
                : 'text-[#4A4240] hover:text-[#740000]'
            }`}
          >
            <Type className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Type</span>
          </button>
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="space-y-2">
          <div
            className={`relative rounded-xl border bg-white overflow-hidden ${
              error ? 'border-[#740000]' : 'border-neutral-300'
            }`}
          >
            <canvas
              ref={canvasRef}
              width={640}
              height={160}
              aria-label="Draw your signature here"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-36 touch-none cursor-crosshair block"
            />
            {!dataUrl && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-neutral-400">
                Sign above with mouse, trackpad, or touch (or switch to Type for keyboard entry)
              </span>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6A6A] hover:text-[#740000] cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear signature</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-neutral-300 bg-white px-5 py-6">
          <p className="text-xs text-[#6E6A6A] mb-2">
            Electronic typed signature preview (bound to Client’s Name above):
          </p>
          <p className="font-signature text-4xl text-[#241D1B] min-h-[44px]">
            {typedName.trim() || 'Your full name will appear here'}
          </p>
        </div>
      )}

      {error && <p className="text-xs font-medium text-[#740000]">{error}</p>}
    </div>
  );
}
