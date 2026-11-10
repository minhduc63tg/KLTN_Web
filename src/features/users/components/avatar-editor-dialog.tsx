import {
  LoaderCircle,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

import { OperationError } from '@/components/common/operation-error';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AVATAR_MAX_ZOOM,
  AVATAR_MIN_ZOOM,
  AVATAR_OUTPUT_SIZE,
  clampOffset,
  getDrawnSize,
  type AvatarCropInput,
  type AvatarOffset,
  type AvatarRotation,
} from '@/features/users/utils/avatar-crop';

interface AvatarEditorDialogProps {
  file: File;
  isSaving: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  /** Nhận ảnh đã cắt (JPEG vuông 512x512) để tải lên. */
  onSave: (croppedFile: File) => void;
}

const KEYBOARD_STEP = 24;
const ZOOM_STEP = 0.1;

export function AvatarEditorDialog({
  file,
  isSaving,
  errorMessage,
  onCancel,
  onSave,
}: AvatarEditorDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: AvatarOffset;
  } | null>(null);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(AVATAR_MIN_ZOOM);
  const [rotation, setRotation] = useState<AvatarRotation>(0);
  const [offset, setOffset] = useState<AvatarOffset>({ x: 0, y: 0 });

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => setImage(element);
    element.onerror = () =>
      setLoadError('Không thể đọc ảnh này. Vui lòng chọn ảnh khác.');
    element.src = objectUrl;
    return () => {
      element.onload = null;
      element.onerror = null;
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  const getCropInput = useCallback(
    (nextZoom: number, nextRotation: AvatarRotation): AvatarCropInput | null =>
      image
        ? {
            imageWidth: image.naturalWidth,
            imageHeight: image.naturalHeight,
            rotation: nextRotation,
            zoom: nextZoom,
            size: AVATAR_OUTPUT_SIZE,
          }
        : null,
    [image],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const input = getCropInput(zoom, rotation);
    const context = canvas?.getContext('2d');
    if (!canvas || !context || !image || !input) return;

    const { scale } = getDrawnSize(input);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, AVATAR_OUTPUT_SIZE, AVATAR_OUTPUT_SIZE);
    context.save();
    context.translate(
      AVATAR_OUTPUT_SIZE / 2 + offset.x,
      AVATAR_OUTPUT_SIZE / 2 + offset.y,
    );
    context.rotate((rotation * Math.PI) / 180);
    context.scale(scale, scale);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    context.restore();
  }, [getCropInput, image, offset, rotation, zoom]);

  const updateOffset = (
    next: AvatarOffset,
    nextZoom = zoom,
    nextRotation = rotation,
  ) => {
    const input = getCropInput(nextZoom, nextRotation);
    setOffset(input ? clampOffset(next, input) : next);
  };

  const changeZoom = (value: number) => {
    const nextZoom = Math.min(
      AVATAR_MAX_ZOOM,
      Math.max(AVATAR_MIN_ZOOM, value),
    );
    setZoom(nextZoom);
    updateOffset(offset, nextZoom);
  };

  const rotate = (direction: 1 | -1) => {
    const nextRotation = ((rotation + direction * 90 + 360) %
      360) as AvatarRotation;
    setRotation(nextRotation);
    updateOffset({ x: 0, y: 0 }, zoom, nextRotation);
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: offset,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const ratio =
      AVATAR_OUTPUT_SIZE / event.currentTarget.getBoundingClientRect().width;
    updateOffset({
      x: drag.origin.x + (event.clientX - drag.startX) * ratio,
      y: drag.origin.y + (event.clientY - drag.startY) * ratio,
    });
  };

  const handlePointerEnd = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const moves: Record<string, AvatarOffset> = {
      ArrowLeft: { x: -KEYBOARD_STEP, y: 0 },
      ArrowRight: { x: KEYBOARD_STEP, y: 0 },
      ArrowUp: { x: 0, y: -KEYBOARD_STEP },
      ArrowDown: { x: 0, y: KEYBOARD_STEP },
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      updateOffset({ x: offset.x + move.x, y: offset.y + move.y });
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      changeZoom(zoom + ZOOM_STEP);
    } else if (event.key === '-') {
      event.preventDefault();
      changeZoom(zoom - ZOOM_STEP);
    }
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setLoadError('Không thể xử lý ảnh. Vui lòng thử ảnh khác.');
          return;
        }
        onSave(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9,
    );
  };

  const displayedError = loadError ?? errorMessage;

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open && !isSaving) onCancel();
      }}
      open
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa ảnh đại diện</DialogTitle>
          <DialogDescription>
            Kéo để di chuyển, dùng thanh trượt để phóng to và xoay ảnh cho vừa
            khung vuông.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-xl border">
            {image ? (
              <canvas
                aria-label="Vùng cắt ảnh đại diện. Dùng phím mũi tên để di chuyển, phím + và - để phóng to hoặc thu nhỏ."
                className="size-full cursor-grab touch-none active:cursor-grabbing"
                height={AVATAR_OUTPUT_SIZE}
                onKeyDown={handleKeyDown}
                onPointerCancel={handlePointerEnd}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                ref={canvasRef}
                role="application"
                tabIndex={0}
                width={AVATAR_OUTPUT_SIZE}
              />
            ) : (
              <div className="text-muted-foreground flex size-full items-center justify-center">
                {loadError ? null : (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <ZoomOut
              aria-hidden="true"
              className="text-muted-foreground size-4 shrink-0"
            />
            <input
              aria-label="Phóng to"
              className="accent-primary h-11 min-w-0 flex-1"
              disabled={!image || isSaving}
              max={AVATAR_MAX_ZOOM}
              min={AVATAR_MIN_ZOOM}
              onChange={(event) => changeZoom(Number(event.target.value))}
              step={0.01}
              type="range"
              value={zoom}
            />
            <ZoomIn
              aria-hidden="true"
              className="text-muted-foreground size-4 shrink-0"
            />
          </div>

          <div className="flex justify-center gap-2">
            <Button
              disabled={!image || isSaving}
              onClick={() => rotate(-1)}
              size="sm"
              type="button"
              variant="outline"
            >
              <RotateCcw aria-hidden="true" />
              Xoay trái
            </Button>
            <Button
              disabled={!image || isSaving}
              onClick={() => rotate(1)}
              size="sm"
              type="button"
              variant="outline"
            >
              <RotateCw aria-hidden="true" />
              Xoay phải
            </Button>
          </div>

          {displayedError ? <OperationError message={displayedError} /> : null}
        </div>

        <DialogFooter>
          <Button
            disabled={isSaving}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Huỷ
          </Button>
          <Button
            disabled={!image || isSaving}
            onClick={handleSave}
            type="button"
          >
            {isSaving ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : null}
            {isSaving ? 'Đang tải lên…' : 'Lưu ảnh đại diện'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
