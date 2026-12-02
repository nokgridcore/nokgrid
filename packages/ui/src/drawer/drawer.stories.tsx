import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Drawer } from './drawer.js';
import { Button } from '../button/button.js';
import { Sidebar } from '../sidebar/sidebar.js';
import { SidebarHeader } from '../sidebar/sidebar-header.js';
import { SidebarContent } from '../sidebar/sidebar-content.js';
import { SidebarGroup } from '../sidebar/sidebar-group.js';
import { MenuItem } from '../menu/menu-item.js';
import { Icon } from '../icons/Icon.js';

const meta = {
	title: 'Components/Surfaces/Drawer',
	component: Drawer,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component: 'A panel that slides in over a backdrop. Traps focus, closes on Escape or a backdrop click, and locks page scroll.',
			},
		},
	},
	args: { open: false, onOpenChange: () => {}, side: 'start', width: '288px', dismissible: true },
	render: function Render(args) {
		const [open, setOpen] = useState(false);

		return (
			<>
				<Button onClick={() => setOpen(true)}>Open menu</Button>
				<Drawer {...args} open={open} onOpenChange={setOpen} aria-label='Menu'>
					<Sidebar showBorder={false} style={{ width: '100%' }}>
						<SidebarHeader
							logo='LayoutGrid'
							title='My dashboard'
							subtext='Enterprise'
							trailing={
								<button type='button' aria-label='Close menu' onClick={() => setOpen(false)}>
									<Icon name='X' size='sm' />
								</button>
							}
						/>
						<SidebarContent>
							<SidebarGroup>
								<MenuItem size='md' href='#' showLeadingIcon icon='LayoutDashboard' showLabel label='Dashboard' state='active' />
								<MenuItem size='md' href='#' showLeadingIcon icon='Users' showLabel label='Team' />
								<MenuItem size='md' href='#' showLeadingIcon icon='Settings' showLabel label='Settings' />
							</SidebarGroup>
						</SidebarContent>
					</Sidebar>
				</Drawer>
			</>
		);
	},
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Start: Story = {};
export const End: Story = { args: { side: 'end' } };
