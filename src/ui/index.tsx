import { ReactNode } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import './ui.css';

type ButtonProps = {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => (
  <button className={`grv-button ${variant} ${className}`.trim()} {...props}>
    {children}
  </button>
);

type InputProps = {
  label: string;
  textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Input = ({ label, textarea, ...props }: InputProps) => (
  <div className="grv-field">
    <label>{label}</label>
    {textarea ? (
      <textarea className="grv-textarea" {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
    ) : (
      <input className="grv-input" {...(props as React.InputHTMLAttributes<HTMLInputElement>)} />
    )}
  </div>
);

export const Select = ({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="grv-field">
    <label>{label}</label>
    <select className="grv-select" {...props}>
      {children}
    </select>
  </div>
);

export const Card = ({ children, compact = false }: { children: ReactNode; compact?: boolean }) => (
  <section className={`grv-card${compact ? ' compact' : ''}`}>{children}</section>
);

export const Modal = ({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) => {
  if (!open) {
    return null;
  }

  return (
    <div className="grv-modal-backdrop" role="dialog" aria-modal="true">
      <div className="grv-modal">
        <div className="grv-page-header">
          <h2>{title}</h2>
          <Button variant="secondary" onClick={onClose}>
            Закрыть
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { label: string; tone: string }> = {
    draft: { label: 'Черновик', tone: 'warning' },
    published: { label: 'Опубликован', tone: 'primary' },
    offers: { label: 'Есть отклики', tone: 'primary' },
    in_work: { label: 'В работе', tone: 'warning' },
    delivered: { label: 'Доставлен', tone: 'success' },
    cancelled: { label: 'Отменен', tone: 'danger' },
    new: { label: 'Новый', tone: 'primary' },
    accepted: { label: 'Принят', tone: 'success' },
    offer_sent: { label: 'Отклик отправлен', tone: 'primary' },
    loading: { label: 'Погрузка', tone: 'warning' },
    on_way: { label: 'В пути', tone: 'warning' },
    closed: { label: 'Закрыт', tone: 'success' },
    done: { label: 'Готово', tone: 'success' },
    pending: { label: 'Ожидает', tone: 'warning' },
  };
  const item = map[status] ?? { label: status, tone: '' };
  return <span className={`grv-badge ${item.tone}`}>{item.label}</span>;
};

export const Tabs = ({
  value,
  tabs,
  onChange,
}: {
  value: string;
  tabs: { value: string; label: string }[];
  onChange: (value: string) => void;
}) => (
  <div className="grv-tabs">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        className={`grv-tab${value === tab.value ? ' active' : ''}`}
        onClick={() => onChange(tab.value)}
        type="button"
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export const EmptyState = ({ title }: { title: string }) => <div className="grv-empty">{title}</div>;
export const Loader = ({ title = 'Загрузка данных...' }: { title?: string }) => <div className="grv-loader">{title}</div>;
export const ErrorBlock = ({ error }: { error: string }) => <div className="grv-error">{error}</div>;

export const PageFrame = ({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) => (
  <IonPage>
    <IonContent fullscreen className="grv-page">
      <div className="grv-shell">
        <header className="grv-page-header">
          <div>
            <h1 className="grv-page-title">{title}</h1>
            {subtitle && <p className="grv-page-subtitle">{subtitle}</p>}
          </div>
          {actions}
        </header>
        {children}
      </div>
    </IonContent>
  </IonPage>
);
