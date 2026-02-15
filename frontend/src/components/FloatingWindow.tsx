import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const INITIAL_X = 100;
const INITIAL_Y = 100;
const CASCADE_OFFSET = 32;
const WINDOW_WIDTH = 400;
const WINDOW_HEIGHT = 300;
// Must stay below the scanlines (9998) and TV frame (9999) overlays
const BASE_Z_INDEX = 9900;

interface WindowInstance {
  id: number;
  initialPosition: { x: number; y: number };
}

interface WindowProps {
  initialPosition: { x: number; y: number };
  zIndex: number;
  onFocus: () => void;
  onClose: () => void;
}

function Window({ initialPosition, zIndex, onFocus, onClose }: WindowProps) {
  const [position, setPosition] = useState(initialPosition);

  const isDragging = useRef(false);
  const dragStart = useRef({ mouseX: 0, mouseY: 0, windowX: 0, windowY: 0 });

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!isDragging.current) return;

      const deltaX = e.clientX - dragStart.current.mouseX;
      const deltaY = e.clientY - dragStart.current.mouseY;

      setPosition({
        x: dragStart.current.windowX + deltaX,
        y: dragStart.current.windowY + deltaY,
      });
    }

    function cancelDrag() {
      isDragging.current = false;
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', cancelDrag);
    document.addEventListener('mouseleave', cancelDrag);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', cancelDrag);
      document.removeEventListener('mouseleave', cancelDrag);
    };
  }, []);

  function handleDragStart(e: React.MouseEvent) {
    e.preventDefault();
    isDragging.current = true;
    dragStart.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      windowX: position.x,
      windowY: position.y,
    };
  }

  return createPortal(
    <div
      data-testid="floating-window"
      className="floating-window"
      onMouseDown={onFocus}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${WINDOW_WIDTH}px`,
        height: `${WINDOW_HEIGHT}px`,
        zIndex,
      }}
    >
      <div
        data-testid="drag-handle"
        className="floating-window-handle"
        onMouseDown={handleDragStart}
      >
        <span className="floating-window-title">Window</span>
        <button
          className="button button-icon button-gray floating-window-close"
          onClick={onClose}
          aria-label="Close window"
        >
          ✖
        </button>
      </div>
      <div className="floating-window-body" />
    </div>,
    document.body
  );
}

export default function FloatingWindow() {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const nextId = useRef(0);

  function openWindow() {
    setWindows((current) => [
      ...current,
      {
        id: nextId.current++,
        initialPosition: {
          x: INITIAL_X + current.length * CASCADE_OFFSET,
          y: INITIAL_Y + current.length * CASCADE_OFFSET,
        },
      },
    ]);
  }

  function closeWindow(id: number) {
    setWindows((current) => current.filter((w) => w.id !== id));
  }

  function bringToFront(id: number) {
    setWindows((current) => {
      const target = current.find((w) => w.id === id);
      if (!target || current[current.length - 1] === target) return current;
      return [...current.filter((w) => w.id !== id), target];
    });
  }

  return (
    <>
      <button className="button button-primary" onClick={openWindow}>
        Open
      </button>

      {windows.map((w, index) => (
        <Window
          key={w.id}
          initialPosition={w.initialPosition}
          zIndex={BASE_Z_INDEX + index}
          onFocus={() => bringToFront(w.id)}
          onClose={() => closeWindow(w.id)}
        />
      ))}
    </>
  );
}
