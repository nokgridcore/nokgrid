'use client';

import {
	ButtonHTMLAttributes,
	Children,
	cloneElement,
	forwardRef,
	isValidElement,
	KeyboardEvent as ReactKeyboardEvent,
	MouseEvent as ReactMouseEvent,
	ReactElement,
	ReactNode,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import { createPortal } from 'react-dom';
import { nokTailwindTheme } from '@nokgridcore/tokens/tailwind-theme';
import { Icon, IconName, IconSize } from '../icons/Icon.js';
import { OptionProps } from '../option/option.js';

type SelectSize = 'sm' | 'md' | 'lg';
type SelectVariant = 'outlined' | 'underlined';
type SelectState = 'default' | 'focused' | 'active';
type SelectBelowSlot = 'none' | 'helperText' | 'error';

export interface SelectProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	'disabled'
> {
	label?: string;
	showLabel?: boolean;
	required?: boolean;
	size?: SelectSize;
	variant?: SelectVariant;
	/** Storybook preview state — "active" previews the open-dropdown look */
	state?: SelectState;
	belowSlot?: SelectBelowSlot;
	helperText?: string;
	errorText?: string;
	placeholder?: string;
	showPlaceholder?: boolean;
	icon?: IconName;
	disabled?: boolean;
	defaultSelectedIndex?: number;
	selectedIndex?: number;
	onSelectedIndexChange?: (index: number) => void;
	/** Selects the Option with this `value`; takes precedence over selectedIndex */
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	/** Menu height before it scrolls, in px */
	maxMenuHeight?: number;
	/** What the closed field shows for the chosen option; defaults to its label */
	renderValue?: (option: { label: string; value?: string }) => ReactNode;
	children?: ReactNode;
}

const TYPEAHEAD_RESET_MS = 500;

const fieldSizeClasses: Record<SelectSize, string> = {
	sm: 'h-control-sm px-layout-sm gap-component-sm',
	md: 'h-control-md px-layout-md gap-component-sm',
	lg: 'h-control-lg px-layout-lg gap-component-sm',
};

const iconSizeForSelectSize: Record<SelectSize, IconSize> = {
	sm: 'sm',
	md: 'md',
	lg: 'lg',
};

const labelStyleKey: Record<SelectSize, keyof typeof nokTailwindTheme.textStyles> = {
	sm: 'label-sm',
	md: 'label-md',
	lg: 'label-lg',
};

const valueStyleKey: Record<SelectSize, keyof typeof nokTailwindTheme.textStyles> = {
	sm: 'body-sm',
	md: 'body-md',
	lg: 'body-lg',
};

// Inside a dialog the menu portals into the dialog: modal dialogs block pointer and scroll
// events outside themselves. A transformed dialog becomes the menu's fixed-position origin.
const menuContainerOf = (anchor: HTMLElement | null) =>
	(anchor?.closest('[role="dialog"]') as HTMLElement | null) ?? document.body;

const fixedOriginOf = (container: HTMLElement) => {
	if (container === document.body) return { top: 0, left: 0 };
	const style = getComputedStyle(container);
	const isContainingBlock =
		style.transform !== 'none' ||
		style.translate !== 'none' ||
		style.scale !== 'none' ||
		style.rotate !== 'none' ||
		style.perspective !== 'none' ||
		style.filter !== 'none' ||
		/paint|layout|strict|content/.test(style.contain);
	if (!isContainingBlock) return { top: 0, left: 0 };
	const rect = container.getBoundingClientRect();
	return { top: rect.top + container.clientTop, left: rect.left + container.clientLeft };
};

// No caption-lg exists — falls back to caption-md (largest available).
const helperStyleKey: Record<SelectSize, keyof typeof nokTailwindTheme.textStyles> = {
	sm: 'caption-sm',
	md: 'caption-md',
	lg: 'caption-md',
};

// underlined: no radius, no side padding/gap — options sit edge-to-edge so
// each option's own left border (when selected) lands flush against the
// menu's own left border, with just the option's own height/padding.
const menuAppearanceClasses: Record<SelectVariant, string> = {
	outlined: 'rounded-md gap-0.5 p-1',
	underlined: 'rounded-none gap-0 p-0',
};

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
	(
		{
			label,
			showLabel = true,
			required,
			size = 'sm',
			variant = 'outlined',
			state = 'default',
			belowSlot = 'none',
			helperText,
			errorText,
			placeholder,
			showPlaceholder = true,
			icon,
			disabled = false,
			defaultSelectedIndex,
			selectedIndex: controlledSelectedIndex,
			onSelectedIndexChange,
			value,
			defaultValue,
			onValueChange,
			maxMenuHeight = 280,
			renderValue,
			children,
			id,
			className,
			style,
			onClick,
			onKeyDown,
			...props
		},
		ref,
	) => {
		const generatedId = useId();
		const selectId = id ?? generatedId;
		const menuId = `${selectId}-menu`;
		const optionId = (index: number) => `${selectId}-option-${index}`;
		// A form library can mark the field invalid with aria-invalid instead of belowSlot
		const ariaInvalid = props['aria-invalid'];
		const isError = belowSlot === 'error' || ariaInvalid === true || ariaInvalid === 'true';
		const isUnderline = variant === 'underlined';
		const [isOpen, setIsOpen] = useState(state === 'active');

		const childrenArray = Children.toArray(children).filter((child) =>
			isValidElement<OptionProps>(child),
		) as ReactElement<OptionProps>[];
		const indexOfValue = (v: string | undefined) => {
			if (v === undefined) return undefined;
			const index = childrenArray.findIndex((child) => child.props.value === v);
			return index === -1 ? undefined : index;
		};

		const [internalSelectedIndex, setInternalSelectedIndex] = useState(
			() => indexOfValue(defaultValue) ?? defaultSelectedIndex,
		);
		const selectedIndex =
			value !== undefined ? indexOfValue(value) : (controlledSelectedIndex ?? internalSelectedIndex);
		const [highlightedIndex, setHighlightedIndex] = useState<number | undefined>(undefined);
		const typeahead = useRef({ text: '', timer: 0 as ReturnType<typeof setTimeout> | 0 });
		// "active"/open previews the field open, same visual weight as focused.
		const isEmphasized = state === 'focused' || state === 'active' || isOpen;

		const containerRef = useRef<HTMLDivElement>(null);
		// The dropdown portals to document.body (see below) so it isn't clipped
		// by an ancestor's overflow:hidden (e.g. Table's rounded container) —
		// its DOM node lives outside containerRef, so "outside click" needs to
		// check it too.
		const menuRef = useRef<HTMLDivElement>(null);
		const anchorRef = useRef<HTMLDivElement>(null);
		const [menuContainer, setMenuContainer] = useState<HTMLElement | null>(null);
		const [menuRect, setMenuRect] = useState<{ top: number; left: number; width: number } | null>(null);

		useEffect(() => {
			setMenuContainer(menuContainerOf(anchorRef.current));
		}, []);

		useEffect(() => {
			if (!isOpen) return;

			const handleOutsideClick = (event: MouseEvent) => {
				const target = event.target as Node;
				if (
					containerRef.current &&
					!containerRef.current.contains(target) &&
					menuRef.current &&
					!menuRef.current.contains(target)
				) {
					setIsOpen(false);
				}
			};

			document.addEventListener('mousedown', handleOutsideClick);
			return () => document.removeEventListener('mousedown', handleOutsideClick);
		}, [isOpen]);

		useLayoutEffect(() => {
			if (!isOpen || !anchorRef.current) return;

			const updateRect = () => {
				const rect = anchorRef.current!.getBoundingClientRect();
				const origin = fixedOriginOf(menuContainer ?? document.body);
				setMenuRect({ top: rect.bottom + 4 - origin.top, left: rect.left - origin.left, width: rect.width });
			};

			updateRect();
			window.addEventListener('resize', updateRect);
			window.addEventListener('scroll', updateRect, true);
			return () => {
				window.removeEventListener('resize', updateRect);
				window.removeEventListener('scroll', updateRect, true);
			};
		}, [isOpen, menuContainer]);

		const selectedOption =
			selectedIndex !== undefined ? childrenArray[selectedIndex] : undefined;
		const selectedLabel = selectedOption?.props.label;

		const isEnabled = (index: number) => childrenArray[index]?.props.state !== 'disabled';
		const enabledIndexes = childrenArray.map((_, index) => index).filter(isEnabled);

		useEffect(() => {
			if (!isOpen || highlightedIndex === undefined) return;
			document
				.getElementById(`${selectId}-option-${highlightedIndex}`)
				?.scrollIntoView({ block: 'nearest' });
		}, [isOpen, highlightedIndex, selectId]);

		const open = () => {
			if (disabled) return;
			setHighlightedIndex(
				selectedIndex !== undefined && isEnabled(selectedIndex) ? selectedIndex : enabledIndexes[0],
			);
			setIsOpen(true);
		};

		const close = () => {
			setIsOpen(false);
			setHighlightedIndex(undefined);
		};

		const choose = (index: number) => {
			if (!isEnabled(index)) return;
			setInternalSelectedIndex(index);
			onSelectedIndexChange?.(index);
			const optionValue = childrenArray[index]?.props.value;
			if (optionValue !== undefined) onValueChange?.(optionValue);
			close();
		};

		const moveHighlight = (step: 1 | -1) => {
			if (!enabledIndexes.length) return;
			const position = highlightedIndex === undefined ? -1 : enabledIndexes.indexOf(highlightedIndex);
			const next =
				position === -1
					? step === 1
						? 0
						: enabledIndexes.length - 1
					: Math.min(Math.max(position + step, 0), enabledIndexes.length - 1);
			setHighlightedIndex(enabledIndexes[next]);
		};

		const handleTypeahead = (character: string) => {
			clearTimeout(typeahead.current.timer);
			typeahead.current.text += character.toLowerCase();
			typeahead.current.timer = setTimeout(() => {
				typeahead.current.text = '';
			}, TYPEAHEAD_RESET_MS);

			const start = highlightedIndex ?? selectedIndex ?? -1;
			const ordered = [...enabledIndexes.filter((i) => i > start), ...enabledIndexes.filter((i) => i <= start)];
			const match = ordered.find((i) =>
				childrenArray[i]?.props.label?.toLowerCase().startsWith(typeahead.current.text),
			);
			if (match === undefined) return;
			if (isOpen) setHighlightedIndex(match);
			else choose(match);
		};

		const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
			onKeyDown?.(event);
			if (event.defaultPrevented || disabled) return;

			const { key } = event;
			// Mid-typeahead, a space is part of the label being typed ("New York"), not select/open
			if (key === ' ' && typeahead.current.text) {
				event.preventDefault();
				handleTypeahead(key);
				return;
			}
			if (!isOpen) {
				if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
					event.preventDefault();
					open();
				} else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
					handleTypeahead(key);
				}
				return;
			}

			switch (key) {
				case 'ArrowDown':
					event.preventDefault();
					moveHighlight(1);
					break;
				case 'ArrowUp':
					event.preventDefault();
					moveHighlight(-1);
					break;
				case 'Home':
					event.preventDefault();
					setHighlightedIndex(enabledIndexes[0]);
					break;
				case 'End':
					event.preventDefault();
					setHighlightedIndex(enabledIndexes[enabledIndexes.length - 1]);
					break;
				case 'Enter':
				case ' ':
					event.preventDefault();
					if (highlightedIndex !== undefined) choose(highlightedIndex);
					break;
				case 'Escape':
					event.preventDefault();
					close();
					break;
				case 'Tab':
					close();
					break;
				default:
					if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
						handleTypeahead(key);
					}
			}
		};

		const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
			if (isOpen) close();
			else open();
			onClick?.(event);
		};

		const borderClasses = isUnderline
			? isError || isEmphasized
				? 'border-b-2 rounded-none'
				: 'border-b rounded-none'
			: isError || isEmphasized
				? 'border-2 rounded-md'
				: 'border rounded-md';

		const borderColorClass = isError ? 'border-border-error' : 'border-border-default';

		// Figma's own trigger box carries no background of its own in any state
		// (outlined or underlined, default/focused/active) — it's border-only,
		// letting whatever it sits on show through. Error is the one exception:
		// a literal bg-background-sunken, confirmed against the design (not
		// inferred, unlike the rest of this map).
		const backgroundClass = disabled
			? 'bg-background-overlay cursor-not-allowed'
			: isError
				? 'bg-background-sunken'
				: 'bg-transparent';

		const fieldClasses = [
			'flex items-center justify-between w-full flex-shrink-0 transition-[background-color,border-color,border-width] duration-200 ease-in-out',
			!disabled &&
				[
					'hover:border-border-strong',
					isUnderline ? 'focus:border-b-2' : 'focus:border-2',
					'focus:border-border-strong',
					'focus:outline-none',
					'cursor-pointer',
				].join(' '),
			fieldSizeClasses[size],
			borderClasses,
			borderColorClass,
			backgroundClass,
			className,
		]
			.filter(Boolean)
			.join(' ');

		const forcedStyle = isEmphasized
			? {
					borderColor: 'var(--nok-color-border-strong)',
					...(isUnderline ? { borderBottomWidth: '2px' } : { borderWidth: '2px' }),
					...style,
				}
			: style;

		// Field icons sit on icon/secondary so they match the placeholder
		// exactly — the design system's own field-icon fix.
		const iconColor = disabled ? 'disabled' : 'secondary';

		return (
			<div ref={containerRef} className='inline-flex flex-col gap-1 w-full'>
				{label && (
					<label
						htmlFor={selectId}
						style={nokTailwindTheme.textStyles[labelStyleKey[size]]}
						className={`${!showLabel ? 'sr-only' : ''} ${
							disabled ? 'text-text-disabled' : 'text-text-primary'
						}`}>
						{label}
						{required && (
							<span className={disabled ? 'text-text-disabled' : 'text-text-error'}>
								{' '}
								*
							</span>
						)}
					</label>
				)}

				<div ref={anchorRef} className='relative w-full'>
					<button
						ref={ref}
						type='button'
						id={selectId}
						disabled={disabled}
						aria-invalid={isError || undefined}
						aria-expanded={isOpen}
						aria-haspopup='listbox'
						aria-controls={menuId}
						aria-activedescendant={
							isOpen && highlightedIndex !== undefined ? optionId(highlightedIndex) : undefined
						}
						className={fieldClasses}
						style={forcedStyle}
						onClick={handleTriggerClick}
						onKeyDown={handleTriggerKeyDown}
						{...props}>
						<span className='inline-flex items-center gap-component-sm overflow-hidden'>
							{icon && <Icon name={icon} size={iconSizeForSelectSize[size]} color={iconColor} />}
							{selectedLabel ? (
								<span
									className='text-left'
									style={{
										...nokTailwindTheme.textStyles[valueStyleKey[size]],
										overflow: 'hidden',
										color: disabled ? 'var(--nok-color-text-disabled)' : 'var(--nok-color-text-primary)',
									}}>
									{renderValue ? renderValue({ label: selectedLabel, value: selectedOption?.props.value }) : selectedLabel}
								</span>
							) : (
								showPlaceholder &&
								placeholder && (
									<span
										className='text-left'
										style={{
											overflow: 'hidden',
											// text-secondary, not -tertiary — matches the design
											// system's own contrast fix (tertiary placeholder text
											// failed 4.5:1).
											...nokTailwindTheme.textStyles[valueStyleKey[size]],
											color: 'var(--nok-color-text-secondary)',
										}}>
										{placeholder}
									</span>
								)
							)}
						</span>
						<Icon
							name='ChevronsUpDown'
							size={iconSizeForSelectSize[size]}
							color={iconColor}
							className='shrink-0'
						/>
					</button>

					{menuContainer &&
						createPortal(
							<div
								ref={menuRef}
								id={menuId}
								role='listbox'
								aria-hidden={!isOpen}
								className={`z-50 flex origin-top flex-col border border-border-default bg-background-surface shadow-md transition-[opacity,transform] duration-200 ease-in-out ${menuAppearanceClasses[variant]} ${
									isOpen
										? 'pointer-events-auto scale-100 opacity-100'
										: 'pointer-events-none scale-95 opacity-0'
								}`}
								style={{
									position: 'fixed',
									top: menuRect?.top ?? 0,
									left: menuRect?.left ?? 0,
									width: menuRect?.width ?? 0,
									maxHeight: maxMenuHeight,
									overflowY: 'auto',
									visibility: menuRect ? 'visible' : 'hidden',
								}}>
								{childrenArray.map((child, index) => {
									const isChildDisabled = child.props.state === 'disabled';

									return cloneElement(child, {
										id: optionId(index),
										variant,
										// Focus stays on the trigger; options are reached with the arrow keys
										tabIndex: -1,
										state: isChildDisabled
											? 'disabled'
											: index === selectedIndex
												? 'selected'
												: index === highlightedIndex
													? 'hovered'
													: 'default',
										onMouseDown: (event: ReactMouseEvent<HTMLDivElement>) => {
											child.props.onMouseDown?.(event);
											event.preventDefault();
										},
										onMouseEnter: (event: ReactMouseEvent<HTMLDivElement>) => {
											child.props.onMouseEnter?.(event);
											if (!isChildDisabled) setHighlightedIndex(index);
										},
										onClick: (event: ReactMouseEvent<HTMLDivElement>) => {
											child.props.onClick?.(event);
											choose(index);
										},
									});
								})}
							</div>,
							menuContainer,
						)}
				</div>

				{belowSlot === 'helperText' && helperText && (
					<span
						style={nokTailwindTheme.textStyles[helperStyleKey[size]]}
						className='text-text-primary'>
						{helperText}
					</span>
				)}

				{belowSlot === 'error' && errorText && (
					<span
						style={nokTailwindTheme.textStyles[helperStyleKey[size]]}
						className='text-text-error'>
						{errorText}
					</span>
				)}
			</div>
		);
	},
);

Select.displayName = 'Select';
