import React from 'react';

// --- ICONS ---
export const SpicyPepperIcon = ({ className = 'w-6 h-6' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 11c-1.93-1.93-4-2-5-2-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5c2.12 0 4-1.68 4.5-3.5" />
    <path d="M21.53 7.84c-1.3-1.3-3-1.3-4.24 0L15.5 9.53a4.49 4.49 0 0 0-6.36 6.36l1.77 1.77c1.3-1.3 1.3-3.41 0-4.72" />
    <path d="M12.5 13.5c.5.5.5 1.5 0 2" />
    <path d="M5 12c-1.5-1.5-2-3-2-4 0-2 2-4 4-4 1 0 2.5.5 4 2" />
  </svg>
);
// Other icons using simple paths for brevity
const createIcon = (d: string) => ({ className = 'w-6 h-6' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
export const ChatIcon = createIcon("M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z");
export const ImageIcon = createIcon("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" + " " + "m18-6-7-7-7 7" + " " + "M12 2v12");
export const EditIcon = createIcon("M12 20h9" + " " + "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z");
export const CodeIcon = createIcon("M16 18l6-6-6-6" + " " + "M8 6l-6 6 6 6");
export const StoryIcon = createIcon("M2 6s1.5-2 5-2 5 2 5 2v14s-1.5-1-5-1-5 1-5 1V6z" + " " + "M20 18s-1.5-1-5-1-5 1-5 1v2h10v-2z");
export const ToolsIcon = createIcon("M12 2l-4 4h8l-4-4zM6 8l-4 4 4 4" + " " + "M18 8l4 4-4 4" + " " + "M12 22l4-4h-8l4 4z");
export const SendIcon = createIcon("M22 2L11 13 2 9l-2 9 9-2 9 11z");
export const CopyIcon = createIcon("M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" + " " + "M9 2H6a2 2 0 0 0-2 2v2" + " " + "M15 2h3a2 2 0 0 1 2 2v2" + " " + "M9 18H6a2 2 0 0 1-2-2v-2" + " " + "M15 18h3a2 2 0 0 0 2-2v-2");
export const CheckIcon = createIcon("M20 6L9 17l-5-5");
export const DownloadIcon = createIcon("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" + " " + "M7 10l5 5 5-5" + " " + "M12 15V3");
export const UploadIcon = createIcon("M21.2 15c.7-1.2 1-2.5.7-3.9-.6-2.8-3.3-4.9-6.3-4.9-.7 0-1.3.1-1.9.3-1.2-2.2-3.6-3.7-6.4-3.7-4.1 0-7.4 3.3-7.4 7.4 0 2.2 1 4.2 2.6 5.6");
export const TrashIcon = createIcon("M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6");
export const MicrophoneIcon = createIcon("M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4 M8 23h8");

// --- UI COMPONENTS ---

interface StyledButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}
export const StyledButton: React.FC<StyledButtonProps> = ({ children, variant = 'primary', className, ...props }) => {
  const baseClasses = 'px-4 py-2 rounded-full font-semibold text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-bg';
  const variantClasses = variant === 'primary' 
    ? 'bg-gradient-to-r from-spicy-orange to-spicy-red hover:opacity-90 shadow-lg shadow-spicy-red/20' 
    : 'bg-surface-light hover:bg-gray-700';
  return (
    <button className={`${baseClasses} ${variantClasses} ${className}`} {...props}>
      {children}
    </button>
  );
};

interface StyledInputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export const StyledInput: React.FC<StyledInputProps> = ({ className, ...props }) => {
  return (
    <textarea
      className={`w-full bg-surface p-4 text-white placeholder-gray-400 rounded-2xl resize-none border-2 border-transparent focus:border-spicy-red focus:outline-none transition-colors duration-300 ${className}`}
      {...props}
    />
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
}
export const Card: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={`bg-surface p-6 rounded-2xl shadow-lg ${className}`}>
      {children}
    </div>
  );
};

export const CodeBlock = ({ code }: { code: string }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-base-bg rounded-lg my-4 overflow-hidden">
      <div className="flex justify-between items-center px-4 py-2 bg-surface-light">
        <span className="text-gray-400 text-sm">Code</span>
        <button onClick={handleCopy} className="flex items-center text-sm text-gray-300 hover:text-white transition-colors">
          {copied ? <CheckIcon className="w-4 h-4 mr-1 text-green-400" /> : <CopyIcon className="w-4 h-4 mr-1" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 text-sm text-white overflow-x-auto"><code>{code}</code></pre>
    </div>
  );
};

export const Spinner = () => (
    <svg className="animate-spin h-8 w-8 text-spicy-red" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);