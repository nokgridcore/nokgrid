import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar, CalendarProps } from './calendar.js';

interface CalendarStoryProps extends CalendarProps {
	theme?: 'light' | 'dark';
}

const CalendarWithTheme = ({ theme = 'light', ...props }: CalendarStoryProps) => (
	<div
		data-theme={theme === 'dark' ? 'dark' : undefined}
		style={{ background: 'var(--nok-color-background-canvas)', padding: '2rem' }}>
		<Calendar {...props} />
	</div>
);

const meta = {
	title: 'Components/Input & control/Calendar/Calendar',
	component: CalendarWithTheme,
	tags: ['autodocs'],
	parameters: { docs: { description: { component: `A month grid for picking a single date or a range.` } } },
	argTypes: {
		selection: { control: 'select', options: ['single', 'range'] },
		firstDay: { control: 'select', options: ['monday', 'sunday'] },
		showMonthSelector: { control: 'boolean' },
		theme: { name: 'Theme', control: 'select', options: ['light', 'dark'] },
	},
	args: {
		selection: 'single',
		firstDay: 'monday',
		showMonthSelector: true,
		theme: 'light',
	},
	render: (args) => <CalendarWithTheme {...args} />,
} satisfies Meta<typeof CalendarWithTheme>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Range: Story = {
	args: { selection: 'range' },
};

export const SundayStart: Story = {
	args: { firstDay: 'sunday' },
};

const inDays = (days: number) => {
	const d = new Date();
	d.setDate(d.getDate() + days);
	return d;
};

export const NoInitialSelection: Story = {
	args: { defaultValue: null },
};

export const FutureDatesOnly: Story = {
	args: { minDate: new Date(), maxDate: inDays(60) },
};

export const WeekdaysOnly: Story = {
	args: { isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6 },
};

export const PresetRange: Story = {
	args: { selection: 'range', defaultRangeValue: [inDays(2), inDays(6)] },
};
