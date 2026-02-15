import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FloatingWindow from './FloatingWindow';

describe('FloatingWindow', () => {
  describe('trigger button', () => {
    it('renders a trigger button', () => {
      render(<FloatingWindow />);

      expect(screen.getByRole('button', { name: /open/i })).toBeInTheDocument();
    });

    it('does not show the floating window initially', () => {
      render(<FloatingWindow />);

      expect(screen.queryByTestId('floating-window')).not.toBeInTheDocument();
    });
  });

  describe('opening and closing', () => {
    it('shows the floating window when the trigger button is clicked', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      expect(screen.getByTestId('floating-window')).toBeInTheDocument();
    });

    it('hides the floating window when the close button is clicked', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      expect(screen.getByTestId('floating-window')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /close/i }));
      expect(screen.queryByTestId('floating-window')).not.toBeInTheDocument();
    });

    it('can be reopened after being closed', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      // Open
      await user.click(screen.getByRole('button', { name: /open/i }));
      expect(screen.getByTestId('floating-window')).toBeInTheDocument();

      // Close
      await user.click(screen.getByRole('button', { name: /close/i }));
      expect(screen.queryByTestId('floating-window')).not.toBeInTheDocument();

      // Reopen
      await user.click(screen.getByRole('button', { name: /open/i }));
      expect(screen.getByTestId('floating-window')).toBeInTheDocument();
    });
  });

  describe('portal rendering', () => {
    it('renders the floating window as a direct child of document.body', async () => {
      const user = userEvent.setup();
      const { container } = render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');

      // The window should NOT be inside the component's own container
      expect(container.contains(floatingWindow)).toBe(false);

      // The window SHOULD be a child of document.body (via portal)
      expect(document.body.contains(floatingWindow)).toBe(true);
    });
  });

  describe('fixed size', () => {
    it('has a fixed width and height', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      expect(floatingWindow.style.width).toBe('400px');
      expect(floatingWindow.style.height).toBe('300px');
    });
  });

  describe('initial position', () => {
    it('opens at a default position of left: 100px and top: 100px', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      expect(floatingWindow.style.left).toBe('100px');
      expect(floatingWindow.style.top).toBe('100px');
    });
  });

  describe('drag behavior', () => {
    it('has a drag handle element', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      expect(screen.getByTestId('drag-handle')).toBeInTheDocument();
    });

    it('repositions the window when dragged via the handle', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      const dragHandle = screen.getByTestId('drag-handle');

      const initialLeft = parseInt(floatingWindow.style.left, 10);
      const initialTop = parseInt(floatingWindow.style.top, 10);

      // Start drag at (100, 100)
      fireEvent.mouseDown(dragHandle, { clientX: 100, clientY: 100 });

      // Move mouse to (250, 200) -- a delta of (150, 100)
      fireEvent.mouseMove(document, { clientX: 250, clientY: 200 });

      // Release
      fireEvent.mouseUp(document);

      const newLeft = parseInt(floatingWindow.style.left, 10);
      const newTop = parseInt(floatingWindow.style.top, 10);

      expect(newLeft).toBe(initialLeft + 150);
      expect(newTop).toBe(initialTop + 100);
    });

    it('stops repositioning after mouseup', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      const dragHandle = screen.getByTestId('drag-handle');

      // Start drag
      fireEvent.mouseDown(dragHandle, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(document, { clientX: 200, clientY: 200 });
      fireEvent.mouseUp(document);

      const leftAfterDrop = floatingWindow.style.left;
      const topAfterDrop = floatingWindow.style.top;

      // Move mouse further AFTER releasing -- should NOT move the window
      fireEvent.mouseMove(document, { clientX: 400, clientY: 400 });

      expect(floatingWindow.style.left).toBe(leftAfterDrop);
      expect(floatingWindow.style.top).toBe(topAfterDrop);
    });

    it('does not move when dragging from the window body instead of the handle', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');

      const initialLeft = floatingWindow.style.left;
      const initialTop = floatingWindow.style.top;

      // mousedown on the window body itself, NOT the drag handle
      fireEvent.mouseDown(floatingWindow, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(document, { clientX: 300, clientY: 300 });
      fireEvent.mouseUp(document);

      expect(floatingWindow.style.left).toBe(initialLeft);
      expect(floatingWindow.style.top).toBe(initialTop);
    });

    it('resets drag state cleanly when closed mid-drag', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const dragHandle = screen.getByTestId('drag-handle');

      // Start a drag but do NOT mouseup
      fireEvent.mouseDown(dragHandle, { clientX: 0, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 50, clientY: 50 });

      // Close the window while drag is in progress
      await user.click(screen.getByRole('button', { name: /close/i }));

      // Reopen the window
      await user.click(screen.getByRole('button', { name: /open/i }));

      const reopenedWindow = screen.getByTestId('floating-window');
      const leftAfterReopen = reopenedWindow.style.left;
      const topAfterReopen = reopenedWindow.style.top;

      // Move mouse -- should NOT move the window (drag state was reset)
      fireEvent.mouseMove(document, { clientX: 300, clientY: 300 });

      expect(reopenedWindow.style.left).toBe(leftAfterReopen);
      expect(reopenedWindow.style.top).toBe(topAfterReopen);
    });

    it('cancels drag when mouse leaves the document', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      const dragHandle = screen.getByTestId('drag-handle');

      // Start a drag
      fireEvent.mouseDown(dragHandle, { clientX: 0, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 30, clientY: 20 });

      const leftBeforeLeave = floatingWindow.style.left;
      const topBeforeLeave = floatingWindow.style.top;

      // Mouse leaves the document (e.g. exits the browser viewport)
      fireEvent.mouseLeave(document);

      // Further mouse movement should have no effect
      fireEvent.mouseMove(document, { clientX: 500, clientY: 500 });

      expect(floatingWindow.style.left).toBe(leftBeforeLeave);
      expect(floatingWindow.style.top).toBe(topBeforeLeave);
    });

    it('tracks continuous movement during a drag', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));

      const floatingWindow = screen.getByTestId('floating-window');
      const dragHandle = screen.getByTestId('drag-handle');

      const initialLeft = parseInt(floatingWindow.style.left, 10);
      const initialTop = parseInt(floatingWindow.style.top, 10);

      // Start drag
      fireEvent.mouseDown(dragHandle, { clientX: 0, clientY: 0 });

      // First move
      fireEvent.mouseMove(document, { clientX: 50, clientY: 30 });
      expect(parseInt(floatingWindow.style.left, 10)).toBe(initialLeft + 50);
      expect(parseInt(floatingWindow.style.top, 10)).toBe(initialTop + 30);

      // Second move (cumulative from the start)
      fireEvent.mouseMove(document, { clientX: 120, clientY: 80 });
      expect(parseInt(floatingWindow.style.left, 10)).toBe(initialLeft + 120);
      expect(parseInt(floatingWindow.style.top, 10)).toBe(initialTop + 80);

      fireEvent.mouseUp(document);
    });
  });

  describe('multiple windows', () => {
    it('opens a second window when the trigger button is clicked again', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      expect(screen.getAllByTestId('floating-window')).toHaveLength(2);
    });

    it('offsets each new window so they do not fully overlap', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [first, second] = screen.getAllByTestId('floating-window');
      expect(second.style.left).not.toBe(first.style.left);
      expect(second.style.top).not.toBe(first.style.top);
    });

    it('closes only the window whose close button was clicked', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [firstClose] = screen.getAllByRole('button', { name: /close/i });
      await user.click(firstClose);

      expect(screen.getAllByTestId('floating-window')).toHaveLength(1);
    });

    it('drags each window independently', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [firstWindow, secondWindow] =
        screen.getAllByTestId('floating-window');
      const [, secondHandle] = screen.getAllByTestId('drag-handle');

      const firstLeft = firstWindow.style.left;
      const firstTop = firstWindow.style.top;
      const secondLeft = parseInt(secondWindow.style.left, 10);
      const secondTop = parseInt(secondWindow.style.top, 10);

      // Drag only the second window
      fireEvent.mouseDown(secondHandle, { clientX: 0, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 60, clientY: 40 });
      fireEvent.mouseUp(document);

      expect(parseInt(secondWindow.style.left, 10)).toBe(secondLeft + 60);
      expect(parseInt(secondWindow.style.top, 10)).toBe(secondTop + 40);

      // The first window did not move
      expect(firstWindow.style.left).toBe(firstLeft);
      expect(firstWindow.style.top).toBe(firstTop);
    });
  });

  describe('stacking order', () => {
    it('renders newer windows above older ones', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [first, second] = screen.getAllByTestId('floating-window');
      expect(parseInt(second.style.zIndex, 10)).toBeGreaterThan(
        parseInt(first.style.zIndex, 10)
      );
    });

    it('brings a clicked window to the front', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [first, second] = screen.getAllByTestId('floating-window');

      // Click anywhere on the first (bottom) window
      fireEvent.mouseDown(first);

      expect(parseInt(first.style.zIndex, 10)).toBeGreaterThan(
        parseInt(second.style.zIndex, 10)
      );
    });

    it('brings a window to the front when dragged by its handle', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const [first, second] = screen.getAllByTestId('floating-window');
      const [firstHandle] = screen.getAllByTestId('drag-handle');

      fireEvent.mouseDown(firstHandle, { clientX: 0, clientY: 0 });
      fireEvent.mouseMove(document, { clientX: 20, clientY: 20 });
      fireEvent.mouseUp(document);

      expect(parseInt(first.style.zIndex, 10)).toBeGreaterThan(
        parseInt(second.style.zIndex, 10)
      );
    });

    it('keeps all windows beneath the CRT overlay layers', async () => {
      const user = userEvent.setup();
      render(<FloatingWindow />);

      await user.click(screen.getByRole('button', { name: /open/i }));
      await user.click(screen.getByRole('button', { name: /open/i }));

      const windows = screen.getAllByTestId('floating-window');

      // Bounce focus between the windows a few times
      fireEvent.mouseDown(windows[0]);
      fireEvent.mouseDown(windows[1]);
      fireEvent.mouseDown(windows[0]);

      // Scanlines sit at z-index 9998, TV frame at 9999
      for (const w of windows) {
        expect(parseInt(w.style.zIndex, 10)).toBeLessThan(9998);
      }
    });
  });
});
