import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select, SelectProps } from './select.js';
import { Option } from '../option/option.js';
import * as icons from '../icons/generated/index.js';

const iconNames = Object.keys(icons);

interface SelectStoryProps extends SelectProps {
	theme?: 'light' | 'dark';
}

const SelectWithTheme = ({ theme = 'light', ...props }: SelectStoryProps) => (
	<div
		data-theme={theme === 'dark' ? 'dark' : undefined}
		style={{
			// The outlined trigger has no fill of its own — on background-surface
			// (its own default fill color) the border-only box nearly disappears.
			// canvas is the more realistic context it actually sits on.
			background: 'var(--nok-color-background-canvas)',
			width: '100%',
			padding: '2rem',
		}}>
		<Select {...props}>
			<Option label='Option one' />
			<Option label='Option two' />
			<Option label='Option three' />
		</Select>
	</div>
);

const meta = {
	title: 'Components/Input & control/Select/Select',
	component: SelectWithTheme,
	tags: ['autodocs'],
	parameters: { docs: { description: { component: `Choose one option from a known list.\n\n> Under five options, use radio. Over twenty, pair it with search.` } } },
	argTypes: {
		variant: {
			control: 'select',
			options: ['outlined', 'underlined'],
		},
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg'],
		},
		state: {
			control: 'select',
			options: ['default', 'focused', 'active'],
		},
		belowSlot: {
			control: 'select',
			options: ['none', 'helperText', 'error'],
		},
		helperText: {
			control: 'text',
		},
		errorText: {
			control: 'text',
		},
		label: {
			control: 'text',
		},
		showLabel: {
			control: 'boolean',
		},
		required: {
			control: 'boolean',
		},
		placeholder: {
			control: 'text',
		},
		showPlaceholder: {
			control: 'boolean',
		},
		icon: {
			control: 'select',
			options: [undefined, ...iconNames],
		},
		disabled: {
			control: 'boolean',
		},
		theme: {
			name: 'Theme',
			control: 'select',
			options: ['light', 'dark'],
		},
	},
	args: {
		variant: 'outlined',
		size: 'sm',
		state: 'default',
		belowSlot: 'none',
		helperText: 'Helper text',
		errorText: 'Error text',
		label: 'Label',
		showLabel: true,
		required: false,
		placeholder: 'Select an option...',
		showPlaceholder: true,
		disabled: false,
		theme: 'light',
	},
} satisfies Meta<typeof SelectWithTheme>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const CITIES = ['Abuja', 'Accra', 'Benin City', 'Calabar', 'Enugu', 'Ibadan', 'Jos', 'Kaduna', 'Kano', 'Lagos Island', 'Lagos Mainland', 'Owerri', 'Port Harcourt', 'Uyo'];

/**
 * Selected by value, with a list long enough to scroll. Focus the trigger and use the arrow keys,
 * Home/End, Enter, Escape, or type a city's first letters.
 */
export const ValueAndKeyboard: Story = {
	args: { label: 'City', placeholder: 'Choose a city', defaultValue: 'lagos-island' },
	render: ({ theme = 'light', ...props }) => (
		<div
			data-theme={theme === 'dark' ? 'dark' : undefined}
			style={{ background: 'var(--nok-color-background-canvas)', width: '100%', padding: '2rem' }}>
			<Select {...props}>
				{CITIES.map((city) => (
					<Option key={city} label={city} value={city.toLowerCase().replace(/ /g, '-')} />
				))}
			</Select>
		</div>
	),
};

const ROLES = [
	{ value: 'owner', label: 'Owner' },
	{ value: 'admin', label: 'Admin' },
	{ value: 'finance', label: 'Finance' },
	{ value: 'support', label: 'Support' },
];

/**
 * Inside a centred, translated dialog that clips its content, as modal libraries render one.
 * The menu portals into the dialog, so it stays clickable and scrollable under a focus trap.
 */
export const InDialog: Story = {
	args: { label: 'Role', placeholder: 'Choose a role' },
	render: ({ theme = 'light', ...props }) => (
		<div
			data-theme={theme === 'dark' ? 'dark' : undefined}
			style={{ position: 'relative', height: 360, width: '100%', background: 'var(--nok-color-background-canvas)' }}>
			<div
				role='dialog'
				aria-label='Invite member'
				style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					translate: '-50% -50%',
					width: 360,
					padding: 24,
					overflow: 'hidden',
					borderRadius: 12,
					background: 'var(--nok-color-background-surface)',
					boxShadow: '0 8px 32px rgb(0 0 0 / 0.16)',
				}}>
				<Select {...props}>
					{ROLES.map((role) => (
						<Option key={role.value} {...role} />
					))}
				</Select>
			</div>
		</div>
	),
};

/** renderValue decorates the selected value in the trigger without changing the option labels. */
export const RenderValue: Story = {
	args: { label: 'Period', defaultValue: '30d', renderValue: ({ label }) => `Showing: ${label}` },
	render: (props) => (
		<Select {...props}>
			<Option value='7d' label='Last 7 days' />
			<Option value='30d' label='Last 30 days' />
			<Option value='90d' label='Last 90 days' />
		</Select>
	),
};

/** aria-invalid from a form library shows the error border without a below-slot message. */
export const AriaInvalid: Story = {
	args: { label: 'Event type', placeholder: 'Select type', 'aria-invalid': true },
	render: (props) => (
		<Select {...props}>
			<Option value='paid' label='Paid event' />
			<Option value='free' label='Free event' />
		</Select>
	),
};
