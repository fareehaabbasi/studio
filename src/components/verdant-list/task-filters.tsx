import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TaskFiltersProps = {
  currentFilter: string;
  onFilterChange: (filter: string) => void;
};

export function TaskFilters({
  currentFilter,
  onFilterChange,
}: TaskFiltersProps) {
  return (
    <Tabs value={currentFilter} onValueChange={onFilterChange}>
      <TabsList>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="pending">Pending</TabsTrigger>
        <TabsTrigger value="completed">Completed</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
