// 'use server'

/**
 * @fileOverview AI-powered task prioritization flow.
 *
 * This file defines a Genkit flow that takes a list of tasks with deadlines and descriptions,
 * and suggests an optimal order based on urgency and importance.
 *
 * - smartTaskPrioritization - The main function to trigger the flow.
 * - SmartTaskPrioritizationInput - The input type for the flow.
 * - SmartTaskPrioritizationOutput - The output type for the flow, representing the prioritized task list.
 */

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the schema for a single task
const TaskSchema = z.object({
  id: z.string().describe('Unique identifier for the task'),
  title: z.string().describe('Title of the task'),
  description: z.string().optional().describe('Optional description of the task'),
  dueDate: z.string().optional().describe('Due date of the task in ISO format (YYYY-MM-DD)'),
  isComplete: z.boolean().default(false).describe('Whether the task is complete'),
});

// Define the input schema for the smart task prioritization flow
const SmartTaskPrioritizationInputSchema = z.object({
  tasks: z.array(TaskSchema).describe('Array of tasks to prioritize'),
});
export type SmartTaskPrioritizationInput = z.infer<typeof SmartTaskPrioritizationInputSchema>;

// Define the output schema for the smart task prioritization flow
const SmartTaskPrioritizationOutputSchema = z.array(TaskSchema.extend({
  priority: z.number().describe('Suggested priority of the task (lower number = higher priority)'),
  reason: z.string().describe('Reasoning for the assigned priority')
}));
export type SmartTaskPrioritizationOutput = z.infer<typeof SmartTaskPrioritizationOutputSchema>;

// Exported function to trigger the flow
export async function smartTaskPrioritization(input: SmartTaskPrioritizationInput): Promise<SmartTaskPrioritizationOutput> {
  return smartTaskPrioritizationFlow(input);
}

// Define the prompt
const smartTaskPrioritizationPrompt = ai.definePrompt({
  name: 'smartTaskPrioritizationPrompt',
  input: {schema: SmartTaskPrioritizationInputSchema},
  output: {schema: SmartTaskPrioritizationOutputSchema},
  prompt: `You are an AI assistant designed to prioritize a list of tasks based on their deadlines and descriptions.

  Analyze the following tasks and assign a priority to each task, along with a brief reason for the assigned priority.  The priority should be a number, where lower numbers indicate higher priority.  Take into account both the due date and the task description to determine the most important tasks.

  Tasks:
  {{#each tasks}}
  - ID: {{this.id}}
    Title: {{this.title}}
    Description: {{this.description}}
    Due Date: {{this.dueDate}}
    Complete: {{this.isComplete}}
  {{/each}}

  Prioritized Tasks (JSON format):
  `,
});

// Define the flow
const smartTaskPrioritizationFlow = ai.defineFlow(
  {
    name: 'smartTaskPrioritizationFlow',
    inputSchema: SmartTaskPrioritizationInputSchema,
    outputSchema: SmartTaskPrioritizationOutputSchema,
  },
  async input => {
    const {output} = await smartTaskPrioritizationPrompt(input);
    return output!;
  }
);
