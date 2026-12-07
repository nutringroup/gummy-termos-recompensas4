import { motion } from "framer-motion";
import {
  Eye, ShieldCheck, FileText, Video, CreditCard, Share2,
  Settings, CheckCircle2, AlertTriangle, XCircle, Calendar,
  Trophy, HelpCircle, Radio, Ban,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useContent } from "@/hooks/useContent";
import { renderText } from "@/lib/render-text";
import type { ContentBlock } from "@/lib/content-types";

const ICONS: Record<string, LucideIcon> = {
  Eye, ShieldCheck, FileText, Video, CreditCard,
  Share2, Settings, AlertTriangle, Calendar,
  Trophy, HelpCircle, Radio, Ban,
};

interface SectionProps {
  number: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  delay?: number;
  hideNumber?: boolean;
}

const Section = ({ number, title, icon: Icon, children, delay = 0, hideNumber }: SectionProps) => (
  <motion.section
    id={`section-${number}`}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.4, delay }}
    className="scroll-mt-24"
  >
    <div className="flex items-center gap-3 mb-4">
      <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent">
        <Icon className="w-4 h-4 text-accent-foreground" />
      </div>
      <h2 className="text-xl font-bold text-foreground">
        {!hideNumber && <span className="text-muted-foreground mr-1">{number}.</span>}
        {title}
      </h2>
    </div>
    <div className="pl-12 space-y-4">{children}</div>
  </motion.section>
);

const ListItem = ({
  children,
  variant = "check",
}: {
  children: ReactNode;
  variant?: "check" | "warning" | "x";
}) => {
  const icons = {
    check: <CheckCircle2 className="w-5 h-5 text-gummy-success flex-shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />,
    x: <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />,
  };
  return (
    <li className="flex gap-3 text-foreground/85 leading-relaxed">
      {icons[variant]}
      <span>{children}</span>
    </li>
  );
};

function renderBlock(block: ContentBlock, idx: number) {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={idx} className="text-foreground/75 leading-relaxed">
          {renderText(block.text)}
        </p>
      );
    case "list":
      return (
        <ul key={idx} className="space-y-3">
          {block.items.map((item, i) => (
            <ListItem key={i} variant={item.variant}>
              {renderText(item.text)}
            </ListItem>
          ))}
        </ul>
      );
    case "note":
      return (
        <div key={idx} className="p-4 rounded-xl bg-accent text-sm text-accent-foreground leading-relaxed">
          {renderText(block.text)}
        </div>
      );
    case "danger-list":
      return (
        <div key={idx} className="p-5 rounded-2xl bg-gummy-danger-bg space-y-3">
          <ul className="space-y-3">
            {block.items.map((item, i) => (
              <ListItem key={i} variant={item.variant}>
                {renderText(item.text)}
              </ListItem>
            ))}
          </ul>
          {block.footer && (
            <p className="text-sm text-destructive font-medium pt-2 border-t border-destructive/10">
              {block.footer}
            </p>
          )}
        </div>
      );
    case "table": {
      // Última coluna em destaque (direita + negrito) só quando é valor curto, tipo "R$ 300".
      const valueCol =
        block.headers.length > 1 &&
        block.rows.every((r) => (r.cells[r.cells.length - 1] ?? "").length <= 24);
      return (
        <div key={idx} className="space-y-2">
          {block.caption && (
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {block.caption}
            </p>
          )}
          <div className="gummy-card-shadow rounded-2xl bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-accent">
                    {block.headers.map((header, i) => (
                      <th
                        key={i}
                        scope="col"
                        className={`px-3 sm:px-4 py-3 font-semibold text-accent-foreground text-[11px] sm:text-xs uppercase tracking-wide ${
                          valueCol && i === block.headers.length - 1
                            ? "text-right"
                            : "text-left"
                        }`}
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, i) => (
                    <tr
                      key={i}
                      className={`border-t border-border ${row.highlight ? "bg-gummy-warm-bg" : ""}`}
                    >
                      {row.cells.map((cell, j) => {
                        const isLast = valueCol && j === row.cells.length - 1;
                        return (
                          <td
                            key={j}
                            className={`px-3 sm:px-4 py-3 tabular-nums ${
                              isLast
                                ? `text-right font-bold whitespace-nowrap ${
                                    row.highlight ? "text-secondary" : "text-primary"
                                  }`
                                : "text-foreground/85"
                            }`}
                          >
                            {renderText(cell)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {block.footnote && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {renderText(block.footnote)}
            </p>
          )}
        </div>
      );
    }
    case "faq":
      return (
        <Accordion key={idx} type="single" collapsible className="w-full">
          {block.items.map((item, i) => (
            <AccordionItem key={i} value={`faq-${idx}-${i}`}>
              <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline gap-4">
                <span>
                  <span className="text-muted-foreground/60 font-mono mr-2">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="text-foreground/75 leading-relaxed pl-8 pr-4">
                {renderText(item.answer)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      );
    default:
      return null;
  }
}

const CampaignSections = () => {
  const { sections } = useContent();
  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-12">
      {sections.map((section, i) => {
        const Icon = ICONS[section.icon] ?? Eye;
        return (
          <Section
            key={section.number}
            number={section.number}
            title={section.title}
            icon={Icon}
            delay={i * 0.05}
            hideNumber={section.hideNumber}
          >
            {section.blocks.map((block, blockIdx) => renderBlock(block, blockIdx))}
          </Section>
        );
      })}
    </div>
  );
};

export default CampaignSections;
