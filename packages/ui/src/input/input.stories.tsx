import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input, InputProps } from './input.js';
import * as icons from '../icons/generated/index.js';

const iconNames = Object.keys(icons);

interface InputStoryProps extends InputProps {
	theme?: 'light' | 'dark';
}

const InputWithTheme = ({ theme = 'light', ...props }: InputStoryProps) => (
	<div
		data-theme={theme === 'dark' ? 'dark' : undefined}
		style={{
			background: 'var(--nok-color-background-surface)',
			width: '100%',
			padding: '2rem',
		}}>
		<Input {...props} />
	</div>
);

const meta = {
	title: 'Components/Input & control/Input/Text',
	component: InputWithTheme,
	tags: ['autodocs'],
	parameters: { docs: { description: { component: `A single-line field for short freeform text.\n\n> Always give it a label. A placeholder is an example, not a label.` } } },
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'underline'],
		},
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg'],
		},
		state: {
			control: 'select',
			options: ['default', 'hovered', 'focused', 'disabled', 'error', 'readonly'],
		},
		showBg: {
			control: 'boolean',
		},
		label: {
			control: 'text',
		},
		hideLabel: {
			control: 'boolean',
		},
		required: {
			control: 'boolean',
		},
		placeholder: {
			control: 'text',
		},
		helperText: {
			control: 'text',
		},
		hideHelperText: {
			control: 'boolean',
		},
		leadingIcon: {
			control: 'select',
			options: [undefined, ...iconNames],
		},
		trailingIcon: {
			control: 'select',
			options: [undefined, ...iconNames],
		},
		theme: {
			name: 'Theme',
			control: 'select',
			options: ['light', 'dark'],
		},
	},
	args: {
		variant: 'default',
		size: 'sm',
		state: 'default',
		label: 'Label',
		hideLabel: false,
		required: false,
		placeholder: 'Placeholder text...',
		helperText: 'Helper text',
		hideHelperText: false,
		theme: 'light',
	},
} satisfies Meta<typeof InputWithTheme>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Password: Story = {
	args: { label: 'Password', type: 'password', revealable: true, placeholder: 'Enter your password', helperText: undefined },
};

export const ClickableTrailingIcon: Story = {
	args: {
		label: 'Invite link',
		defaultValue: 'https://crowdsync.ng/invite/4f9a',
		trailingIcon: 'Copy',
		trailingIconLabel: 'Copy link',
		onTrailingIconClick: () => {},
		helperText: undefined,
	},
};
