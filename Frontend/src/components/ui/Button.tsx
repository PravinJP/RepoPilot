interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function Button({ children, className = '', ...props }: ButtonProps) {
  return (
    <button 
      className={`inline-flex items-center justify-center px-4 py-2 rounded-sm bg-primary text-on-primary border border-accent hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-100 ease-out cursor-pointer shrink-0 ${className}`}
      {...props}
    >
      <span className="font-label text-[12px] font-medium">{children}</span>
    </button>
  );
}