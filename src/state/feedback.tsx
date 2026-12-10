import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface FeedbackValue {
  toast: (options: ToastOptions) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackValue | null>(null);

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((current) => [...current.slice(-3), { ...options, id }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setConfirmState(null);
  };

  const value = useMemo<FeedbackValue>(() => ({ toast, confirm }), [toast, confirm]);

  const iconFor = (variant: ToastVariant) =>
    variant === 'success' ? <CheckCircle2 size={18} /> : variant === 'error' ? <AlertTriangle size={18} /> : <Info size={18} />;

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div className={`toast toast-${item.variant ?? 'info'}`} key={item.id}>
            <span className="toast-icon">{iconFor(item.variant ?? 'info')}</span>
            <div className="toast-body">
              <p className="toast-title">{item.title}</p>
              {item.description ? <p className="toast-desc">{item.description}</p> : null}
            </div>
            <button className="toast-close" onClick={() => dismiss(item.id)} aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
      <Modal
        open={confirmState !== null}
        onClose={() => settle(false)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => settle(false)}>
              {confirmState?.cancelLabel ?? 'Cancel'}
            </Button>
            <Button
              variant={confirmState?.danger ? 'danger' : 'primary'}
              onClick={() => settle(true)}
            >
              {confirmState?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="modal-plain">
          This action is applied immediately and saved to this browser.
        </p>
      </Modal>
    </FeedbackContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error('useToast must be used inside FeedbackProvider');
  return context.toast;
};

export const useConfirm = () => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error('useConfirm must be used inside FeedbackProvider');
  return context.confirm;
};
