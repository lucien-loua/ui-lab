import { FileIcon } from "@phosphor-icons/react";
import { Demo } from "@/components/showcase/demo";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/ui/carousel";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ImageCropper,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
} from "@/components/ui/image-cropper";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/navigation-menu";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/ui/progress";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree";
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallRow,
  WaterfallRowHeader,
} from "@/components/ui/waterfall";

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><defs><linearGradient id="g"><stop stop-color="#0ea5e9"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="600" height="300" fill="url(#g)"/><circle cx="300" cy="150" r="80" fill="#fff"/></svg>',
)}`;

const requests = [
  { value: "document", label: "/", start: 0, duration: 182 },
  { value: "styles", label: "app.css", start: 190, duration: 96 },
  { value: "script", label: "app.js", start: 192, duration: 410 },
];

function DisplayDemos() {
  return (
    <>
      <Demo name="Accordion">
        <Accordion defaultValue={["shipping"]} className="max-w-sm">
          {["shipping", "returns", "support"].map((value) => (
            <AccordionItem key={value} value={value}>
              <AccordionHeader>
                <AccordionTrigger className="capitalize">{value}</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>Details about {value} for your order.</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </Demo>
      <Demo name="Collapsible">
        <Collapsible className="w-full max-w-xs">
          <CollapsibleTrigger>Order #4189</CollapsibleTrigger>
          <CollapsiblePanel>Linen shirt, canvas tote and wool socks.</CollapsiblePanel>
        </Collapsible>
      </Demo>
      <Demo name="Tabs">
        <Tabs defaultValue="account" className="w-full max-w-xs">
          <TabsList aria-label="Settings">
            <TabsIndicator />
            <TabsTab value="account">Account</TabsTab>
            <TabsTab value="password">Password</TabsTab>
          </TabsList>
          <TabsPanel value="account">Manage your profile.</TabsPanel>
          <TabsPanel value="password">Choose a new password.</TabsPanel>
        </Tabs>
      </Demo>
      <Demo name="Navigation Menu">
        <NavigationMenu aria-label="Example">
          <NavigationMenuList>
            {["Products", "Resources"].map((label) => (
              <NavigationMenuItem key={label} value={label}>
                <NavigationMenuTrigger>{label}</NavigationMenuTrigger>
                <NavigationMenuContent className="w-56">
                  <NavigationMenuLink href="#navigation-menu">Introduction</NavigationMenuLink>
                  <NavigationMenuLink href="#navigation-menu">Installation</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
          <NavigationMenuViewport sideOffset={8} />
        </NavigationMenu>
      </Demo>
      <Demo name="Pagination">
        <Pagination aria-label="Pagination" pageCount={10}>
          <PaginationList>
            {({ items }) => (
              <>
                <PaginationItem>
                  <PaginationPrevious aria-label="Previous page" />
                </PaginationItem>
                {items.map((item) => (
                  <PaginationItem key={item}>
                    {typeof item === "number" ? (
                      <PaginationLink page={item} />
                    ) : (
                      <PaginationEllipsis>…</PaginationEllipsis>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext aria-label="Next page" />
                </PaginationItem>
              </>
            )}
          </PaginationList>
        </Pagination>
      </Demo>
      <Demo name="Avatar">
        <div className="flex gap-2">
          <Avatar>
            <AvatarImage src={picture} alt="Hollis Grant" />
            <AvatarFallback>HG</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>IM</AvatarFallback>
          </Avatar>
        </div>
      </Demo>
      <Demo name="Separator">
        <div className="flex w-full max-w-xs flex-col gap-3 text-sm">
          <p>Hollis Grant</p>
          <Separator />
          <div className="flex h-5 gap-3">
            <span>Docs</span>
            <Separator orientation="vertical" />
            <span>Source</span>
          </div>
        </div>
      </Demo>
      <Demo name="Progress">
        <Progress value={60} className="max-w-xs">
          <ProgressLabel>Exporting video</ProgressLabel>
          <ProgressValue />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      </Demo>
      <Demo name="Meter">
        <Meter value={68} className="max-w-xs">
          <MeterLabel>Storage used</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </Demo>
      <Demo name="Carousel">
        <Carousel aria-label="Featured" className="max-w-sm flex-nowrap">
          <CarouselPrevious aria-label="Previous slide" />
          <CarouselViewport>
            <CarouselContent>
              {[1, 2, 3].map((slide) => (
                <CarouselItem key={slide}>
                  <div className="flex h-24 items-center justify-center rounded-lg bg-muted text-2xl">
                    {slide}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <CarouselNext aria-label="Next slide" />
        </Carousel>
      </Demo>
      <Demo name="Scroll Area">
        <ScrollArea className="h-40 w-48 rounded-lg border">
          <ScrollAreaViewport role="region" aria-label="Tags">
            <ScrollAreaContent className="p-3 text-sm">
              {Array.from({ length: 30 }, (_, index) => (
                <p key={index}>v1.2.0-beta.{30 - index}</p>
              ))}
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar>
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollArea>
      </Demo>
      <Demo name="Resizable">
        <div className="h-40 w-full">
          <Resizable>
            <ResizablePanel defaultSize={35} minSize={20} className="p-3 text-sm">
              Files
            </ResizablePanel>
            <ResizableHandle aria-label="Resize files" />
            <ResizablePanel defaultSize={65} minSize={40}>
              <Resizable orientation="vertical" className="rounded-none border-0">
                <ResizablePanel defaultSize={60} minSize={30} className="p-3 text-sm">
                  Editor
                </ResizablePanel>
                <ResizableHandle aria-label="Resize editor" />
                <ResizablePanel defaultSize={40} minSize={30} className="p-3 text-sm">
                  Terminal
                </ResizablePanel>
              </Resizable>
            </ResizablePanel>
          </Resizable>
        </div>
      </Demo>
      <Demo name="Tree">
        <Tree aria-label="Files" defaultExpanded={["app"]} defaultValue="page" className="max-w-xs">
          <TreeItem value="app">
            <TreeItemLabel>
              <TreeItemIndicator />
              app
            </TreeItemLabel>
            <TreeGroup>
              {["layout", "page"].map((name) => (
                <TreeItem key={name} value={name}>
                  <TreeItemLabel>
                    <FileIcon aria-hidden />
                    {name}.tsx
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
          <TreeItem value="readme">
            <TreeItemLabel>
              <FileIcon aria-hidden />
              README.md
            </TreeItemLabel>
          </TreeItem>
        </Tree>
      </Demo>
      <Demo name="Timeline">
        <Timeline aria-label="Activity" className="w-full max-w-xs">
          {["Deployed", "Checks passed", "Merged"].map((title) => (
            <TimelineItem key={title}>
              <TimelineMarker />
              <TimelineConnector />
              <TimelineTitle>{title}</TimelineTitle>
              <TimelineTime dateTime="2026-11-10T14:32">Today</TimelineTime>
              <TimelineDescription>Version 2.4.1</TimelineDescription>
            </TimelineItem>
          ))}
        </Timeline>
      </Demo>
      <Demo name="Image Cropper">
        <ImageCropper aria-label="Cover photo" src={picture} aspectRatio={2} className="max-w-sm">
          <ImageCropperViewport className="h-52">
            <ImageCropperImage alt="Cover" />
            <ImageCropperSelection />
            <ImageCropperHandle position="nw" />
            <ImageCropperHandle position="se" />
          </ImageCropperViewport>
        </ImageCropper>
      </Demo>
      <Demo name="Waterfall">
        <Waterfall aria-label="Network requests" items={requests}>
          <WaterfallHeaderRow>
            <WaterfallColumnHeader>Name</WaterfallColumnHeader>
            <WaterfallColumnHeader>Size</WaterfallColumnHeader>
            <WaterfallColumnHeader aria-label="Timeline">
              <WaterfallAxis maxTicks={4} />
            </WaterfallColumnHeader>
          </WaterfallHeaderRow>
          {requests.map((request) => (
            <WaterfallRow key={request.value} value={request.value}>
              <WaterfallRowHeader>{request.label}</WaterfallRowHeader>
              <WaterfallCell>8 kB</WaterfallCell>
              <WaterfallBar />
            </WaterfallRow>
          ))}
        </Waterfall>
      </Demo>
    </>
  );
}

export { DisplayDemos };
