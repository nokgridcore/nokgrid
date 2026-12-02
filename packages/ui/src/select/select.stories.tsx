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
