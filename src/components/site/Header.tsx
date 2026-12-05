import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderSearch } from "./HeaderSearch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // The homepage owns its own search affordance (the hero LocationPrompt).
  // Show the compact header search on every other route.
  const showSearch = pathname !== "/";

  return (
    <header className="site-masthead sticky top-0 z-40 border-b border-masthead-foreground/15 bg-masthead text-masthead-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:gap-6">
        <Link
          to="/"
          search={{}}
          resetScroll
          className="group flex shrink-0 items-center gap-2 sm:gap-3"
          aria-label="Running Events Near Me homepage"
        >
          <img
            src="/favicon.svg?v=r1"
            alt=""
            width={48}
            height={48}
            className="h-10 w-10 shrink-0 sm:h-12 sm:w-12"
          />
          <span className="font-display text-2xl font-bold leading-none max-[360px]:hidden sm:border-r sm:border-masthead-foreground/30 sm:pr-3 sm:text-3xl">
            RENM
          </span>
          <div className="flex flex-col leading-tight">
            <span className="hidden text-sm font-medium sm:block">
              Running Events
              <br />
              Near Me
            </span>
          </div>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-3">
          {showSearch && <HeaderSearch />}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="min-h-11 px-2 text-masthead-foreground hover:bg-masthead-foreground/10 hover:text-masthead-foreground sm:px-3"
              >
                Races
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to="/" search={{}}>
                  Find nearby races
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/running-events-this-weekend">This weekend</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/5k-races">5K races</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/10k-races">10K races</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/half-marathons">Half marathons</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/marathons">Marathons</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/trail-running-events">Trail races</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="min-h-11 px-2 text-masthead-foreground hover:bg-masthead-foreground/10 hover:text-masthead-foreground sm:px-3"
              >
                Community
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link to="/for-runners">For runners</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/for-clubs">For clubs</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/for-organisers">For organisers</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/running-clubs">Running clubs</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/list-your-event">List your event</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Link
            to="/list-your-event"
            className={[
              compactOnMobile ? "hidden sm:inline-flex" : "hidden md:inline-flex",
              "min-h-11 items-center whitespace-nowrap border border-masthead-foreground/40 px-3 py-2 text-sm font-medium text-masthead-foreground hover:bg-masthead-foreground/10 rounded-sm",
            ].join(" ")}
            activeProps={{ className: "text-primary" }}
          >
            List your event
          </Link>
        </nav>
      </div>
    </header>
  );
}
