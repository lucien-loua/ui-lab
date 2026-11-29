import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const navigationMenuCode = (settings: Settings) => {
  const root = [
    'aria-label="Main"',
    settings.vertical && 'orientation="vertical"',
    settings.clickOnly && "openOnHover={false}",
    settings.confirm && 'data-agent-confirm="Leaves this page"',
    settings.secret && "data-agent-secret",
    settings.rtl && 'dir="rtl"',
  ].filter(Boolean);

  return `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/navigation-menu";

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

const visit = (link: { href: string }) => ({
  href: link.href,
  current: window.location.hash === link.href,
});

function Header() {
  return (
    <NavigationMenu
${indent(root.join("\n"), 6)}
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
  );
}

export { Header };
`;
};

export { navigationMenuCode };
