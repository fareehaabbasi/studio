import { VerdantLogo } from "@/components/verdant-list/logo";

export function AppHeader() {
  return (
    <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center gap-2">
          <VerdantLogo className="h-6 w-6" />
          <h1 className="text-xl font-bold tracking-tight font-headline">VerdantList</h1>
        </div>
      </div>
    </header>
  );
}
