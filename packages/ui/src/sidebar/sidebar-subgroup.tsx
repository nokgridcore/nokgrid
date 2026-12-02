'use client';

import { Children, ReactElement, ReactNode, cloneElement, forwardRef, isValidElement, useState } from 'react';
import { IconName } from '../icons/Icon.js';
import { MenuItem, MenuItemProps } from '../menu/menu-item.js';

export interface SidebarSubgroupProps
	extends Pick<MenuItemProps, 'style' | 'className' | 'showLabel' | 'showTrailingIcon' | 'showTrailingLabel' | 'showBadge'> {
	icon?: IconName;
	label: string;
	/** Highlights the trigger while the group is closed, e.g. when it holds the current page. */
	active?: boolean;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	/** Nested MenuItems. They get `nested`, `size="sm"` and full width. */
	children?: ReactNode;
}

/**
 * A MenuItem that expands to show nested items. Inside a collapsed SidebarGroup
 * only the trigger's icon shows; clicking it calls onOpenChange so the app can
 * expand the sidebar or navigate.
 */
export const SidebarSubgroup = forwardRef<HTMLDivElement, SidebarSubgroupProps>(
	(
		{
			icon,
			label,
			active = false,
			open: controlledOpen,
			defaultOpen = false,
			onOpenChange,
			children,
			className,
			style,
			showLabel = true,
		},
		ref,
	) => {
		const [internalOpen, setInternalOpen] = useState(defaultOpen);
		const open = controlledOpen ?? internalOpen;
		const collapsed = showLabel === false;

		const toggle = () => {
			const next = !open;
			if (controlledOpen === undefined) setInternalOpen(next);
			onOpenChange?.(next);
		};

		const items = Children.map(children, (child) =>
			isValidElement<MenuItemProps>(child) ?
				cloneElement(child as ReactElement<MenuItemProps>, {
					nested: true,
					size: child.props.size ?? 'sm',
					style: { width: '100%', ...child.props.style },
				})
			:	child,
		);

		return (
			<div ref={ref} className='flex flex-col' style={{ gap: 'var(--nok-spacing-component-xs, 4px)', width: style?.width }}>
				<MenuItem
					role='button'
					size='md'
					state={active && (!open || collapsed) ? 'active' : 'default'}
					showLeadingIcon={!!icon}
					icon={icon}
					showLabel={!collapsed}
					label={label}
					aria-label={collapsed ? label : undefined}
					showTrailingIcon={!collapsed}
					trailingIcon='ChevronRight'
					aria-expanded={collapsed ? undefined : open}
					className={[
						'[&>svg:last-child]:transition-transform [&>svg:last-child]:duration-200 [&>svg:last-child]:ease-out motion-reduce:[&>svg:last-child]:transition-none',
						open && !collapsed && '[&>svg:last-child]:rotate-90',
						className,
					]
						.filter(Boolean)
						.join(' ')}
					style={style}
					onClick={toggle}
					onKeyDown={(event) => {
						if (event.key === 'Enter' || event.key === ' ') {
							event.preventDefault();
							toggle();
						}
					}}
				/>
				{!collapsed && (
					<div
						className='grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none'
						style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}
						inert={!open}
						aria-hidden={!open}>
						<div className='flex min-h-0 flex-col overflow-hidden' style={{ gap: 'var(--nok-spacing-component-xs, 4px)' }}>
							{items}
						</div>
					</div>
				)}
			</div>
		);
	},
);

SidebarSubgroup.displayName = 'SidebarSubgroup';
