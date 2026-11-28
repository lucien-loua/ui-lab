import { Link, createFileRoute } from "@tanstack/react-router";
import { ActionDemos } from "@/components/showcase/actions";
import { DisplayDemos } from "@/components/showcase/display";
import { FormDemos } from "@/components/showcase/forms";
import { OverlayDemos } from "@/components/showcase/overlays";
import { PickerDemos } from "@/components/showcase/pickers";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

export const Route = createFileRoute("/components")({ component: Components });

const groups = [
  { title: "Actions", Demos: ActionDemos },
  { title: "Forms", Demos: FormDemos },
  { title: "Pickers", Demos: PickerDemos },
  { title: "Overlays", Demos: OverlayDemos },
  { title: "Display and navigation", Demos: DisplayDemos },
];

function Components() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10">
      <header className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
            {site.name}
          </Link>
          <h1 className="text-2xl font-semibold">Components</h1>
        </div>
        <ThemeToggle />
      </header>
      {groups.map(({ title, Demos }) => (
        <div key={title} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>section]:min-w-0">
            <Demos />
          </div>
        </div>
      ))}
    </main>
  );
}
