'use client';

import {
	CSSProperties,
	HTMLAttributes,
	KeyboardEvent as ReactKeyboardEvent,
	ReactNode,
	forwardRef,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';
import { createPortal } from 'react-dom';

type DrawerSide = 'start' | 'end';

export interface DrawerProps extends HTMLAttributes<HTMLDivElement> {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	side?: DrawerSide;
	/** Panel width. Capped at 85% of the viewport. */
	width?: string;
	/** Close when the backdrop is clicked. */
	dismissible?: boolean;
	children?: ReactNode;
}

const ENTER_MS = 280;
const EXIT_MS = 200;
const ENTER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EXIT_EASE = 'cubic-bezier(0.4, 0, 1, 1)';

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const prefersReducedMotion = () =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A panel that slides in from the side over a backdrop. Traps focus, closes on
 * Escape (and on a backdrop click unless `dismissible` is false), locks page
 * scroll, and returns focus to whatever opened it. Name it with `aria-label` or
 * `aria-labelledby`.
 */
export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(
	(
		{ open, onOpenChange, side = 'start', width = '288px', dismissible = true, children, className, style, onKeyDown, ...props },
		ref,
	) => {
		const [mounted, setMounted] = useState(open);
		const [visible, setVisible] = useState(false);
		const panelRef = useRef<HTMLDivElement | null>(null);
		const returnFocusRef = useRef<HTMLElement | null>(null);

		const setRefs = useCallback(
			(node: HTMLDivElement | null) => {
				panelRef.current = node;
				if (typeof ref === 'function') ref(node);
				else if (ref) ref.current = node;
			},
			[ref],
		);

		useEffect(() => {
			if (open) {
				returnFocusRef.current = document.activeElement as HTMLElement | null;
				setMounted(true);
				// Two frames so the closed position is painted before transitioning in.
				let inner = 0;
				const outer = requestAnimationFrame(() => {
					inner = requestAnimationFrame(() => setVisible(true));
				});
				return () => {
					cancelAnimationFrame(outer);
					cancelAnimationFrame(inner);
				};
			}
			setVisible(false);
			const timer = window.setTimeout(() => setMounted(false), prefersReducedMotion() ? 0 : EXIT_MS);
			return () => window.clearTimeout(timer);
		}, [open]);

		useEffect(() => {
			if (!mounted) return;
			const { overflow } = document.body.style;
			document.body.style.overflow = 'hidden';
			return () => {
				document.body.style.overflow = overflow;
				returnFocusRef.current?.focus?.();
			};
		}, [mounted]);

		useEffect(() => {
			if (!visible || !panelRef.current) return;
			const panel = panelRef.current;
			if (panel.contains(document.activeElement)) return;
			(panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel).focus();
		}, [visible]);

		const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
			onKeyDown?.(event);
			if (event.defaultPrevented) return;

			if (event.key === 'Escape') {
				event.stopPropagation();
				onOpenChange(false);
				return;
			}

			if (event.key !== 'Tab' || !panelRef.current) return;
			const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
				(element) => !element.closest('[inert]') && element.getClientRects().length > 0,
			);
			if (!focusable.length) {
				event.preventDefault();
				return;
			}
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
				event.preventDefault();
				last?.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first?.focus();
			}
		};

		if (!mounted || typeof document === 'undefined') return null;

		const offscreen = side === 'start' ? 'translateX(-100%)' : 'translateX(100%)';
		const reduced = prefersReducedMotion();
		const transition = (property: string) =>
			reduced ? 'none'
			: visible ? `${property} ${ENTER_MS}ms ${ENTER_EASE}`
			: `${property} ${EXIT_MS}ms ${EXIT_EASE}`;

		const panelStyle: CSSProperties = {
			position: 'fixed',
			top: 0,
			bottom: 0,
			[side === 'start' ? 'left' : 'right']: 0,
			width,
			maxWidth: '85vw',
			background: 'var(--nok-color-background-surface)',
			boxShadow: '0 4px 16px 0 rgba(0, 0, 0, 0.12)',
			transform: visible ? 'translateX(0)' : offscreen,
			transition: transition('transform'),
			outline: 'none',
			...style,
		};

		return createPortal(
			<div className='fixed inset-0' style={{ zIndex: 50 }}>
				<div
					aria-hidden='true'
					className='absolute inset-0'
					// Literal colour for the same reason as Modal: the inverse token flips in dark mode.
					style={{ background: '#080708', opacity: visible ? 0.5 : 0, transition: transition('opacity') }}
					onClick={dismissible ? () => onOpenChange(false) : undefined}
				/>
				<div
					ref={setRefs}
					role='dialog'
					aria-modal='true'
					tabIndex={-1}
					className={['flex flex-col', className].filter(Boolean).join(' ')}
					style={panelStyle}
					onKeyDown={handleKeyDown}
					{...props}>
					{children}
				</div>
			</div>,
			document.body,
		);
	},
);

Drawer.displayName = 'Drawer';
