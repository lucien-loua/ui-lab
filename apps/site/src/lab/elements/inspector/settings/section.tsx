import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";

const Section = ({
  value,
  title,
  active,
  children,
}: {
  value: string;
  title: string;
  active: number;
  children: React.ReactNode;
}) => (
  <AccordionItem value={value} className="last:border-b">
    <AccordionHeader>
      <AccordionTrigger variant="section">
        <span className="flex-1">{title}</span>
        {active > 0 && (
          <span className="bg-primary px-1 text-primary-foreground tabular-nums">
            {active}
            <span className="sr-only"> active</span>
          </span>
        )}
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>{children}</AccordionPanel>
  </AccordionItem>
);

export { Section };
