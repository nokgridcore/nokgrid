import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SidebarSubgroup } from './sidebar-subgroup.js';
import { SidebarGroup } from './sidebar-group.js';
import { MenuItem } from '../menu/menu-item.js';

const meta = {
	title: 'Components/Navigation/Sidebar/SidebarSubgroup',
	component: SidebarSubgroup,
	tags: ['autodocs'],
	parameters: { docs: { description: { component: 'A sidebar item that expands to show nested items.' } } },
	args: { icon: 'Wallet', label: 'Finance', defaultOpen: true },
	render: function Render(args) {
		const [active, setActive] = useState('Payout requests');
		const items = ['Payout requests', 'Bank change requests'];

		return (
			<div style={{ width: '240px', background: 'var(--nok-color-background-surface)', padding: '8px' }}>
				<SidebarGroup>
					<MenuItem size='md' showLeadingIcon icon='LayoutDashboard' showLabel label='Dashboard' />
					<SidebarSubgroup {...args} active={items.includes(active)}>
						{items.map((label) => (
							<MenuItem
								key={label}
								showLabel
								label={label}
								state={label === active ? 'active' : 'default'}
								onClick={() => setActive(label)}
							/>
						))}
					</SidebarSubgroup>
				</SidebarGroup>
			</div>
		);
	},
} satisfies Meta<typeof SidebarSubgroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
