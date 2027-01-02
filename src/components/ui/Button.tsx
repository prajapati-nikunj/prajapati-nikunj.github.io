import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react';

interface ButtonProps {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'inverse';
    onClick?: MouseEventHandler<HTMLElement>;
    href?: string;
    className?: string;
    type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
    /** File name for a download link. */
    download?: string;
}

const base =
    'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-control px-6 font-medium whitespace-nowrap ' +
    'transition-[translate,box-shadow,background-color,border-color] duration-200 hover:-translate-y-0.5 active:translate-y-0';

const variants = {
    primary: 'bg-primary text-on-primary shadow-[0_12px_30px_-14px_var(--g2)] hover:shadow-[0_18px_40px_-12px_var(--g2)]',
    secondary: 'border border-line-strong bg-surface/60 text-ink hover:border-accent',
    inverse: 'bg-[#141414] text-white hover:bg-black',
};

/** Anything that leaves this origin, including protocol-relative links. */
const isExternal = (href: string) => /^(https?:)?\/\//i.test(href);

export default function Button({ children, variant = 'primary', onClick, href, className = '', type = 'button', download }: ButtonProps) {
    const classes = `${base} ${variants[variant]} ${className}`;

    if (href) {
        const external = isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
        return (
            <a href={href} className={classes} onClick={onClick} download={download} {...external}>
                {children}
            </a>
        );
    }
    return (
        <button type={type} className={classes} onClick={onClick}>
            {children}
        </button>
    );
}
