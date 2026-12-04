import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextArea, TextAreaProps } from './textarea.js';

interface TextAreaStoryProps extends TextAreaProps {
	theme?: 'light' | 'dark';
}

const TextAreaWithTheme = ({ theme = 'light', ...props }: TextAreaStoryProps) => (
	<div
		data-theme={theme === 'dark' ? 'dark' : undefined}
		style={{
			background: 'var(--nok-color-background-surface)',
			width: '100%',
			padding: '2rem',
		}}>
		<TextArea {...props} />
	</div>
);

const meta = {
	title: 'Components/Input & control/Input/Textarea',
	component: TextAreaWithTheme,
	tags: ['autodocs'],
	parameters: { docs: { description: { component: `A multi-line field for longer text, such as notes.\n\n> Size the box to the answer you expect.` } } },
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'underline'],
		},
		state: {
			control: 'select',
			options: ['default', 'hovered', 'focused', 'disabled', 'error', 'readonly'],
		},
		showBg: {
			control: 'boolean',
		},
		showResize: {
			control: 'boolean',
		},
		leadingLabel: {
			control: 'text',
		},
		trailingLabel: {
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
		height: {
			control: 'number',
			description: 'Field height in px (default 84). Starting height when autoGrow is on.',
		},
		autoGrow: {
			control: 'boolean',
			description: 'Grow with the content.',
		},
		theme: {
			name: 'Theme',
			control: 'select',
			options: ['light', 'dark'],
		},
	},
	args: {
		variant: 'default',
		state: 'default',
		showResize: true,
		leadingLabel: 'Label',
		trailingLabel: '120/200',
		hideLabel: false,
		required: false,
		placeholder: 'Placeholder text...',
		helperText: 'Helper text',
		hideHelperText: false,
		theme: 'light',
	},
} satisfies Meta<typeof TextAreaWithTheme>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Taller field for longer answers, such as an event description. */
export const CustomHeight: Story = {
	args: { height: 160, trailingLabel: undefined, placeholder: 'Describe the event...' },
};

/** Grows as the person types, starting from the default height. */
export const AutoGrow: Story = {
	args: {
		autoGrow: true,
		trailingLabel: undefined,
		helperText: 'Keeps growing as you type',
		defaultValue:
			'A note for the team.\nIt grows line by line\ninstead of scrolling\ninside a fixed box.',
	},
};
