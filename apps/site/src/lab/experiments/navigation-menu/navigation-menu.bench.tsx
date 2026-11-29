import { useState } from "react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/navigation-menu";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const sections = [
  {
    value: "products",
    label: "Products",
    links: [
      { label: "Analytics", href: "#analytics" },
      { label: "Billing", href: "#billing" },
    ],
  },
  {
    value: "resources",
    label: "Resources",
    links: [
      { label: "Guides", href: "#guides" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
];

const NavigationMenuBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [open, setOpen] = useState<string | null>(null);
  const [page, setPage] = useState({ label: "Home", href: "" });
  // The bench stays on the lab: a link only says which page it would load.
  const visit = (link: { label: string; href: string }) => ({
    href: link.href,
    current: page.href === link.href,
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      setPage(link);
    },
  });
  return (
    <div className="flex max-w-full flex-col items-center gap-4 in-data-sized:w-full">
      <NavigationMenu
        aria-label="Main"
        value={open}
        onValueChange={(next, details) => {
          if (onChange(details)) {
            setOpen(next);
          }
        }}
        orientation={settings.vertical ? "vertical" : "horizontal"}
        openOnHover={!settings.clickOnly}
        data-agent-confirm={confirm}
      >
        <NavigationMenuList>
          {sections.map((section) => (
            <NavigationMenuItem key={section.value} value={section.value}>
              <NavigationMenuTrigger>{section.label}</NavigationMenuTrigger>
              <NavigationMenuContent className="w-48">
                {section.links.map((link) => (
                  <NavigationMenuLink key={link.href} {...visit(link)}>
                    {link.label}
                  </NavigationMenuLink>
                ))}
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
          <NavigationMenuItem value="enterprise">
            <NavigationMenuTrigger disabled>Enterprise</NavigationMenuTrigger>
            <NavigationMenuContent className="w-48">
              <NavigationMenuLink {...visit({ label: "Single sign-on", href: "#sso" })}>
                Single sign-on
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              className="h-8 px-2.5 font-medium"
              {...visit({ label: "Pricing", href: "#pricing" })}
            >
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport sideOffset={8} />
      </NavigationMenu>
      <Result label="Page" value={page.label} className="w-72 max-w-full" />
    </div>
  );
};

export { NavigationMenuBench };
