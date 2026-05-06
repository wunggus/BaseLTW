declare namespace TaskManager {
	export type TStatus = 'todo' | 'in_progress' | 'done';
	export type TPriority = 'high' | 'medium' | 'low';

	export interface ITask {
		id: string;
		name: string;
		description: string;
		deadline: string; // ISO date string
		priority: TPriority;
		status: TStatus;
		tags: string[];
		createdAt: string;
		updatedAt: string;
	}

	export interface IColumn {
		id: TStatus;
		title: string;
		taskIds: string[];
	}
}
